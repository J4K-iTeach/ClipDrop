#!/usr/bin/env python3
"""ClipDrop BUILT-IN media engine — runs inside the same Vercel deployment.

No separate Render service and no environment variables needed: Vercel
installs requirements.txt and serves this file at /api/engine, and the
website/API call it automatically (like TikTok, ready-made). The optional
external engine in ytdlp-service/ remains only as an extra fallback.

ClipDrop media engine — yt-dlp (video/audio) + gallery-dl (photos).

POST /            {"url": "...", "format": "auto|video|audio|images", "quality": "1080"}
GET  /health      status + extractor count
Auth: set API_KEY env; callers send Authorization: Bearer <key>.
Returns direct media URLs only — nothing is downloaded or stored here.
Public links only: no cookies, no logins, no DRM/paywall bypass.
"""
import ipaddress, json, os, re, socket, subprocess, sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

API_KEY = os.environ.get("CLIPDROP_INTERNAL_KEY", "").strip()  # optional; empty = ready-made
PORT = int(os.environ.get("PORT", "8080"))

def host_is_public(hostname: str) -> bool:
    if not hostname or hostname in ("localhost",) or hostname.endswith((".local", ".internal")):
        return False
    try:
        ip = ipaddress.ip_address(hostname)  # literal IP in the URL
        return not (ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved)
    except ValueError:
        pass
    try:
        for info in socket.getaddrinfo(hostname, None):
            ip = ipaddress.ip_address(info[4][0])
            if ip in ipaddress.ip_network("198.18.0.0/15"):
                continue  # benchmarking range some resolvers map public names into
            if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved:
                return False
    except Exception:
        return True  # DNS hiccup here: let the extractor try and fail cleanly
    return True

def fmt_size(n):
    if not n: return ""
    mb = n / (1024 * 1024)
    return f"{mb:.1f} MB" if mb >= 1 else f"{max(1, round(n/1024))} KB"

def pick_downloads(info: dict, want_format: str, quality: str):
    """Choose direct URLs from yt-dlp format list. Progressive (audio+video
    in one file) first so the saved file always has sound."""
    max_h = 99999 if quality == "max" else int(quality or 1080)
    formats = [f for f in (info.get("formats") or []) if f.get("url")]
    downloads = []

    def height(f): return f.get("height") or 0
    progressive = sorted(
        [f for f in formats if f.get("vcodec") not in (None, "none") and f.get("acodec") not in (None, "none")],
        key=lambda f: (height(f) <= max_h, height(f), f.get("tbr") or 0), reverse=True)
    video_only = sorted(
        [f for f in formats if f.get("vcodec") not in (None, "none") and f.get("acodec") in (None, "none")],
        key=lambda f: (height(f) <= max_h, height(f), f.get("tbr") or 0), reverse=True)
    audio = sorted(
        [f for f in formats if f.get("acodec") not in (None, "none") and f.get("vcodec") in (None, "none")],
        key=lambda f: f.get("abr") or f.get("tbr") or 0, reverse=True)

    if want_format in ("auto", "video"):
        seen_heights = set()
        for f in progressive[:6]:
            h = height(f)
            if h in seen_heights: continue
            seen_heights.add(h)
            label = "Download video" + (f" {h}p" if h else "")
            q = (f"{h}p" if h else (f.get("ext") or "MP4").upper())
            size = fmt_size(f.get("filesize") or f.get("filesize_approx"))
            downloads.append({"type": "video", "format": (f.get("ext") or "mp4").upper(),
                              "label": label, "quality": q + (f" · {size}" if size else ""), "url": f["url"]})
            if len(downloads) >= 3: break
        if not downloads and video_only:
            f = video_only[0]
            downloads.append({"type": "video", "format": (f.get("ext") or "mp4").upper(),
                              "label": "Download video (may have no sound)",
                              "quality": f"{height(f)}p" if height(f) else "Video", "url": f["url"]})
    if want_format in ("auto", "audio"):
        if audio:
            f = audio[0]
            downloads.append({"type": "audio", "format": (f.get("ext") or "m4a").upper(),
                              "label": "Download audio only", "quality": "Audio", "url": f["url"]})
        elif progressive:
            # No separate audio track (common on Facebook reels): the best
            # progressive file carries the sound, so also offer it as audio.
            f = progressive[0]
            downloads.append({"type": "audio", "format": (f.get("ext") or "mp4").upper(),
                              "label": "Download audio only", "quality": "Audio", "url": f["url"]})
    # Single-file sites: yt-dlp puts the URL on the info dict itself.
    if not downloads and info.get("url"):
        ext = (info.get("ext") or "mp4").lower()
        typ = "audio" if ext in ("mp3", "m4a", "opus", "ogg", "wav") else "image" if ext in ("jpg", "jpeg", "png", "webp", "gif") else "video"
        if want_format == "auto" or want_format == typ or (want_format == "images" and typ == "image"):
            downloads.append({"type": typ, "format": ext.upper(), "label": "Download file",
                              "quality": ext.upper(), "url": info["url"]})
    return downloads

