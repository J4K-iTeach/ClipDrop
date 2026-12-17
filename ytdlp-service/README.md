# ClipDrop Universal Engine (1,200+ sites)

This small service is what turns ClipDrop from 40 featured platforms into
**1,200+ supported sites**. It runs two open-source extractors:

| Engine | Covers | Role in ClipDrop |
|---|---|---|
| **yt-dlp** | 1,204 sites — social, news, sports, education, broadcasters | Video + audio from the long tail |
| **gallery-dl** | Image boards, galleries, carousels | Full-size images yt-dlp misses |

It returns **direct media URLs only**. Nothing is downloaded, hosted or
stored. Public links only — no cookies, no logins, no DRM/paywall bypass.
Live streams are refused.

## Deploy (pick one, all have free tiers)

**Render (easiest):** New → Web Service → connect your ClipDrop GitHub repo →
Root Directory: `ytdlp-service` → Runtime: Docker → Free plan → Deploy.
Render generates an `API_KEY` for you (Environment tab).

**Railway / Fly.io / Hugging Face Spaces (Docker):** point them at this
folder; the included `Dockerfile` does the rest. Set env `API_KEY` to a
long random string you invent.

**Any VPS (Oracle Always Free works great):**
```bash
cd ytdlp-service
docker build -t clipdrop-universal .
docker run -d --restart unless-stopped -p 8080:8080 -e API_KEY=your-long-secret clipdrop-universal
```
Put HTTPS in front (Caddy/Nginx/Cloudflare Tunnel) — Vercel needs an
`https://` URL.

## Connect it to ClipDrop

In Vercel → your project → Settings → Environment Variables:

- `YTDLP_API_URL` = `https://your-service.example.com`
- `YTDLP_API_KEY` = the same secret as the service's `API_KEY`

Redeploy. Test: open `https://your-service.example.com/health` — it reports
the extractor count. Then paste any public link (a news clip, a TED talk,
a 9GAG post…) into ClipDrop.

## API

```
POST /            {"url": "...", "format": "auto|video|audio|images", "quality": "1080"}
GET  /health      {"ok": true, "extractors": 1700+, "auth_required": true}
```

Response matches ClipDrop's own API shape (`downloads[]` with type, format,
label, quality, url), so the website and public API need no changes.

## Honest limits

- Sites change constantly; an extractor can break until yt-dlp updates.
  Redeploying rebuilds with the latest yt-dlp — do it monthly.
- Some sites block datacenter IPs. A VPS IP usually fares better than a
  free-tier IP. TikTok is handled by ClipDrop's native path either way.
- Returned URLs expire (CDN signatures). Save promptly.
