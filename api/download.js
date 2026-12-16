// ClipDrop website endpoint: POST /api/download { url, format?, quality? }
// (Developers: use the public API at /api/v1/download — see /docs.html)
import { download } from "../lib/downloader.js";

export default async function handler(req, res) {
  const input = req.method === "GET" ? req.query : req.body || {};
  if (!["GET", "POST"].includes(req.method)) {
    return res.status(405).json({ ok: false, code: "method_not_allowed", message: "Use GET or POST." });
  }
  try {
    const data = await download(input.url, { format: input.format, quality: input.quality });
    return res.status(200).json(data);
  } catch (err) {
    return res.status(err.status || 502).json({ ok: false, code: err.code || "download_failed", message: err.message });
  }
}
