// ClipDrop core downloader — shared by the website endpoint and the public API.
//
// Providers — ONE own engine for every platform, TikTok included:
//   * TikTok  -> our built-in engine first (yt-dlp/gallery-dl in
//     /api/engine, same as every other platform), with the TikWM public
//     API only as a silent fallback if the engine cannot read the post
//     (photo slideshows / HD no-watermark). No platform is separate.
//   * Direct media file (MP4/WebM/MP3/JPG link you have rights to) -> as-is.
//   * The other 99 platforms -> the BUILT-IN media engine (/api/engine, a
//     Python serverless function in this same deployment running yt-dlp +
//     gallery-dl). Ready-made like TikTok: no separate service, no env vars.
//     Optional Cobalt (COBALT_API_URL) and/or external engine
//     (YTDLP_API_URL) are tried as extra fallbacks when configured.

export const PLATFORMS = [
  { id: "tiktok",        name: "TikTok",       hosts: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],                          media: ["video", "images", "audio"], native: true },
  { id: "instagram",     name: "Instagram",    hosts: ["instagram.com", "instagr.am"],                       media: ["video", "images", "audio"] },
  { id: "facebook",      name: "Facebook",     hosts: ["facebook.com", "fb.watch", "fb.com"],            media: ["video", "images", "audio"] },
  { id: "youtube",       name: "YouTube",      hosts: ["youtube.com", "youtu.be", "youtube-nocookie.com"],             media: ["video", "audio", "images"] },
  { id: "x",             name: "X / Twitter",  hosts: ["x.com", "twitter.com", "mobile.twitter.com"],                media: ["video", "images", "audio"] },
  { id: "pinterest",     name: "Pinterest",    hosts: ["pinterest.com", "pinterest.ph", "pin.it"], media: ["video", "images"] },
  { id: "reddit",        name: "Reddit",       hosts: ["reddit.com", "redd.it"],               media: ["video", "images", "audio"] },
  { id: "snapchat",      name: "Snapchat",     hosts: ["snapchat.com", "snap.com"],                        media: ["video", "images", "audio"] },
  { id: "threads",       name: "Threads",      hosts: ["threads.net", "threads.com"],          media: ["video", "images"] },
  { id: "linkedin",      name: "LinkedIn",     hosts: ["linkedin.com", "lnkd.in"],                        media: ["video", "images", "audio"] },
  { id: "twitch",        name: "Twitch Clips", hosts: ["twitch.tv", "clips.twitch.tv"],        media: ["video", "audio"] },
  { id: "vimeo",         name: "Vimeo",        hosts: ["vimeo.com", "player.vimeo.com"],                           media: ["video", "audio"] },
  { id: "dailymotion",   name: "Dailymotion",  hosts: ["dailymotion.com", "dai.ly"],           media: ["video", "audio"] },
  { id: "soundcloud",    name: "SoundCloud",   hosts: ["soundcloud.com", "on.soundcloud.com"],                      media: ["audio"] },
  { id: "tumblr",        name: "Tumblr",       hosts: ["tumblr.com"],                          media: ["video", "images", "audio"] },
  { id: "bluesky",       name: "Bluesky",      hosts: ["bsky.app"],                            media: ["video", "images"] },
  { id: "bilibili",      name: "Bilibili",     hosts: ["bilibili.com", "b23.tv"],              media: ["video", "audio"] },
  { id: "vk",            name: "VK",           hosts: ["vk.com", "vkvideo.ru"],                media: ["video", "images"] },
  { id: "loom",          name: "Loom",         hosts: ["loom.com"],                            media: ["video"] },
  { id: "odnoklassniki", name: "OK.ru",        hosts: ["ok.ru"],                               media: ["video"] },
  { id: "xiaohongshu",   name: "Xiaohongshu",  hosts: ["xiaohongshu.com", "xhslink.com"],      media: ["video", "images"] },
  { id: "rumble",        name: "Rumble",       hosts: ["rumble.com"],                          media: ["video"] },
  { id: "kick",          name: "Kick",         hosts: ["kick.com"],                            media: ["video"] },
  { id: "imgur",         name: "Imgur",        hosts: ["imgur.com"],                           media: ["images"] },
  { id: "spotify",       name: "Spotify",      hosts: ["open.spotify.com", "spotify.link"],                    media: ["audio", "images"] },
  { id: "telegram",      name: "Telegram",     hosts: ["t.me", "telegram.me", "telegram.org"],                 media: ["video", "images", "audio"] },
  { id: "sinaweibo",     name: "Weibo",        hosts: ["weibo.com", "weibo.cn"],               media: ["video", "images"] },
  { id: "niconico",      name: "Niconico",     hosts: ["nicovideo.jp", "nico.ms"],             media: ["video"] },
  { id: "bandcamp",      name: "Bandcamp",     hosts: ["bandcamp.com"],                        media: ["audio"] },
  { id: "giphy",         name: "Giphy",        hosts: ["giphy.com"],                           media: ["images"] },
  { id: "odysee",        name: "Odysee",       hosts: ["odysee.com"],                          media: ["video"] },
  { id: "kuaishou",      name: "Kwai",         hosts: ["kuaishou.com", "kwai.com"],            media: ["video"] },
  { id: "douyin",        name: "Douyin",       hosts: ["douyin.com", "iesdouyin.com"],         media: ["video", "images", "audio"] },
  { id: "streamable",    name: "Streamable",   hosts: ["streamable.com"],                      media: ["video"] },
  { id: "mixcloud",      name: "Mixcloud",     hosts: ["mixcloud.com"],                        media: ["audio"] },
  { id: "ted",           name: "TED",          hosts: ["ted.com"],                             media: ["video"] },
  { id: "mastodon",      name: "Mastodon",     hosts: ["mastodon.social"],                     media: ["video", "images"] },
  { id: "capcut",        name: "CapCut",       hosts: ["capcut.com", "capcutshare.com"],       media: ["video"] },
  { id: "lemon8",        name: "Lemon8",       hosts: ["lemon8-app.com"],                      media: ["video", "images"] },
  { id: "peertube",      name: "PeerTube",     hosts: ["peertube.tv"],                         media: ["video"] },
  { id: "whatsapp", name: "WhatsApp", hosts: ["whatsapp.com"], media: ["video", "images"] },
  { id: "discord", name: "Discord", hosts: ["discord.com"], media: ["video", "images"] },
  { id: "signal", name: "Signal", hosts: ["signal.org"], media: ["video", "images"] },
  { id: "9gag", name: "9GAG", hosts: ["9gag.com"], media: ["video", "images"] },
  { id: "vsco", name: "VSCO", hosts: ["vsco.co"], media: ["images", "video"] },
  { id: "flickr", name: "Flickr", hosts: ["flickr.com"], media: ["images", "video"] },
  { id: "behance", name: "Behance", hosts: ["behance.net"], media: ["images", "video"] },
  { id: "medium", name: "Medium", hosts: ["medium.com"], media: ["images", "audio"] },
  { id: "quora", name: "Quora", hosts: ["quora.com"], media: ["images", "video"] },
  { id: "likee", name: "Likee", hosts: ["likee.video"], media: ["video", "audio"] },
  { id: "sharechat", name: "ShareChat", hosts: ["sharechat.com"], media: ["video", "images"] },
  { id: "triller", name: "Triller", hosts: ["triller.co"], media: ["video", "audio"] },
  { id: "applemusic", name: "Apple Music", hosts: ["music.apple.com"], media: ["audio"] },
  { id: "deezer", name: "Deezer", hosts: ["deezer.com"], media: ["audio"] },
  { id: "tidal", name: "TIDAL", hosts: ["tidal.com"], media: ["audio", "video"] },
  { id: "audiomack", name: "Audiomack", hosts: ["audiomack.com"], media: ["audio"] },
  { id: "messenger", name: "Messenger", hosts: ["messenger.com", "m.me"], media: ["video", "images"] },
  { id: "viber", name: "Viber", hosts: ["viber.com"], media: ["video", "images"] },
  { id: "line", name: "LINE", hosts: ["line.me"], media: ["video", "images"] },
  { id: "wechat", name: "WeChat", hosts: ["wechat.com", "weixin.qq.com"], media: ["video", "images"] },
  { id: "kakaotalk", name: "KakaoTalk", hosts: ["kakao.com", "kakaocorp.com"], media: ["video", "images"] },
  { id: "dribbble", name: "Dribbble", hosts: ["dribbble.com"], media: ["images"] },
  { id: "patreon", name: "Patreon", hosts: ["patreon.com"], media: ["video", "audio", "images"] },
  { id: "substack", name: "Substack", hosts: ["substack.com"], media: ["images", "audio"] },
  { id: "wattpad", name: "Wattpad", hosts: ["wattpad.com"], media: ["images"] },
  { id: "youtubemusic", name: "YouTube Music", hosts: ["music.youtube.com"], media: ["audio"] },
  { id: "lastfm", name: "Last.fm", hosts: ["last.fm"], media: ["audio", "images"] },
  { id: "genius", name: "Genius", hosts: ["genius.com"], media: ["images", "audio"] },
  { id: "goodreads", name: "Goodreads", hosts: ["goodreads.com"], media: ["images"] },
  { id: "letterboxd", name: "Letterboxd", hosts: ["letterboxd.com"], media: ["images"] },
  { id: "deviantart", name: "DeviantArt", hosts: ["deviantart.com"], media: ["images"] },
  { id: "pixiv", name: "Pixiv", hosts: ["pixiv.net"], media: ["images"] },
  { id: "artstation", name: "ArtStation", hosts: ["artstation.com"], media: ["images", "video"] },
  { id: "500px", name: "500px", hosts: ["500px.com"], media: ["images"] },
  { id: "unsplash", name: "Unsplash", hosts: ["unsplash.com"], media: ["images"] },
  { id: "pexels", name: "Pexels", hosts: ["pexels.com"], media: ["images", "video"] },
  { id: "pixabay", name: "Pixabay", hosts: ["pixabay.com"], media: ["images", "video"] },
  { id: "smugmug", name: "SmugMug", hosts: ["smugmug.com"], media: ["images", "video"] },
  { id: "slideshare", name: "SlideShare", hosts: ["slideshare.net"], media: ["images"] },
  { id: "issuu", name: "Issuu", hosts: ["issuu.com"], media: ["images"] },
  { id: "researchgate", name: "ResearchGate", hosts: ["researchgate.net"], media: ["images"] },
  { id: "academia", name: "Academia.edu", hosts: ["academia.edu"], media: ["images"] },
  { id: "applepodcasts", name: "Apple Podcasts", hosts: ["podcasts.apple.com"], media: ["audio"] },
  { id: "castbox", name: "Castbox", hosts: ["castbox.fm"], media: ["audio"] },
  { id: "overcast", name: "Overcast", hosts: ["overcast.fm"], media: ["audio"] },
  { id: "pocketcasts", name: "Pocket Casts", hosts: ["pocketcasts.com", "pca.st"], media: ["audio"] },
  { id: "iheartradio", name: "iHeartRadio", hosts: ["iheart.com"], media: ["audio"] },
  { id: "shazam", name: "Shazam", hosts: ["shazam.com"], media: ["audio", "images"] },
  { id: "napster", name: "Napster", hosts: ["napster.com"], media: ["audio"] },
  { id: "nebula", name: "Nebula", hosts: ["nebula.tv"], media: ["video"] },
  { id: "floatplane", name: "Floatplane", hosts: ["floatplane.com"], media: ["video"] },
  { id: "wistia", name: "Wistia", hosts: ["wistia.com", "wi.st"], media: ["video"] },
  { id: "bereal", name: "BeReal", hosts: ["bereal.com", "bere.al"], media: ["images"] },
  { id: "minds", name: "Minds", hosts: ["minds.com"], media: ["video", "images"] },
  { id: "mewe", name: "MeWe", hosts: ["mewe.com"], media: ["video", "images"] },
  { id: "kik", name: "Kik", hosts: ["kik.com"], media: ["images", "video"] },
  { id: "zalo", name: "Zalo", hosts: ["zalo.me"], media: ["images", "video"] },
  { id: "gumroad", name: "Gumroad", hosts: ["gumroad.com"], media: ["video", "audio", "images"] },
  { id: "naver", name: "Naver TV", hosts: ["naver.com"], media: ["video"] },
  { id: "imdb", name: "IMDb", hosts: ["imdb.com"], media: ["video", "images"] },
];

