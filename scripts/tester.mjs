// ClipDrop full tester: detector accuracy + routing for ALL 100 platforms.
// Run: node scripts/tester.mjs   (no network; engine is mocked locally)
import http from "node:http";
import fs from "node:fs";
import { PLATFORMS, platformOf, classifyLink, download } from "../lib/downloader.js";

let pass = 0, fail = 0; const failures = [];
const check = (name, cond, extra = "") => {
  if (cond) pass++; else { fail++; failures.push(`${name} ${extra}`); }
};

// sample post paths for platforms with strict detector rules
const POST_PATH = {
  instagram: "/p/ABC123/", tiktok: "/@user/video/123456", youtube: "/watch?v=abc123",
  youtubemusic: "/watch?v=abc123", x: "/user/status/123456",
  facebook: "/watch/?v=123456", threads: "/@user/post/ABC123",
  reddit: "/r/test/comments/abc123/title/", pinterest: "/pin/123456/",
};
const PROFILE_PATH = {
  instagram: "/someuser/", tiktok: "/@someuser", youtube: "/@channel",
  x: "/someuser", facebook: "/somepage", threads: "/@someuser",
  reddit: "/user/someuser", pinterest: "/someuser/",
};

// 1) Detector: every platform, every host
for (const p of PLATFORMS) {
  for (const host of p.hosts) {
    const u = new URL(`https://${host}${POST_PATH[p.id] || "/post/123456"}`);
    check(`detect ${p.id} via ${host}`, platformOf(u)?.id === p.id, `got ${platformOf(u)?.id}`);
    check(`classify post ${p.id} via ${host}`, classifyLink(u, p) === "post");
  }
  if (PROFILE_PATH[p.id]) {
    const u = new URL(`https://${p.hosts[0]}${PROFILE_PATH[p.id]}`);
    check(`profile rejected ${p.id}`, classifyLink(u, p) === "profile", `got ${classifyLink(u, p)}`);
  }
  // lookalike domains must NOT match
  const fake = new URL(`https://evil${p.hosts[0]}/post/1`);
  check(`fake domain rejected ${p.id}`, platformOf(fake)?.id !== p.id);
  const fake2 = new URL(`https://${p.hosts[0]}.evil.com/post/1`);
  check(`suffix domain rejected ${p.id}`, platformOf(fake2)?.id !== p.id);
  // icon exists
  check(`icon ${p.id}`, fs.existsSync(new URL(`../assets/icons/${p.id}.svg`, import.meta.url)));
}

// 2) Frontend/backend parity
const appJs = fs.readFileSync(new URL("../app.js", import.meta.url), "utf8");
for (const p of PLATFORMS) check(`parity ${p.id}`, appJs.includes(`id: "${p.id}"`));

// 3) Routing: every platform through download() with a mocked own-engine
const server = http.createServer((req, res) => {
  let body = ""; req.on("data", (c) => body += c);
  req.on("end", () => {
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({
      ok: true, platform: "Mock", kind: "video", title: "Test post",
      caption: "test caption", author: "tester", author_username: "tester",
      thumbnail: "https://cdn.example.com/cover.jpg",
      downloads: [
        { type: "video", format: "MP4", label: "Download video", quality: "Full size", url: "https://cdn.example.com/v.mp4" },
        { type: "audio", format: "MP3", label: "Download MP3 song", quality: "Audio", url: "https://cdn.example.com/v.mp4" },
        { type: "image", format: "JPG", label: "Download image 1", quality: "Full size", url: "https://cdn.example.com/i.jpg" },
      ],
    }));
  });
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
process.env.CLIPDROP_ENGINE_URL = `http://127.0.0.1:${server.address().port}/engine`;

for (const p of PLATFORMS) {
  const url = `https://${p.hosts[0]}${POST_PATH[p.id] || "/post/123456"}`;
  try {
    const data = await download(url, { format: "auto" });
    check(`route ${p.id}`, data.ok && data.platform_id === p.id && data.downloads.length >= 3,
      `platform_id=${data.platform_id} downloads=${data.downloads?.length}`);
    check(`caption ${p.id}`, data.caption === "test caption");
    check(`mp3 ${p.id}`, data.downloads.some((d) => d.type === "audio"));
  } catch (e) {
    check(`route ${p.id}`, false, e.message);
  }
}
// profile links rejected end-to-end
try {
  await download("https://www.instagram.com/someuser/", { format: "auto" });
  check("profile download rejected", false);
} catch (e) { check("profile download rejected", e.code === "not_a_post_link", e.code); }
server.close();

console.log(`\nClipDrop tester: ${pass} passed, ${fail} failed (${PLATFORMS.length} platforms)`);
if (failures.length) { console.log("\nFAILURES:"); failures.slice(0, 40).forEach((f) => console.log(" -", f)); }
process.exit(fail ? 1 : 0);
