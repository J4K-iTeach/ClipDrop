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

// Fair-use rate limit: 60 requests/minute per IP (per instance).
const HITS = new Map();
function rateLimit(req, res) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown").split(",")[0].trim();
  const now = Date.now();
  const hits = (HITS.get(ip) || []).filter((t) => now - t < 60000);
  hits.push(now);
  HITS.set(ip, hits);
  if (HITS.size > 2000) HITS.delete(HITS.keys().next().value);
  res.setHeader("X-RateLimit-Limit", "60");
  res.setHeader("X-RateLimit-Remaining", String(Math.max(0, 60 - hits.length)));
  return hits.length > 60;
}

function inputOf(req) {
  if (req.method === "GET") return req.query || {};
  if (typeof req.body === "string") { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body || {};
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
  if (rateLimit(req, res)) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ ok: false, code: "rate_limited", message: "Too many requests. Limit is 60 per minute per IP — wait a minute and retry." });
  }
  if (!authorized(req)) {
    return res.status(401).json({ ok: false, code: "unauthorized", message: "Missing or invalid API key. Send it as the x-api-key header." });
  }
  const input = inputOf(req);
  if (!input.url) {
    return res.status(400).json({ ok: false, code: "missing_url", message: "Send a url: POST { \"url\": \"https://...\" } or GET ?url=https://..." });
  }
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
