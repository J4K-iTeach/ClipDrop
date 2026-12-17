# ClipDrop — All-in-One Social Media Downloader (Vercel-ready)

Paste a link → download the **video (MP4, no watermark), images (full size),
or audio (MP3)**. Real brand icons for 40 featured platforms, 1,204 supported sites in total, format picker,
mobile-friendly dark UI — plus a **public developer API** so other people can
build on your platform.

**Platforms:** TikTok · Instagram · Facebook · YouTube · X / Twitter ·
Pinterest · Reddit · Snapchat · Threads · LinkedIn · Twitch Clips · Vimeo ·
Dailymotion · SoundCloud · Tumblr · Bluesky · Bilibili · VK · Loom · OK.ru ·
direct media file links.

**Works immediately after deploy:** TikTok video (no-watermark HD/SD), TikTok
photo slideshows (every image, full size), TikTok MP3 audio, and direct
MP4/WebM/MP3/JPG links you have rights to.
**Two extra steps:** featured platforms run through a Cobalt instance you
control, and the other 1,164 sites through the included universal engine
(`ytdlp-service/`, yt-dlp + gallery-dl) — see step 3 below.

> Download only content you own or have permission to save. ClipDrop does not
> provide pirated movies and does not bypass DRM or paywalls.

---

## 1. Deploy to Vercel (about 2 minutes)

**Option A — drag and drop**
1. Go to https://vercel.com/new and log in.
2. Drag this whole folder (or the zip) into the upload area.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty.
4. Click **Deploy**. Done — you get a `your-project.vercel.app` link.

**Option B — GitHub**
1. Push this folder to a GitHub repo.
2. In Vercel: **Add New → Project → Import** the repo.
3. Framework Preset: **Other**, no build command. **Deploy**.

**Custom domain:** Vercel project → Settings → Domains → add your domain and
follow the DNS records Vercel shows you.

## 2. Test it

Open your site, paste any public TikTok link, tap **Download**. Video posts
give no-watermark HD/SD + MP3; photo posts give every image + MP3. Use the
format pills (Everything / Video MP4 / Images / Audio MP3) to filter.

## 3. Turn on the other platforms (Instagram, Facebook, YouTube, …)

These need a backend fetcher. ClipDrop uses
[Cobalt](https://github.com/imputnet/cobalt) (free, open source):

1. Deploy Cobalt on any small server/VPS or container host using its official
   Docker instructions: https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md
   (You need a public HTTPS URL for it, e.g. `https://cobalt.yourdomain.com`.)
2. In Vercel: your project → **Settings → Environment Variables**, add:
   - `COBALT_API_URL` = `https://cobalt.yourdomain.com`
   - `COBALT_API_KEY` = your key, only if you enabled API keys on Cobalt
3. **Deployments → ⋯ → Redeploy** so the variables take effect.
4. Test with a public Instagram reel / Facebook reel / YouTube Short link.

### 3b. Turn on the other 1,164 sites (1,200+ total)

Deploy the included `ytdlp-service/` folder (Docker; Render/Railway/Fly/
Oracle free tiers all work — full steps in `ytdlp-service/README.md`), then
in Vercel Environment Variables add `YTDLP_API_URL` (its HTTPS URL) and
`YTDLP_API_KEY` (the secret you set on the service), and redeploy.
Provider chain: TikTok native → direct files → Cobalt → universal engine,
with automatic fallback. The full 1,204-site list is searchable on the
homepage and at `/assets/sites.json`.

Until steps 3/3b are done, those platforms show a clear “not connected yet”
message instead of failing silently. TikTok keeps working either way.

## 4. Developer API — let others use your platform

Full docs live on your site at **`/docs.html`**. Summary:

| Endpoint | What it does |
|---|---|
| `POST /api/v1/download` `{url, format?, quality?}` | Link → JSON download URLs (video/images/MP3) |
| `GET /api/v1/download?url=…&format=audio` | Same, via query string |
| `GET /api/v1/platforms` | All 40 platforms + media types |
| `GET /api/v1/health` | Status + which providers are connected |

- CORS is enabled — browser apps, bots and servers can all call it.
- Open by default. To require keys, set `CLIPDROP_API_KEYS` in Vercel
  Environment Variables (comma-separated keys you invent) and redeploy.
  Callers then send `x-api-key: THEIR_KEY`. Your own website keeps working
  either way (it uses a separate internal endpoint).

## Project structure

```
index.html          Downloader page (format pills, 40 platforms, API section)
docs.html           Public API documentation page
styles.css          ClipDrop violet/blue dark theme, mobile responsive
app.js              Paste/detect/fetch UI, image slideshow grid (no history/recent links)
lib/downloader.js   Core engine: TikTok (video/images/MP3), Cobalt, direct files
api/download.js     Website endpoint
api/v1/download.js  Public developer API (CORS + optional API keys)
api/v1/platforms.js Public API: supported platforms
api/v1/health.js    Public API: status
assets/             ClipDrop logo + 40 platform icons (SVG) + sites.json (1,204 sites)
ytdlp-service/      Universal engine: yt-dlp + gallery-dl, deploy separately
vercel.json         Vercel config (clean URLs, function timeout, asset cache)
.env.example        Environment variables reference
```

No dependencies, no build step — plain HTML/CSS/JS plus serverless
functions, so it stays on Vercel's free tier easily.
