// ClipDrop website endpoint: POST /api/download { url, format?, quality? }
// (Developers: use the public API at /api/v1/download — see /docs.html)
import { download } from "../lib/downloader.js";

function inputOf(req) {
  if (req.method === "GET") return req.query || {};
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body || {};
}

export default async function handler(req, res) {
  if (!["GET", "POST"].includes(req.method)) {
    return res.status(405).json({ ok: false, code: "method_not_allowed", message: "Use GET or POST." });
  }
  const input = inputOf(req);
  try {
    const data = await download(input.url, { format: input.format, quality: input.quality });
    res.setHeader("X-Response-Time", `${data.response_time_ms}ms`);
    res.setHeader("X-ClipDrop-Cached", data.cached ? "hit" : "miss");
    res.setHeader("Cache-Control", "private, max-age=60");
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.status || 502).json({ ok: false, code: err.code || "download_failed", message: err.message, ...(err.details ? { details: err.details } : {}) });
  }
}