def via_ytdlp(url: str, want_format: str, quality: str):
    import yt_dlp
    opts = {
        "quiet": True, "no_warnings": True, "noplaylist": True,
        "socket_timeout": 12, "retries": 1, "extractor_retries": 1, "extract_flat": False,
        "http_headers": {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"},
        "skip_download": True, "nocheckcertificate": False,
    }
    with yt_dlp.YoutubeDL(opts) as ydl:
        info = ydl.extract_info(url, download=False)
    if info.get("_type") == "playlist" and info.get("entries"):
        info = next((e for e in info["entries"] if e), info)
    if info.get("is_live"):
        raise ValueError("Live streams cannot be saved. Paste a finished video or clip link.")
    downloads = pick_downloads(info, want_format, quality)
    if want_format == "images" and info.get("thumbnail") and not downloads:
        downloads.append({"type": "image", "format": "JPG",
                          "label": "Download cover image", "quality": "Full size",
                          "url": info["thumbnail"]})
    if want_format == "auto" and downloads and info.get("thumbnail") and not any(d["type"] == "video" for d in downloads):
        downloads.append({"type": "image", "format": "JPG",
                          "label": "Download cover image", "quality": "Full size",
                          "url": info["thumbnail"]})
    if not downloads:
        raise ValueError("No downloadable media found on that page.")
    kind = "images" if all(d["type"] == "image" for d in downloads) else \
           "audio" if all(d["type"] == "audio" for d in downloads) else "video"
    return {
        "ok": True,
        "platform": info.get("extractor_key") or info.get("extractor") or "Web",
        "kind": kind,
        "title": info.get("title") or "Your download is ready",
        "caption": (info.get("description") or "").strip(),
        "author": info.get("uploader") or info.get("channel") or "",
        "author_username": info.get("uploader_id") or "",
        "thumbnail": info.get("thumbnail") or "",
        "duration_seconds": info.get("duration"),
        "downloads": downloads,
    }

IMG_EXT = re.compile(r"\.(jpe?g|png|webp|gif)(\?|$)", re.I)
def via_gallery_dl(url: str):
    """Image galleries / carousels that yt-dlp does not handle."""
    out = subprocess.run(
        [sys.executable, "-m", "gallery_dl", "-g", "--range", "1-30", url],
        capture_output=True, text=True, timeout=20)
    urls = [l.strip() for l in out.stdout.splitlines() if l.strip().startswith("http")]
    downloads = []
    for u in urls:
        if IMG_EXT.search(u):
            downloads.append({"type": "image", "format": "JPG",
                              "label": f"Download image {len(downloads)+1}",
                              "quality": "Full size", "url": u})
        elif re.search(r"\.(mp4|webm|mov)(\?|$)", u, re.I):
            downloads.append({"type": "video", "format": "MP4",
                              "label": "Download video", "quality": "Full size", "url": u})
        elif re.search(r"\.(mp3|m4a|opus|ogg)(\?|$)", u, re.I):
            downloads.append({"type": "audio", "format": "MP3",
                              "label": "Download audio only", "quality": "Audio", "url": u})
    if not downloads:
        raise ValueError("No media found on that page.")
    images = [d["url"] for d in downloads if d["type"] == "image"]
    return {
        "ok": True, "platform": "Web",
        "kind": "images" if images and len(images) == len(downloads) else "mixed",
        "title": "Media", "author": "", "thumbnail": images[0] if images else "",
        "downloads": downloads,
    }


# --- Instagram public-post extractor (our own, no login) ---
# yt-dlp/gallery-dl usually hit Instagram's login wall from datacenter IPs.
# The public embed page for a post still carries the media URLs, so parse
# those directly. Public posts only; private posts return nothing here.
import html as _html
import urllib.request as _urlreq

def _ig_fetch(url: str) -> str:
    req = _urlreq.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
    })
    with _urlreq.urlopen(req, timeout=12) as res:
        return res.read(2_000_000).decode("utf-8", "ignore")

