// GET /api/v1/platforms — every supported platform and what it can return.
import { PLATFORMS } from "../../lib/downloader.js";

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).json({
    ok: true,
    platform_count: PLATFORMS.length,
    platforms: PLATFORMS.map((p) => ({
      id: p.id,
      name: p.name,
      domains: p.hosts,
      media: p.media,
      works_out_of_the_box: Boolean(p.native),
    })),
    note: "TikTok and direct media links work immediately. The other platforms run through Cobalt (COBALT_API_URL) and/or the included media engine (YTDLP_API_URL).",
  });
}
