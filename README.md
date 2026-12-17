<p align="center">
  <img src="assets/clipdrop-logo-v8.png" alt="ClipDrop logo" width="120">
</p>

<h1 align="center">ClipDrop</h1>

<p align="center">
  <strong>Every social media download. One drop.</strong><br>
  Paste a public link → preview → save the <strong>video, images, or MP3</strong>.
</p>

<p align="center">
  <a href="https://clipdrop-ten-sage.vercel.app"><strong>Live site</strong></a> ·
  <a href="https://clipdrop-ten-sage.vercel.app/docs.html">API docs</a> ·
  <a href="#deploy">Deploy your own</a> ·
  <a href="LICENSE">MIT License</a>
</p>

<p align="center"><em>Powered by <strong>J4K iTeach, Inc.</strong></em></p>

---

## Features

- **100 platforms** with real brand icons, clean search, and filters — only the top platforms show first, the rest are one tap away
- **Everything a post offers**: reels, videos, shorts, photos, carousels, GIFs, cover images, and MP3/audio where available
  - *Example — Facebook:* reels and videos, photos, and the audio/music track
  - *Example — TikTok:* no-watermark HD/SD video, every photo-slide image, and MP3
  - *Example — Instagram:* reels, photos, carousels, and audio
- **Preview before you save** — watch the video or listen to the audio right on the page
- **Fast**: result caching, request merging, tracking-parameter stripping, and a small no-framework frontend
- **Private by design**: no account, no password, no link history — see the [Privacy Policy](https://clipdrop-ten-sage.vercel.app/privacy.html)
- **iPhone-smooth UI**: light/dark mode, works on phone and desktop
- **Free public API** for your app, bot, or website — [docs](https://clipdrop-ten-sage.vercel.app/docs.html)
- **Open source** (MIT): fork it, self-host it, build on it

## Supported platforms (100)

**Video & social:** TikTok | Instagram | Facebook | YouTube | X / Twitter ·
Pinterest | Reddit | Snapchat | Threads | LinkedIn | Twitch Clips | Vimeo ·
Dailymotion | Tumblr | Bluesky | Bilibili | VK | Loom | OK.ru | Xiaohongshu
(RedNote) | Rumble | Kick | Telegram | Weibo | Niconico | Giphy | Odysee ·
Kwai | Douyin | Streamable | TED | Mastodon | CapCut | Lemon8 | PeerTube ·
9GAG | Likee | ShareChat | Triller | Messenger | Dribbble | Patreon ·
Substack | Wattpad | Goodreads | Letterboxd

**Photos & galleries:** Imgur | VSCO | Flickr | Behance | Medium | Quora

**Music & audio:** SoundCloud | Spotify | Bandcamp | Mixcloud | Apple Music ·
Deezer | TIDAL | Audiomack | YouTube Music | Last.fm | Genius

**Messaging (public links):** WhatsApp | Discord | Signal | Viber | LINE ·
WeChat | KakaoTalk

**Art, photos & documents:** DeviantArt | Pixiv | ArtStation | 500px ·
Unsplash | Pexels | Pixabay | SmugMug | SlideShare | Issuu | ResearchGate ·
Academia.edu | BeReal | IMDb

**Podcasts & more audio:** Apple Podcasts | Castbox | Overcast ·
Pocket Casts | iHeartRadio | Shazam | Napster

**More video & social:** Nebula | Floatplane | Wistia | Minds | MeWe ·
Kik | Zalo | Gumroad | Naver TV

Plus direct media file links (MP4/WebM/MP3/JPG…) you have rights to.

> **Ready-made:** all 100 platforms, TikTok included, plus direct files work
> immediately after deploy — the media engine (yt-dlp + gallery-dl) is
> built into the same Vercel deployment at `/api/engine`, no separate
> service or environment variables needed. Only **public** posts work;
> private, DRM, and paywalled content cannot be fetched, by design. Some
> platforms block datacenter IPs (YouTube/Facebook/Instagram can be
> strict), so an optional external engine/Cobalt below improves success
> on those.

## Deploy

### 1. Website (Vercel, ~2 minutes)

1. Fork this repo (or push this folder to your own repo).
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** the repo.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
4. Click **Deploy**. TikTok and direct links already work.

### 2. Optional: external engine for stricter platforms

The built-in engine already fetches reels, videos, photos, carousels, and
audio for the listed platforms. The included `ytdlp-service/` is the same
engine as a standalone service — deploy it only if you want an extra
fallback with a different IP.

1. One-click: [Deploy the engine on Render](https://render.com/deploy?repo=https://github.com/J4K-iTeach/ClipDrop)
   (or go to [render.com](https://render.com) → **New → Blueprint**).
2. Connect this repo and **Apply** — the root `render.yaml` creates the
   `clipdrop-engine` service and generates its `API_KEY`.
3. When it is live, copy the service URL and the `API_KEY`
   (Render → your service → **Environment**).
4. In Vercel → your project → **Settings → Environment Variables**, add:
   - `YTDLP_API_URL` = the Render service URL
   - `YTDLP_API_KEY` = the generated key
5. **Deployments → ⋯ → Redeploy**, then test a public Facebook reel or
   Instagram post.

Free Render services sleep when idle, so the first request after a break can
be slow — open `<your-engine-url>/health` to wake it, or just retry the link.
Railway, Fly.io, Hugging Face Spaces, and any VPS also work — see
[`ytdlp-service/README.md`](ytdlp-service/README.md).

*Optional:* self-host [Cobalt](https://github.com/imputnet/cobalt) as a second
engine and set `COBALT_API_URL` (and `COBALT_API_KEY` if enabled). ClipDrop
tries Cobalt first and falls back to the media engine automatically.

Owner setup checklist: [`FINAL-SETUP.md`](FINAL-SETUP.md) — upload, engine deploy, connect, and verify with `/api/v1/health?deep=1`.

## Developer API

One JSON endpoint turns a public link into direct download URLs:

```bash
curl -X POST https://clipdrop-ten-sage.vercel.app/api/v1/download \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.tiktok.com/@user/video/123", "format": "auto"}'
```

| Endpoint | What it does |
|---|---|
| `POST /api/v1/download` `{url, format?, quality?}` | Link → JSON download URLs (video/images/MP3) |
| `GET /api/v1/download?url=…&format=audio` | Same, via query string |
| `GET /api/v1/platforms` | All 100 platforms + media types |
| `GET /api/v1/health` | Status + which providers are connected |

- `format`: `auto` (default), `video`, `images`, `audio` (aliases `mp4`, `mp3`, `photo` work too)
- CORS is enabled. The API is open by default; set `CLIPDROP_API_KEYS` in
  Vercel to require keys (`x-api-key` header). Your own website keeps working
  either way.
- Full documentation: [`/docs.html`](https://clipdrop-ten-sage.vercel.app/docs.html)

## Project structure

```
index.html          Downloader page (clean UI, 100 platforms, search + filters)
docs.html           Public API documentation
privacy.html        Privacy Policy
terms.html          Terms of Service
dmca.html           DMCA / copyright page
styles.css          iOS-style light/dark theme, mobile-first, no framework
app.js              Paste/detect/preview UI (no history, no tracking)
lib/downloader.js   Core: one own engine for all platforms + direct files
api/                Website endpoint + public API v1 + built-in engine.py
requirements.txt    Built-in engine deps (yt-dlp + gallery-dl), auto-installed by Vercel
assets/             ClipDrop logo + 100 platform icons (SVG)
ytdlp-service/      Media engine (yt-dlp + gallery-dl) — deploy separately
render.yaml         One-click Render Blueprint for the media engine
vercel.json         Vercel config (Singapore region, caching, timeouts)
.env.example        Environment variables reference
```

No dependencies and no build step — plain HTML/CSS/JS plus serverless
functions, so it runs comfortably on free tiers.

## Legal

Download only content you own or have permission to save. ClipDrop does not
host media, provide pirated movies, or bypass DRM/paywalls, and it is not
affiliated with any platform listed. See the
[Terms of Service](https://clipdrop-ten-sage.vercel.app/terms.html),
[Privacy Policy](https://clipdrop-ten-sage.vercel.app/privacy.html), and
[DMCA](https://clipdrop-ten-sage.vercel.app/dmca.html) pages.

## Contributing

Issues and pull requests are welcome — new platforms, extractor fixes, and UI
polish especially. Please keep the UI simple and the platform list honest:
only list what the engines can actually fetch from public links.

## License

[MIT](LICENSE) © 2026 J4K iTeach, Inc.

<p align="center">Powered by <strong>J4K iTeach, Inc.</strong></p>