def _ig_unescape(u: str) -> str:
    return _html.unescape(u).replace("\\/", "/").replace("\u0026", "&").replace("\\u0026", "&")

def _ig_normalize_page(page: str) -> str:
    # Embed pages carry JSON with escaped quotes/slashes; normalize first
    # so the field regexes below match both plain and escaped forms.
    page = _html.unescape(page)
    page = page.replace('\\"', '"').replace("\\/", "/")
    page = page.replace("\u0026", "&").replace("\\u0026", "&")
    return page

def parse_instagram_embed(page: str, want_format: str = "auto"):
    page = _ig_normalize_page(page)
    videos, images = [], []
    def add(bucket, u):
        u = _ig_unescape(u)
        # same media file with different CDN query params = one download
        key = u.split("?")[0].rsplit("/", 1)[-1]
        # static.cdninstagram.com = IG logo/sprites, t51.2885-19 = profile
        # pics. Those are NOT post media; counting them fakes a success.
        if ("static.cdninstagram.com" in u or "/rsrc.php" in u
                or "t51.2885-19" in u or "sprite" in u.lower()):
            return
        if u.startswith("http") and all(key != b.split("?")[0].rsplit("/", 1)[-1] for b in bucket):
            bucket.append(u)
    for m in re.finditer(r'"video_url"\s*:\s*"([^"]+)"', page): add(videos, m.group(1))
    for m in re.finditer(r'property="og:video"[^>]*content="([^"]+)"', page): add(videos, m.group(1))
    for m in re.finditer(r'"display_url"\s*:\s*"([^"]+)"', page): add(images, m.group(1))
    for m in re.finditer(r'property="og:image"[^>]*content="([^"]+)"', page): add(images, m.group(1))
    for m in re.finditer(r'"thumbnail_src"\s*:\s*"([^"]+)"', page): add(images, m.group(1))
    for m in re.finditer(r'"src"\s*:\s*"(https:[^"]+?\.(?:jpg|jpeg|webp)[^"]*)"', page): add(images, m.group(1))
    for m in re.finditer(r'<img[^>]+src="(https:[^"]+)"', page):
        if "cdninstagram" in m.group(1) or "fbcdn" in m.group(1): add(images, m.group(1))
    for m in re.finditer(r'srcset="([^"]+)"', page):
        cands = [c.strip().split(" ")[0] for c in m.group(1).split(",") if c.strip()]
        for c in cands[-1:]:  # largest candidate only
            if "cdninstagram" in c or "fbcdn" in c: add(images, c)
    # CDN media URLs embedded anywhere else in the page
    for m in re.finditer(r'https:[^"\\ ]+?\.(?:mp4|jpg|jpeg|webp)(?:\?[^"\\ ]*)?', page):
        u = _ig_unescape(m.group(0))
        if "cdninstagram" in u or "fbcdn" in u:
            add(videos if ".mp4" in u else images, u)
    downloads = []
    for u in videos[:3]:
        downloads.append({"type": "video", "format": "MP4", "label": "Download video",
                          "quality": "Full size", "url": u})
    if want_format == "audio" and videos:
        downloads.append({"type": "audio", "format": "MP4", "label": "Download audio only",
                          "quality": "Audio", "url": videos[0]})
    # og:image/thumbnail duplicates the first display image; keep unique media,
    # drop tiny profile pics by preferring display_url-sized entries first.
    for i, u in enumerate(images[:20]):
        if any(u == d["url"] for d in downloads): continue
        downloads.append({"type": "image", "format": "JPG",
                          "label": f"Download image {i+1}", "quality": "Full size", "url": u})
    if not downloads:
        raise ValueError("Instagram embed carried no media (private or blocked post).")
    user = re.search(r'"username"\s*:\s*"([^"]+)"', page)
    kind = "images" if all(d["type"] == "image" for d in downloads) else "video"
    return {"ok": True, "platform": "Instagram", "kind": kind,
            "title": "Instagram post", "author": user.group(1) if user else "",
            "author_username": user.group(1) if user else "",
            "thumbnail": images[0] if images else "", "downloads": downloads}

