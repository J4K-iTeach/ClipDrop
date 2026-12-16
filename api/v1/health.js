// GET /api/v1/health — is the API up, and which providers are connected?
import { PLATFORMS } from "../../lib/downloader.js";
export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).json({
    ok: true,
    service: "ClipDrop API",
    version: "v1",
    release: "6.0.0",
    platforms: PLATFORMS.length,
    providers: {
      tiktok: "connected",
      direct_files: "connected",
      cobalt_platforms: process.env.COBALT_API_URL ? "connected" : "not_configured",
    },
    api_key_required: Boolean((process.env.CLIPDROP_API_KEYS || "").trim()),
    docs: "/docs.html",
  });
}
