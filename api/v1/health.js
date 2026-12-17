// GET /api/v1/health — is the API up, and which providers are connected?
// ?deep=1 (or ?warm=1) also pings the media engine / Cobalt so the owner can
// verify they are truly reachable, and wakes a sleeping free-tier engine.
import { PLATFORMS } from "../../lib/downloader.js";

async function ping(url, headers = {}) {
  if (!url) return "not_configured";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url.replace(/\/+$/, "") + "/health", { headers, signal: ctrl.signal });
    return res.ok ? "connected" : "unreachable";
  } catch {
    return "unreachable";
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  const deep = /[?&](deep|warm)=1/.test(req.url || "");
  let cobalt = process.env.COBALT_API_URL ? "connected" : "not_configured";
  let mediaEngine = process.env.YTDLP_API_URL ? "connected" : "not_configured";
  if (deep) {
    res.setHeader("Cache-Control", "no-store");
    [cobalt, mediaEngine] = await Promise.all([
      ping(process.env.COBALT_API_URL),
      ping(process.env.YTDLP_API_URL),
    ]);
  } else {
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  }
  res.status(200).json({
    ok: true,
    service: "ClipDrop API",
    version: "v1",
    release: "18.4.1",
    platform_count: PLATFORMS.length,
    providers: {
      tiktok: "builtin_engine",
      direct_files: "connected",
      builtin_engine: "connected",
      cobalt,
      media_engine: mediaEngine,
    },
    api_key_required: Boolean((process.env.CLIPDROP_API_KEYS || "").trim()),
    docs: "/docs.html",
    powered_by: "J4K iTeach, Inc.",
  });
}
