// ClipDrop PUBLIC API v1 — for developers who want to use the platform.
//
//   POST /api/v1/download        { "url": "...", "format": "auto|video|audio|images", "quality": "1080" }
//   GET  /api/v1/download?url=...&format=audio
//
// Auth (optional): set CLIPDROP_API_KEYS in Vercel Environment Variables to a
// comma-separated list of keys. When set, callers must send one as the
// "x-api-key" header (or "Authorization: Bearer <key>"). When not set, the
// API is open. Full docs: /docs.html
import { download } from "../../lib/downloader.js";

function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key, Authorization");
}

function authorized(req) {
  const keys = (process.env.CLIPDROP_API_KEYS || "").split(",").map((k) => k.trim()).filter(Boolean);
  if (!keys.length) return true; // open mode
  const given = req.headers["x-api-key"] || String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  return keys.includes(given);
}

export default async function handler(req, res) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (!["GET", "POST"].includes(req.method)) {
    return res.status(405).json({ ok: false, code: "method_not_allowed", message: "Use GET or POST." });
  }
  if (!authorized(req)) {
    return res.status(401).json({ ok: false, code: "unauthorized", message: "Missing or invalid API key. Send it as the x-api-key header." });
  }
  const input = req.method === "GET" ? req.query : req.body || {};
  if (!input.url) {
    return res.status(400).json({ ok: false, code: "missing_url", message: "Send a url: POST { \"url\": \"https://...\" } or GET ?url=https://..." });
  }
  try {
    const data = await download(input.url, { format: input.format, quality: input.quality });
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.status || 502).json({ ok: false, code: err.code || "download_failed", message: err.message });
  }
}
