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

- **70 platforms** with real brand icons, clean search, and filters — only the top platforms show first, the rest are one tap away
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

## Supported platforms (70)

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

Plus direct media file links (MP4/WebM/MP3/JPG…) you have rights to.

> **Honest status:** TikTok and direct files work immediately after deploy.
> The other platforms need one download engine connected — a free, one-time
> setup below. Only **public** posts work; private, DRM, and paywalled
> content cannot be fetched, by design.

## Deploy

### 1. Website (Vercel, ~2 minutes)

1. Fork this repo (or push this folder to your own repo).
2. Go to [vercel.com/new](https://vercel.com/new) → **Import** the repo.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
4. Click **Deploy**. TikTok and direct links already work.

### 2. Turn on the other 69 platforms (free media engine)

The included `ytdlp-service/` (yt-dlp + gallery-dl) fetches reels, videos,
photos, carousels, and audio for the listed platforms.

1. Go to [render.com](https://render.com) → **New → Blueprint**.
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
| `GET /api/v1/platforms` | All 70 platforms + media types |
| `GET /api/v1/health` | Status + which providers are connected |

- `format`: `auto` (default), `video`, `images`, `audio` (aliases `mp4`, `mp3`, `photo` work too)
- CORS is enabled. The API is open by default; set `CLIPDROP_API_KEYS` in
  Vercel to require keys (`x-api-key` header). Your own website keeps working
  either way.
- Full documentation: [`/docs.html`](https://clipdrop-ten-sage.vercel.app/docs.html)

## Project structure

```
index.html          Downloader page (clean UI, 70 platforms, search + filters)
docs.html           Public API documentation
privacy.html        Privacy Policy
terms.html          Terms of Service
dmca.html           DMCA / copyright page
styles.css          iOS-style light/dark theme, mobile-first, no framework
app.js              Paste/detect/preview UI (no history, no tracking)
lib/downloader.js   Core: TikTok native, direct files, Cobalt, media engine
api/                Website endpoint + public API v1 (download/platforms/health)
assets/             ClipDrop logo + 70 platform icons (SVG)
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
