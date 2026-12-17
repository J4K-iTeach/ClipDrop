// GET /api/v1/health — is the API up, and which providers are connected?
import { PLATFORMS, TOTAL_SUPPORTED_SITES } from "../../lib/downloader.js";
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).json({
    ok: true,
    service: "ClipDrop API",
    version: "v1",
    release: "7.0.0",
    featured_platforms: PLATFORMS.length,
    total_supported_sites: TOTAL_SUPPORTED_SITES,
    providers: {
      tiktok: "connected",
      direct_files: "connected",
      cobalt_platforms: process.env.COBALT_API_URL ? "connected" : "not_configured",
      universal_1200_sites: process.env.YTDLP_API_URL ? "connected" : "not_configured",
    },
    api_key_required: Boolean((process.env.CLIPDROP_API_KEYS || "").trim()),
    docs: "/docs.html",
  });
}
