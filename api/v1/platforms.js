// GET /api/v1/platforms — every supported platform and what it can return.
import { PLATFORMS, TOTAL_SUPPORTED_SITES } from "../../lib/downloader.js";

export default function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.status(200).json({
    ok: true,
    featured_count: PLATFORMS.length,
    total_supported_sites: TOTAL_SUPPORTED_SITES,
    all_sites_url: "/assets/sites.json",
    platforms: PLATFORMS.map((p) => ({
      id: p.id,
      name: p.name,
      domains: p.hosts,
      media: p.media,
      works_out_of_the_box: Boolean(p.native),
    })),
    note: "TikTok and direct media links work immediately. Featured platforms run through Cobalt (COBALT_API_URL); 1,200+ sites run through the universal yt-dlp + gallery-dl engine (YTDLP_API_URL). Full site list: /assets/sites.json",
  });
}