export const TOTAL_SUPPORTED_SITES = PLATFORMS.length;

const BLOCKED_HOSTS = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[)/i;
const DIRECT_MEDIA = /\.(mp4|webm|mov|m4v|mp3|m4a|wav|jpg|jpeg|png|webp|gif)$/i;

export function platformOf(u) {
  const h = u.hostname.replace(/^www\./, "");
  let best = null, bestLen = -1;
  for (const p of PLATFORMS) for (const host of p.hosts)
    if ((h === host || h.endsWith("." + host)) && host.length > bestLen) { best = p; bestLen = host.length; }
  return best;
}



// Accurate link classification: platform + what the link actually points to.
// A profile/search/homepage link must never be reported as a detected post.
const POST_PATHS = {
  instagram: /^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]+/,
  tiktok: /^(\/@[^/]+\/(video|photo)\/\d+|\/(t|v)\/[A-Za-z0-9]+)/,
  youtube: /^(\/watch|\/shorts\/[A-Za-z0-9_-]+|\/live\/[A-Za-z0-9_-]+|\/embed\/[A-Za-z0-9_-]+)/,
  youtubemusic: /^\/watch/,
  x: /^\/[^/]+\/status\/\d+/,
  facebook: /\/(watch|reel|reels|videos|share|posts|photo|permalink|story\.php)/,
  threads: /^\/@[^/]+\/post\/[A-Za-z0-9_-]+/,
  reddit: /^\/r\/[^/]+\/comments\//,
  pinterest: /^\/pin\//,
};
export function classifyLink(u, platform) {
  if (!platform) return "unknown";
  const path = u.pathname || "/";
  if (["vm.tiktok.com","vt.tiktok.com","fb.watch","youtu.be","pin.it","redd.it","instagr.am","lnkd.in","spotify.link","on.soundcloud.com","dai.ly"].includes(u.hostname.replace(/^www\./,"")))
    return "post";
  const rule = POST_PATHS[platform.id];
  if (!rule) return path.length > 1 ? "post" : "page";
  if (rule.test(path)) return "post";
  if (path === "/" || /^\/(explore|search|home|feed|discover|trending|results)/.test(path)) return "page";
  return "profile";
}

