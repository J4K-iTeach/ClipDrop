# ClipDrop Media Engine

This small service powers ClipDrop's 69 non-TikTok platforms. It runs two
open-source extractors:

| Engine | Role |
|---|---|
| **yt-dlp** | Reels, videos, shorts, audio tracks, cover images |
| **gallery-dl** | Photos, carousels, and galleries yt-dlp misses |

It returns **direct media URLs only**. Nothing is downloaded, hosted, or
stored. Public links only — no cookies, no logins, no DRM/paywall bypass.
Live streams are refused.

## Deploy (pick one — all have free tiers)

**Render (easiest, one click):** [render.com](https://render.com) →
**New → Blueprint** → connect the ClipDrop repo → **Apply**. The root
`render.yaml` creates the `clipdrop-engine` Docker service and generates its
`API_KEY` (find it under the service's **Environment** tab).

**Railway / Fly.io / Hugging Face Spaces (Docker):** point them at this
folder; the included `Dockerfile` does the rest. Set env `API_KEY` to a long
random string you invent.

**Any VPS (Oracle Always Free works great):**

```bash
cd ytdlp-service
docker build -t clipdrop-engine .
docker run -d --restart unless-stopped -p 8080:8080 -e API_KEY=YOUR_SECRET clipdrop-engine
```

Put HTTPS in front (Caddy/Nginx/Cloudflare Tunnel) — Vercel needs an
`https://` URL.

## Connect it to ClipDrop

In Vercel → your project → **Settings → Environment Variables**:

- `YTDLP_API_URL` = `https://your-service.example.com`
- `YTDLP_API_KEY` = the same secret as the service's `API_KEY`

Redeploy, then test: open `https://your-service.example.com/health`, and
paste a public Facebook reel or Instagram post into ClipDrop.

## API

```
POST /            {"url": "...", "format": "auto|video|audio|images", "quality": "1080"}
GET  /health      {"ok": true, "service": "ClipDrop media engine", "auth_required": true}
```

Response matches ClipDrop's own API shape (`downloads[]` with type, format,
label, quality, url), so the website and public API need no changes.
`format: "images"` tries gallery-dl first; other formats try yt-dlp first,
with automatic fallback either way.

## Honest limits

- Platforms change constantly; an extractor can break until yt-dlp updates.
  Redeploying rebuilds with the latest yt-dlp — do it monthly.
- Some platforms block datacenter IPs. A VPS IP usually fares better than a
  free-tier IP. TikTok is handled by ClipDrop's native path either way.
- Free hosts sleep when idle; the first request can be slow. Retry the link.
- Returned URLs expire (CDN signatures). Save promptly.

Powered by **J4K iTeach, Inc.** · MIT License