def via_instagram_embed(url: str, want_format: str = "auto"):
    m = re.search(r"instagram\.com/(?:p|reel|reels|tv)/([A-Za-z0-9_-]+)", url)
    if not m:
        raise ValueError("Not an Instagram post/reel link.")
    code = m.group(1)
    last = None
    for suffix in ("embed/captioned/", "embed/"):
        try:
            return parse_instagram_embed(
                _ig_fetch(f"https://www.instagram.com/p/{code}/{suffix}"), want_format)
        except Exception as e:
            last = e
    raise last or ValueError("Instagram embed failed.")



def _ig_shortcode_to_id(code: str) -> int:
    alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
    n = 0
    for ch in code:
        n = n * 64 + alphabet.index(ch)
    return n

def _ig_get_json(url: str, headers=None):
    req = _urlreq.Request(url, headers=headers or {})
    with _urlreq.urlopen(req, timeout=12) as res:
        return json.loads(res.read(2_000_000).decode("utf-8", "ignore"))

def _ig_best(candidates):
    cands = [c for c in (candidates or []) if c.get("url")]
    return max(cands, key=lambda c: c.get("width") or 0)["url"] if cands else ""

def _ig_find_music(obj):
    if isinstance(obj, dict):
        obj = {k: v for k, v in obj.items()
               if k not in ("video_versions", "video_dash_manifest", "dash_info")}
        for k in ("progressive_download_url", "fast_start_progressive_download_url"):
            if isinstance(obj.get(k), str) and obj[k].startswith("http"):
                return obj[k]
        for v in obj.values():
            found = _ig_find_music(v)
            if found: return found
    elif isinstance(obj, list):
        for v in obj:
            found = _ig_find_music(v)
            if found: return found
    return ""

def parse_instagram_api(data: dict, want_format: str = "auto"):
    items = data.get("items") or []
    if not items:
        raise ValueError("Instagram API returned no media item.")
    item = items[0]
    parts = item.get("carousel_media") or [item]
    downloads = []
    for part in parts:
        video = _ig_best(part.get("video_versions"))
        image = _ig_best((part.get("image_versions2") or {}).get("candidates"))
        if video:
            downloads.append({"type": "video", "format": "MP4", "label": "Download video",
                              "quality": "Full size", "url": video})
            if want_format in ("audio", "auto"):
                downloads.append({"type": "audio", "format": "MP4", "label": "Download MP3 song",
                                  "quality": "Audio", "url": video})
        if image and not video:
            downloads.append({"type": "image", "format": "JPG",
                              "label": f"Download image {sum(1 for d in downloads if d['type']=='image')+1}",
                              "quality": "Full size", "url": image})
    music = _ig_find_music(item)
    if music and not any(d["type"] == "audio" for d in downloads):
        downloads.append({"type": "audio", "format": "MP3", "label": "Download MP3 song",
                          "quality": "Audio", "url": music})
    if not downloads:
        raise ValueError("Instagram API item carried no downloadable media.")
    user = (item.get("user") or {}).get("username", "")
    caption = ((item.get("caption") or {}).get("text") or "").strip()
    thumb = next((d["url"] for d in downloads if d["type"] == "image"), "")
    if not thumb:
        for part in parts:
            thumb = _ig_best((part.get("image_versions2") or {}).get("candidates"))
            if thumb: break
    kind = "images" if all(d["type"] == "image" for d in downloads) else "video"
    return {"ok": True, "platform": "Instagram", "kind": kind,
            "title": caption[:120] or "Instagram post", "caption": caption, "author": user,
            "author_username": user, "thumbnail": thumb, "downloads": downloads}