/* ---------- speed + accuracy helpers ---------- */

// 10-minute in-memory cache (per serverless instance). Same link + format +
// quality returns instantly instead of re-fetching upstream.
const CACHE = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000;
function cacheGet(key) {
  const hit = CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) { CACHE.delete(key); return null; }
  return hit.value;
}
function cacheSet(key, value) {
  if (CACHE.size >= 500) CACHE.delete(CACHE.keys().next().value); // drop oldest only
  CACHE.set(key, { at: Date.now(), value });
}
// Identical simultaneous requests share one upstream fetch.
const IN_FLIGHT = new Map();

// Strip tracking/share parameters so the same post always maps to one
// canonical URL (better cache hits, cleaner upstream requests).
const TRACKING_PARAMS = /^(utm_\w+|igsh|igshid|fbclid|gclid|dclid|_t|_r|share_id|share_app_id|s|si|feature|ref|ref_src|ttclid|mc_cid|mc_eid|mibextid|__cft__|__tn__|_branch_match_id|yclid|msclkid|ig_mid|avpt|cnvx|fqnt|sender_device|is_from_webapp|sender_web_id)$/i;
export function normalizeUrl(u) {
  const out = new URL(u.toString());
  out.hostname = out.hostname.toLowerCase().replace(/^(www|m|mobile)\./, "");
  [...out.searchParams.keys()].forEach((k) => { if (TRACKING_PARAMS.test(k)) out.searchParams.delete(k); });
  out.hash = "";
  return out;
}

