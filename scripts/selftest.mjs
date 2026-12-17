// ClipDrop self-test — no network. Run: node scripts/selftest.mjs
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
import { PLATFORMS, platformOf, extractUrl, normalizeUrl, normalizeFormat, download } from "../lib/downloader.js";

assert.equal(PLATFORMS.length, 100, "100 platforms");
assert.equal(new Set(PLATFORMS.map(p => p.id)).size, 100, "unique platform ids");
for (const p of PLATFORMS)
  assert.ok(existsSync(new URL(`../assets/icons/${p.id}.svg`, import.meta.url)), `icon for ${p.id}`);

assert.equal(platformOf(new URL("https://music.youtube.com/watch?v=x")).id, "youtubemusic");
assert.equal(platformOf(new URL("https://www.facebook.com/reel/1")).id, "facebook");
assert.equal(platformOf(new URL("https://example.com/x")), null);
assert.equal(extractUrl("check this https://www.tiktok.com/@a/video/1."), "https://www.tiktok.com/@a/video/1");
assert.equal(normalizeFormat("mp3"), "audio");
assert.equal(normalizeFormat("photo"), "images");
assert.ok(!normalizeUrl(new URL("https://instagram.com/p/x/?igsh=abc")).search.includes("igsh"));

const direct = await download("https://example.com/clip.mp4");
assert.equal(direct.platform_id, "direct");
await assert.rejects(() => download("https://example.com/page"), /not supported/);
delete process.env.YTDLP_API_URL; delete process.env.COBALT_API_URL;
await assert.rejects(() => download("https://www.facebook.com/reel/123"),
  (e) => e.code === "provider_not_configured");

// frontend/backend parity: every backend platform appears in app.js
const appJs = readFileSync(new URL("../app.js", import.meta.url), "utf8");
for (const p of PLATFORMS) assert.ok(appJs.includes(`id: "${p.id}"`), `app.js has ${p.id}`);

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
const health = readFileSync(new URL("../api/v1/health.js", import.meta.url), "utf8");
assert.ok(health.includes(`release: "${pkg.version}"`), "health release matches package version");
for (const f of ["index.html","docs.html","privacy.html","terms.html","dmca.html","LICENSE","README.md","FINAL-SETUP.md"])
  assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `${f} exists`);
console.log(`selftest ok — ClipDrop v${pkg.version}, 100 platforms, icons complete`);