def parse_instagram_graphql(data: dict, want_format: str = "auto"):
    """Parse GraphQL / ?__a=1 payloads: walk the tree for media nodes."""
    downloads, seen = [], set()
    caption, user = "", ""
    def add(kind, url):
        if url and (kind, url.split("?")[0]) not in seen:
            seen.add((kind, url.split("?")[0]))
            label = "Download video" if kind == "video" else f"Download image {sum(1 for d in downloads if d['type']=='image')+1}"
            downloads.append({"type": kind, "format": "MP4" if kind == "video" else "JPG",
                              "label": label, "quality": "Full size", "url": url})
            if kind == "video" and want_format in ("auto", "audio"):
                downloads.append({"type": "audio", "format": "MP4", "label": "Download MP3 song",
                                  "quality": "Audio", "url": url})
    def walk(obj):
        nonlocal caption, user
        if isinstance(obj, dict):
            if obj.get("is_video") and obj.get("video_url"):
                add("video", obj["video_url"])
            elif obj.get("display_url") and not obj.get("is_video"):
                add("image", obj["display_url"])
            cap = obj.get("edge_media_to_caption") or {}
            edges = cap.get("edges") if isinstance(cap, dict) else None
            if edges and not caption:
                caption = ((edges[0].get("node") or {}).get("text") or "").strip()
            owner = obj.get("owner") or {}
            if isinstance(owner, dict) and owner.get("username") and not user:
                user = owner["username"]
            for v in obj.values(): walk(v)
        elif isinstance(obj, list):
            for v in obj: walk(v)
    walk(data)
    music = _ig_find_music(data)
    if music and not any(d["type"] == "audio" for d in downloads):
        downloads.append({"type": "audio", "format": "MP3", "label": "Download MP3 song",
                          "quality": "Audio", "url": music})
    if not downloads:
        raise ValueError("GraphQL payload carried no media.")
    thumb = next((d["url"] for d in downloads if d["type"] == "image"), "")
    return {"ok": True, "platform": "Instagram",
            "kind": "images" if all(d["type"] == "image" for d in downloads if d["type"] != "audio") else "video",
            "title": caption[:120] or "Instagram post", "caption": caption,
            "author": user, "author_username": user, "thumbnail": thumb,
            "downloads": downloads}


def _ig_fetch_as(url: str, ua: str):
    req = _urlreq.Request(url, headers={"User-Agent": ua, "Accept-Language": "en-US,en;q=0.9"})
    with _urlreq.urlopen(req, timeout=12) as res:
        return res.geturl(), (res.headers.get("Content-Type") or ""), res.read(2_000_000).decode("utf-8", "ignore")

def parse_instagram_og(page: str, want_format: str = "auto"):
    """Crawler view of the post page: og:image/video + og:description caption.
    Instagram serves these to link-preview crawlers even when the API 401s."""
    page = _ig_normalize_page(page.replace("&quot;", chr(1)))
    def og(prop):
        m = re.search(r'property="og:' + prop + r'"[^>]*content="([^"]+)"', page)
        if not m:
            m = re.search(r'content="([^"]+)"[^>]*property="og:' + prop + r'"', page)
        return _ig_unescape(m.group(1)) if m else ""
    image, video, desc = og("image"), og("video"), og("description")
    if not image and not video:
        raise ValueError("crawler page carried no og media")
    caption = desc.strip()
    m = re.search(r'likes?,\s*[\d,]+ comments?\s*-\s*([A-Za-z0-9._]+)\s+on\s+[^:]+:\s*["\u201c\x01]?(.*)', desc, re.S)
    user = ""
    if m:
        user = m.group(1)
        caption = m.group(2).strip().strip('"\u201d\x01').strip()
    else:
        m = re.search(r':\s*["\u201c\x01](.+?)["\u201d\x01]\s*$', desc, re.S)
        if m: caption = m.group(1).strip()
    if not user:
        m = re.search(r'instagram\.com/([A-Za-z0-9._]+)/?["\\]', page)
        if m and m.group(1) not in ("p", "reel", "reels", "tv", "explore"): user = m.group(1)
    downloads = []
    if video:
        downloads.append({"type": "video", "format": "MP4", "label": "Download video",
                          "quality": "Full size", "url": video})
        if want_format in ("auto", "audio"):
            downloads.append({"type": "audio", "format": "MP4", "label": "Download MP3 song",
                              "quality": "Audio", "url": video})
    elif image:
        downloads.append({"type": "image", "format": "JPG", "label": "Download image 1",
                          "quality": "Full size", "url": image})
    music = ""
    m = re.search(r'"(?:progressive_download_url|fast_start_progressive_download_url)"\s*:\s*"([^"]+)"', page)
    if m: music = _ig_unescape(m.group(1))
    if music and not any(d["type"] == "audio" for d in downloads):
        downloads.append({"type": "audio", "format": "MP3", "label": "Download MP3 song",
                          "quality": "Audio", "url": music})
    return {"ok": True, "platform": "Instagram",
            "kind": "images" if all(d["type"] == "image" for d in downloads if d["type"] != "audio") else "video",
            "title": caption[:120] or "Instagram post", "caption": caption,
            "author": user, "author_username": user, "thumbnail": image, "downloads": downloads}