/**
 * Accept messy real-world input: shared text ("Check this https://…"),
 * missing scheme ("tiktok.com/@user/video/1"), trailing punctuation.
 * Returns a clean URL string, or the trimmed input if nothing URL-like.
 */
export function extractUrl(raw) {
  const text = String(raw || "").trim();
  const m = text.match(/https?:\/\/[^\s<>"']+/i)
    || text.match(/(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>"']*)?/i);
  if (!m) return text;
  let url = m[0].replace(/[),.;!?\]}]+$/, "");
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  return url;
}

export function normalizeFormat(f) {
  const v = String(f || "auto").toLowerCase().trim();
  if (["video", "mp4", "movie"].includes(v)) return "video";
  if (["audio", "mp3", "music", "sound"].includes(v)) return "audio";
  if (["images", "image", "photo", "photos", "picture", "pictures"].includes(v)) return "images";
  return "auto";
}
export function normalizeQuality(q) {
  const v = String(q || "1080").toLowerCase().trim().replace(/p$/, "");
  return ["144", "240", "360", "480", "720", "1080", "1440", "2160", "max"].includes(v) ? v : "1080";
}

// Fetch with a hard timeout + one retry on transient (network / 5xx) failure,
// so callers always get an answer or a clear error, never a hang.
async function fetchWithRetry(url, options = {}, timeoutMs = 12000, attempts = 2) {
  let lastErr;
  for (let attempt = 0; attempt < attempts; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { ...options, signal: ctrl.signal });
      clearTimeout(timer);
      if ((res.status >= 500 || res.status === 429) && attempt < attempts - 1) {
        lastErr = new Error(`Upstream ${res.status}`);
        await new Promise((r) => setTimeout(r, res.status === 429 ? 700 : 250));
        continue;
      }
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err.name === "AbortError" ? new Error("The download service took too long to respond. Try again.") : err;
      if (attempt === attempts - 1) throw lastErr;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw lastErr;
}

function fmtSize(bytes) {
  if (!bytes) return "";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

const abs = (u) => (!u ? u : u.startsWith("//") ? "https:" + u : u.startsWith("/") ? "https://www.tikwm.com" + u : u);

async function viaTikwm(url) {
  let d = null;
  for (const hd of [1, 0]) { // HD first; plain as fallback if HD lookup fails
    const api = `https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=${hd}`;
    const res = await fetchWithRetry(api, { headers: { "User-Agent": "Mozilla/5.0 ClipDrop" } }, 12000);
    const json = await res.json().catch(() => null);
    d = json && json.data;
    if (d && (d.hdplay || d.play || d.images?.length || d.music)) break;
    d = null;
  }
  if (!d) throw new Error("TikTok could not read that link. Make sure the post is public and the link is complete.");

  const downloads = [];
  // Photo slideshow post: images[] holds every slide, full size, no watermark.
  if (Array.isArray(d.images) && d.images.length) {
    d.images.forEach((img, i) => {
      downloads.push({ type: "image", format: "JPG", label: `Download image ${i + 1}`, quality: "Full size", url: abs(img) });
    });
  }
  if (d.hdplay) downloads.push({ type: "video", format: "MP4", label: "Download HD — no watermark", quality: `HD${d.hd_size ? " · " + fmtSize(d.hd_size) : ""}`, url: abs(d.hdplay) });
  if (d.play && d.play !== d.hdplay) downloads.push({ type: "video", format: "MP4", label: "Download — no watermark", quality: `SD${d.size ? " · " + fmtSize(d.size) : ""}`, url: abs(d.play) });
  if (d.wmplay) downloads.push({ type: "video", format: "MP4", label: "Download with watermark", quality: "SD", url: abs(d.wmplay) });
  if (d.music) downloads.push({ type: "audio", format: "MP3", label: "Download audio only", quality: "MP3", url: abs(d.music) });
  if (!downloads.length) throw new Error("No downloadable media found on that TikTok post.");

  return {
    ok: true,
    platform: "TikTok",
    platform_id: "tiktok",
    kind: Array.isArray(d.images) && d.images.length ? "images" : "video",
    title: d.title || "TikTok post",
    caption: d.title || "",
    author: d.author?.nickname || d.author?.unique_id || "",
    author_username: d.author?.unique_id || "",
    thumbnail: abs(d.cover || d.origin_cover || (d.images && d.images[0]) || ""),
    duration_seconds: d.duration || null,
    downloads,
  };
}

async function viaCobalt(url, platform, { format, quality }) {
  const base = (process.env.COBALT_API_URL || "").replace(/\/+$/, "");
  if (!base) {
    const err = new Error(
      `${platform.name} downloads run through your Cobalt instance, which is not connected yet. ` +
      `Add COBALT_API_URL in Vercel Environment Variables (steps are in the README), then redeploy. ` +
      `TikTok and direct file links already work without it.`
    );
    err.status = 501;
    err.code = "provider_not_configured";
    throw err;
  }
  const headers = { Accept: "application/json", "Content-Type": "application/json" };
  if (process.env.COBALT_API_KEY) headers.Authorization = `Api-Key ${process.env.COBALT_API_KEY}`;
  const res = await fetchWithRetry(base + "/", {
    method: "POST",
    headers,
    body: JSON.stringify({
      url,
      videoQuality: normalizeQuality(quality),
      downloadMode: format === "audio" ? "audio" : "auto",
      audioFormat: "mp3",
      audioBitrate: "320",
      filenameStyle: "pretty",
    }),
  }, 28000, 1);
  const json = await res.json().catch(() => null);
  if (!json) throw new Error("The download service returned an unreadable response. Try again in a moment.");
  if (json.status === "error") {
    const err = new Error(`Could not fetch that ${platform.name} link (${json.error?.code || "unknown error"}). Make sure the post is public.`);
    err.code = json.error?.code || "provider_error";
    throw err;
  }
  if (json.status === "picker" && Array.isArray(json.picker) && json.picker.length) {
    return {
      ok: true,
      platform: platform.name,
      platform_id: platform.id,
      kind: "mixed",
      title: `${platform.name} media`,
      author: "",
      thumbnail: json.picker.find((p) => p.thumb)?.thumb || "",
      downloads: json.picker.map((p, i) => ({
        type: p.type === "photo" || p.type === "gif" ? "image" : p.type === "audio" ? "audio" : "video",
        format: p.type === "photo" ? "JPG" : "MP4",
        label: `Download ${p.type === "photo" ? "image" : p.type === "gif" ? "GIF" : "video"} ${i + 1}`,
        quality: "Full size",
        url: p.url,
        thumbnail: p.thumb || "",
      })),
    };
  }
  if (json.url) {
    const isAudio = format === "audio" || platform.id === "soundcloud";
    return {
      ok: true,
      platform: platform.name,
      platform_id: platform.id,
      kind: isAudio ? "audio" : "video",
      title: json.filename || `${platform.name} ${isAudio ? "audio" : "video"}`,
      author: "",
      thumbnail: "",
      downloads: [{
        type: isAudio ? "audio" : "video",
        format: isAudio ? "MP3" : "MP4",
        label: isAudio ? "Download audio" : "Download video — no watermark",
        quality: isAudio ? "MP3" : `${normalizeQuality(quality)}p`,
        url: json.url,
      }],
    };
  }
  throw new Error(`Could not fetch that ${platform.name} link. Make sure the post is public and try again.`);
}

async function viaYtdlp(url, platform, { format, quality }) {
  const base = (process.env.YTDLP_API_URL || "").replace(/\/+$/, "");
  if (!base) return null; // not connected: caller decides the error
  const headers = { Accept: "application/json", "Content-Type": "application/json" };
  if (process.env.YTDLP_API_KEY) headers.Authorization = `Bearer ${process.env.YTDLP_API_KEY}`;
  const res = await fetchWithRetry(base + "/", {
    method: "POST",
    headers,
    body: JSON.stringify({ url, format, quality: normalizeQuality(quality) }),
  }, 28000, 1);
  const json = await res.json().catch(() => null);
  if (!json || !json.ok || !Array.isArray(json.downloads) || !json.downloads.length) {
    const err = new Error(json?.message || `The media engine could not read that ${platform?.name || "site"} link. Make sure the post is public.`);
    err.code = json?.code || "provider_error";
    throw err;
  }
  return {
    ok: true,
    platform: json.platform || platform?.name || "Web",
    platform_id: platform?.id || "web",
    kind: json.kind || "video",
    title: json.title || "Your download is ready",
    caption: json.caption || "",
    author: json.author || "",
    author_username: json.author_username || "",
    thumbnail: json.thumbnail || "",
    duration_seconds: json.duration_seconds || null,
    downloads: json.downloads,
  };
}

// Built-in engine: same deployment, /api/engine (Python + yt-dlp/gallery-dl).
// Ready-made — Vercel provides the production URL automatically.
function builtinBase() {
  if (process.env.CLIPDROP_ENGINE_URL) return process.env.CLIPDROP_ENGINE_URL.replace(/\/+$/, "");
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  return host ? `https://${host}` : null;
}
async function viaBuiltin(url, platform, { format, quality }) {
  const base = builtinBase();
  if (!base) return null; // local dev without Vercel env: caller decides
  const headers = { Accept: "application/json", "Content-Type": "application/json" };
  if (process.env.CLIPDROP_INTERNAL_KEY) headers.Authorization = `Bearer ${process.env.CLIPDROP_INTERNAL_KEY}`;
  const res = await fetchWithRetry(base + "/api/engine", {
    method: "POST",
    headers,
    body: JSON.stringify({ url, format, quality: normalizeQuality(quality) }),
  }, 28000, 1);
  const json = await res.json().catch(() => null);
  if (!json || !json.ok || !Array.isArray(json.downloads) || !json.downloads.length) {
    const err = new Error(json?.message || `Could not fetch that ${platform?.name || "site"} link. Make sure the post is public.`);
    err.code = json?.code || "provider_error";
    if (Array.isArray(json?.details)) err.details = json.details;
    throw err;
  }
  return {
    ok: true,
    platform: json.platform || platform?.name || "Web",
    platform_id: platform?.id || "web",
    kind: json.kind || "video",
    title: json.title || "Your download is ready",
    caption: json.caption || "",
    author: json.author || "",
    author_username: json.author_username || "",
    thumbnail: json.thumbnail || "",
    duration_seconds: json.duration_seconds || null,
    downloads: json.downloads,
  };
}

// Try every configured engine in order; first success wins.
// Cobalt (if set) -> built-in engine (always on Vercel) -> external engine (if set).
async function viaEngines(url, platform, opts) {
  const attempts = [];
  if (process.env.COBALT_API_URL) attempts.push(() => viaCobalt(url, platform, opts));
  attempts.push(() => viaBuiltin(url, platform, opts));
  if (process.env.YTDLP_API_URL) attempts.push(() => viaYtdlp(url, platform, opts));
  let lastErr = null, tried = false;
  for (const attempt of attempts) {
    try {
      const result = await attempt();
      if (result) return result;
    } catch (err) { tried = true; lastErr = err; }
  }
  if (tried && lastErr) throw lastErr;
  return null;
}

function notConfiguredError(platform) {
  const name = platform?.name || "That site";
  const err = new Error(
    `${name} could not be fetched right now. The built-in engine runs automatically on Vercel; ` +
    `make sure the post is public and try again in a moment.`
  );
  err.status = 501;
  err.code = "provider_not_configured";
  return err;
}

/**
 * Main entry. options: { format: "auto"|"video"|"audio"|"images", quality: "1080" }
 * Returns the result object, or throws an Error with .status/.code set.
 */
export async function download(rawUrl, options = {}) {
  const started = Date.now();
  const opts = { format: normalizeFormat(options.format), quality: normalizeQuality(options.quality) };
  const cleaned = extractUrl(rawUrl);
  let cacheKey = null;
  try {
    const probe = normalizeUrl(new URL(cleaned));
    cacheKey = `${opts.format}|${opts.quality}|${probe.toString()}`;
    const hit = cacheGet(cacheKey);
    if (hit) return { ...structuredClone(hit), cached: true, response_time_ms: Date.now() - started };
    const pending = IN_FLIGHT.get(cacheKey);
    if (pending) {
      const shared = await pending;
      return { ...structuredClone(shared), cached: true, response_time_ms: Date.now() - started };
    }
  } catch (err) {
    if (cacheKey && IN_FLIGHT.has(cacheKey)) throw err; // shared fetch failed: same error for all waiters
    /* invalid URL: fall through to the validating path below */
  }
  const work = (async () => {
    const result = await downloadUncached(cleaned, opts);
    // Dedupe identical download URLs, keep first (best) occurrence.
    const seen = new Set();
    result.downloads = result.downloads.filter((d) => { const k = d.type + "|" + d.url; return d.url && !seen.has(k) && seen.add(k); });
    result.cached = false;
    result.response_time_ms = Date.now() - started;
    if (cacheKey) cacheSet(cacheKey, structuredClone(result));
    return result;
  })();
  if (cacheKey) {
    IN_FLIGHT.set(cacheKey, work);
    work.finally(() => IN_FLIGHT.delete(cacheKey)).catch(() => {});
  }
  return work;
}

async function downloadUncached(rawUrl, options = {}) {
  const format = normalizeFormat(options.format);
  let u;
  try { u = normalizeUrl(new URL(String(rawUrl || "").trim())); }
  catch { const e = new Error("That does not look like a valid link."); e.status = 400; e.code = "invalid_url"; throw e; }
  if (!/^https?:$/.test(u.protocol) || BLOCKED_HOSTS.test(u.hostname)) {
    const e = new Error("Only public http/https links are supported."); e.status = 400; e.code = "invalid_url"; throw e;
  }

  let result;
  if (DIRECT_MEDIA.test(u.pathname)) {
    const ext = u.pathname.split(".").pop().toUpperCase();
    const type = /MP3|M4A|WAV/.test(ext) ? "audio" : /JPG|JPEG|PNG|WEBP|GIF/.test(ext) ? "image" : "video";
    result = {
      ok: true, platform: "Direct file", platform_id: "direct", kind: type,
      title: decodeURIComponent(u.pathname.split("/").pop() || "media file"),
      author: "", thumbnail: type === "image" ? u.toString() : "",
      downloads: [{ type, format: ext, label: "Download file", quality: ext, url: u.toString() }],
    };
  } else {
    const platform = platformOf(u);
    const linkKind = platform ? classifyLink(u, platform) : "unknown";
    if (platform && linkKind !== "post") {
      const e = new Error(linkKind === "profile"
        ? `That is a ${platform.name} profile link, not a post. Open the post, copy its link, then paste it here.`
        : `That is the ${platform.name} homepage/search, not a post. Open the post, copy its link, then paste it here.`);
      e.status = 400; e.code = "not_a_post_link"; throw e;
    }
    if (platform?.id === "tiktok") {
      // TikTok uses OUR engine first, exactly like every other platform.
      // TikWM is only a silent fallback (slideshows / HD) if it fails.
      result = await viaEngines(u.toString(), platform, { format, quality: options.quality }).catch(() => null);
      if (!result) result = await viaTikwm(u.toString());
    } else if (!platform) {
      const e = new Error("That platform is not supported yet. ClipDrop covers 100 platforms — search the list on the homepage, or paste a direct MP4/MP3/JPG file link.");
      e.status = 400; e.code = "unsupported_platform"; throw e;
    } else {
      // Listed platform: built-in engine handles it, ready-made.
      result = await viaEngines(u.toString(), platform, { format, quality: options.quality });
      if (!result) throw notConfiguredError(platform);
    }
  }

  result.source_url = u.toString();
  if (format !== "auto") {
    const wanted = format === "images" ? "image" : format;
    const filtered = result.downloads.filter((d) => d.type === wanted);
    if (filtered.length) result.downloads = filtered;
    else if (format === "audio" && result.platform_id !== "tiktok") {
      // Cobalt already returned audio above when format=audio; nothing to filter.
    } else {
      const e = new Error(`No ${format} available for that post. Try format "auto" to see everything it offers.`);
      e.status = 404; e.code = "format_not_available"; throw e;
    }
  }
  return result;
}
