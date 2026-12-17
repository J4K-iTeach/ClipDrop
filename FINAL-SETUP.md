# ClipDrop v18.0.0 — Ready-Made Setup

No engine deployment and no environment variables needed. The media engine
(yt-dlp + gallery-dl) is built into the same Vercel deployment at
`/api/engine`, so all 100 platforms turn on by themselves — like TikTok.
Only **public** posts can be fetched; private, DRM, and paywalled content
cannot, by design. Some platforms block datacenter IPs (YouTube, Facebook,
and Instagram can be strict) — if a link fails there, retry, and see the
optional external engine at the bottom.

## Only step — upload this source

Note: this zip intentionally contains no `.github/workflows/` files.
GitHub rejects bot commits that create/update workflow files, which is
what broke the v17 upload (ci.yml). The existing unzip workflow in the
repo stays as-is.
1. Open https://github.com/J4K-iTeach/ClipDrop
2. **Add file → Upload files**, upload `clipdrop-v18.0.0-full-src.zip`
3. **Commit changes**. The unzip workflow extracts it and Vercel redeploys
   (Vercel auto-installs `requirements.txt` for the built-in engine).
4. Check https://clipdrop-ten-sage.vercel.app/api/v1/health — `release`
   must say `18.0.0` and `builtin_engine` must say `connected`.
5. Test one public link each: Facebook reel, Instagram reel/photo,
   YouTube short, X video, Pinterest pin, Reddit post.

## Optional extras (not required)
- External engine fallback: deploy `ytdlp-service/` on Render
  (https://render.com/deploy?repo=https://github.com/J4K-iTeach/ClipDrop),
  then set `YTDLP_API_URL` + `YTDLP_API_KEY` in Vercel and redeploy.
  Tried automatically only when the built-in engine fails.
- Cobalt second engine: set `COBALT_API_URL` (tried first when set).
- Lock the public API: set `CLIPDROP_API_KEYS` in Vercel.
- Fix repo topics: `tiktok-downloader`, `video-downloader`.
- Publish a GitHub release tagged `v18.0.0`.

Powered by J4K iTeach, Inc. · MIT License