def via_instagram(url: str, want_format: str = "auto"):
    """Our own Instagram extractor, three public routes, no login:
    1) media-info API (full carousel/video), 2) embed page, 3) oEmbed thumb."""
    m = re.search(r"instagram\.com/(?:p|reel|reels|tv)/([A-Za-z0-9_-]+)", url)
    if not m:
        raise ValueError("Not an Instagram post/reel link.")
    code = m.group(1)
    is_reel = bool(re.search(r"instagram\.com/(?:reel|reels|tv)/", url))
    def _accept(result):
        if is_reel and not any(d["type"] == "video" for d in result.get("downloads", [])):
            raise ValueError("route returned images only for a reel")
        return result
    errors = []
    # 1) Media-info API with the public web app id
    try:
        media_id = _ig_shortcode_to_id(code)
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
            "X-IG-App-ID": "936619743392459",
            "Accept": "application/json",
        }
        last = None
        for host in ("i.instagram.com", "www.instagram.com"):
            try:
                data = _ig_get_json(f"https://{host}/api/v1/media/{media_id}/info/", headers)
                return _accept(parse_instagram_api(data, want_format))
            except Exception as e:
                last = e
        raise last or ValueError("media-info API failed")
    except Exception as e:
        errors.append(f"api: {e}")
    # 1b) GraphQL + ?__a=1 JSON routes (image posts the API 401s on)
    gql_headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "X-IG-App-ID": "936619743392459", "Accept": "application/json",
        "X-Requested-With": "XMLHttpRequest",
    }
    variables = _urlreq.quote(json.dumps({"shortcode": code, "fetch_tagged_user_count": None,
        "hoisted_comment_id": None, "hoisted_reply_id": None}), safe="")
    for gql_url in (
        f"https://www.instagram.com/graphql/query/?doc_id=8845758582119845&variables={variables}",
        f"https://www.instagram.com/p/{code}/?__a=1&__d=dis",
        f"https://www.instagram.com/reel/{code}/?__a=1&__d=dis",
    ):
        try:
            return _accept(parse_instagram_graphql(_ig_get_json(gql_url, gql_headers), want_format))
        except Exception as e:
            errors.append(f"graphql: {e}")
    # 2) Public embed page
    try:
        return _accept(via_instagram_embed(url, want_format))
    except Exception as e:
        errors.append(f"embed: {e}")
    # 2b) Crawler OG view + /media/?size=l redirect (posts the API 401s on,
    # e.g. photo posts with music: preview crawlers still get og:image)
    for ua in ("facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
               "Twitterbot/1.0", "Discordbot/2.0"):
        try:
            _final, _ctype, page = _ig_fetch_as(f"https://www.instagram.com/p/{code}/", ua)
            return _accept(parse_instagram_og(page, want_format))
        except Exception as e:
            errors.append(f"og: {e}")
            break
    if not is_reel:
        try:
            final, ctype, _body = _ig_fetch_as(
                f"https://www.instagram.com/p/{code}/media/?size=l",
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36")
            if "image" in ctype and ("cdninstagram" in final or "fbcdn" in final):
                return {"ok": True, "platform": "Instagram", "kind": "images",
                        "title": "Instagram post", "caption": "", "author": "",
                        "author_username": "", "thumbnail": final,
                        "downloads": [{"type": "image", "format": "JPG",
                                       "label": "Download image 1", "quality": "Full size",
                                       "url": final}]}
            raise ValueError(f"media redirect gave {ctype or 'no type'}")
        except Exception as e:
            errors.append(f"media: {e}")
    # 3) oEmbed thumbnail (single image beats an error)
    try:
        data = _ig_get_json(
            "https://www.instagram.com/api/v1/oembed/?url="
            + _urlreq.quote(f"https://www.instagram.com/p/{code}/", safe=""))
        thumb = data.get("thumbnail_url")
        if thumb and is_reel:
            raise ValueError("oEmbed thumbnail only, reel needs video")
        if thumb:
            return {"ok": True, "platform": "Instagram", "kind": "images",
                    "title": data.get("title") or "Instagram post",
                    "caption": (data.get("title") or "").strip(),
                    "author": data.get("author_name", ""), "author_username": "",
                    "thumbnail": thumb,
                    "downloads": [{"type": "image", "format": "JPG",
                                   "label": "Download image 1", "quality": "Full size",
                                   "url": thumb}]}
        raise ValueError("oEmbed carried no thumbnail")
    except Exception as e:
        errors.append(f"oembed: {e}")
    raise ValueError("Instagram blocked every public route (" + "; ".join(errors)[:220] + ")")


def handle(payload: dict):
    url = str(payload.get("url") or "").strip()
    want = str(payload.get("format") or "auto").lower()
    if want not in ("auto", "video", "audio", "images"): want = "auto"
    quality = str(payload.get("quality") or "1080").lower().replace("p", "")
    if quality not in ("144","240","360","480","720","1080","1440","2160","max"): quality = "1080"
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not host_is_public(parsed.hostname or ""):
        return 400, {"ok": False, "code": "invalid_url", "message": "Only public http/https links are supported."}
    errors = []
    if "instagram.com" in (parsed.hostname or ""):
        order = ["instagram", "ytdlp", "gallery"]
    else:
        order = ["gallery", "ytdlp"] if want == "images" else ["ytdlp", "gallery"]
    for engine in order:
        try:
            result = (via_instagram(url, want) if engine == "instagram"
                      else via_gallery_dl(url) if engine == "gallery"
                      else via_ytdlp(url, want, quality))
            return 200, result
        except Exception as e:  # try the other engine before giving up
            errors.append(str(e)[:300])
    return 502, {"ok": False, "code": "download_failed",
                 "message": "Could not fetch that link. Make sure the post is public and the link points to one post, not a profile or search page.",
                 "details": errors[:4]}

class handler(BaseHTTPRequestHandler):
    def _send(self, status, obj):
        body = json.dumps(obj).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.path.rstrip("/") in ("", "/health"):
            try:
                import yt_dlp
                count = len(yt_dlp.extractor.gen_extractors())
            except Exception:
                count = 0
            return self._send(200, {"ok": True, "service": "ClipDrop media engine", "version": "18.6.1",
                                    "extractors": count, "auth_required": bool(API_KEY)})
        return self._send(404, {"ok": False, "code": "not_found", "message": "POST / with {url}."})
    def do_POST(self):
        if API_KEY and self.headers.get("Authorization", "") != f"Bearer {API_KEY}":
            return self._send(401, {"ok": False, "code": "unauthorized", "message": "Missing or invalid API key."})
        try:
            length = min(int(self.headers.get("Content-Length") or 0), 65536)
            payload = json.loads(self.rfile.read(length) or b"{}")
        except Exception:
            return self._send(400, {"ok": False, "code": "bad_json", "message": "Send JSON: {\"url\": \"https://...\"}"})
        status, obj = handle(payload)
        return self._send(status, obj)
    def log_message(self, *args):
        pass

if __name__ == "__main__":  # local run only; Vercel imports `handler`
    print(f"ClipDrop built-in engine on :{PORT}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), handler).serve_forever()
