const PLATFORMS = [
  { id: "tiktok",        name: "TikTok",       hosts: ["tiktok.com"],                          color: "#000000", note: "Video · Images · MP3" },
  { id: "instagram",     name: "Instagram",    hosts: ["instagram.com"],                       color: "linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)", note: "Reels · Photos" },
  { id: "facebook",      name: "Facebook",     hosts: ["facebook.com", "fb.watch"],            color: "#1877f2", note: "Reels · Videos" },
  { id: "youtube",       name: "YouTube",      hosts: ["youtube.com", "youtu.be"],             color: "#ff0000", note: "Shorts · MP3" },
  { id: "x",             name: "X / Twitter",  hosts: ["x.com", "twitter.com"],                color: "#000000", note: "Video · Images" },
  { id: "pinterest",     name: "Pinterest",    hosts: ["pinterest.com", "pinterest.ph", "pin.it"], color: "#e60023", note: "Video pins · Images" },
  { id: "reddit",        name: "Reddit",       hosts: ["reddit.com", "redd.it"],               color: "#ff4500", note: "Video · Images" },
  { id: "snapchat",      name: "Snapchat",     hosts: ["snapchat.com"],                        color: "#c9a800", note: "Spotlight · Stories" },
  { id: "threads",       name: "Threads",      hosts: ["threads.net", "threads.com"],          color: "#000000", note: "Video · Images" },
  { id: "linkedin",      name: "LinkedIn",     hosts: ["linkedin.com"],                        color: "#0a66c2", note: "Videos" },
  { id: "twitch",        name: "Twitch Clips", hosts: ["twitch.tv"],                           color: "#9146ff", note: "Clips" },
  { id: "vimeo",         name: "Vimeo",        hosts: ["vimeo.com"],                           color: "#1ab7ea", note: "Videos" },
  { id: "dailymotion",   name: "Dailymotion",  hosts: ["dailymotion.com", "dai.ly"],           color: "#0a0a0a", note: "Videos" },
  { id: "soundcloud",    name: "SoundCloud",   hosts: ["soundcloud.com"],                      color: "#ff5500", note: "Audio MP3" },
  { id: "tumblr",        name: "Tumblr",       hosts: ["tumblr.com"],                          color: "#001935", note: "Video · Images · Audio" },
  { id: "bluesky",       name: "Bluesky",      hosts: ["bsky.app"],                            color: "#0285ff", note: "Video · Images" },
  { id: "bilibili",      name: "Bilibili",     hosts: ["bilibili.com", "b23.tv"],              color: "#00a1d6", note: "Video · MP3" },
  { id: "vk",            name: "VK",           hosts: ["vk.com", "vkvideo.ru"],                color: "#0077ff", note: "Videos" },
  { id: "loom",          name: "Loom",         hosts: ["loom.com"],                            color: "#625df5", note: "Recordings" },
  { id: "odnoklassniki", name: "OK.ru",        hosts: ["ok.ru"],                               color: "#ee8208", note: "Videos" },
  { id: "xiaohongshu",   name: "Xiaohongshu",  hosts: ["xiaohongshu.com", "xhslink.com"],      color: "#ff2442", note: "Video · Images · Beta" },
  { id: "rumble",        name: "Rumble",       hosts: ["rumble.com"],                          color: "#85c742", note: "Videos · Beta" },
  { id: "kick",          name: "Kick",         hosts: ["kick.com"],                            color: "#53fc18", note: "Clips · VOD · Beta" },
  { id: "imgur",         name: "Imgur",        hosts: ["imgur.com"],                           color: "#1bb76e", note: "Images · GIF · Beta" },
  { id: "spotify",       name: "Spotify",      hosts: ["open.spotify.com"],                    color: "#1db954", note: "Audio · Beta" },
  { id: "telegram",      name: "Telegram",     hosts: ["t.me", "telegram.me"],                 color: "#26a5e4", note: "Public posts · Beta" },
  { id: "sinaweibo",     name: "Weibo",        hosts: ["weibo.com", "weibo.cn"],               color: "#e6162d", note: "Video · Images · Beta" },
  { id: "niconico",      name: "Niconico",     hosts: ["nicovideo.jp", "nico.ms"],             color: "#231815", note: "Videos · Beta" },
  { id: "bandcamp",      name: "Bandcamp",     hosts: ["bandcamp.com"],                        color: "#1da0c3", note: "Audio · Beta" },
  { id: "giphy",         name: "Giphy",        hosts: ["giphy.com"],                           color: "#00ff99", note: "GIF · Beta" },
  { id: "odysee",        name: "Odysee",       hosts: ["odysee.com"],                          color: "#ef1970", note: "Videos · Beta" },
  { id: "kuaishou",      name: "Kwai",         hosts: ["kuaishou.com", "kwai.com"],            color: "#ff4906", note: "Videos · Beta" },
  { id: "douyin",        name: "Douyin",       hosts: ["douyin.com", "iesdouyin.com"],         color: "#161823", note: "Video · Images · MP3 · Beta" },
  { id: "streamable",    name: "Streamable",   hosts: ["streamable.com"],                      color: "#0f90fa", note: "Videos" },
  { id: "mixcloud",      name: "Mixcloud",     hosts: ["mixcloud.com"],                        color: "#5000ff", note: "Audio · Beta" },
  { id: "ted",           name: "TED",          hosts: ["ted.com"],                             color: "#e62b1e", note: "Talks · Beta" },
  { id: "mastodon",      name: "Mastodon",     hosts: ["mastodon.social"],                     color: "#6364ff", note: "Video · Images · Beta" },
  { id: "capcut",        name: "CapCut",       hosts: ["capcut.com", "capcutshare.com"],       color: "#111111", note: "Templates · Beta" },
  { id: "lemon8",        name: "Lemon8",       hosts: ["lemon8-app.com"],                      color: "#f5c518", note: "Video · Photos · Beta" },
  { id: "peertube",      name: "PeerTube",     hosts: ["peertube.tv"],                         color: "#f1680d", note: "Videos · Beta" },
];

const $ = (id) => document.getElementById(id);
const form = $("dl-form"), input = $("url-input"), fetchBtn = $("fetch-btn");
const hint = $("platform-hint"), errorBox = $("error-box"), result = $("result");
let selectedFormat = "auto";

document.querySelectorAll(".pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    selectedFormat = pill.dataset.format;
  });
});

function extractUrl(raw) {
  const text = String(raw || "").trim();
  const m = text.match(/https?:\/\/[^\s<>"']+/i) || text.match(/(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>"']*)?/i);
  if (!m) return text;
  let url = m[0].replace(/[),.;!?\]}]+$/, "");
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  return url;
}
const escapeHtml = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function detectPlatform(raw) {
  try {
    const u = new URL(extractUrl(raw));
    if (/\.(mp4|webm|mov|m4v|mp3|m4a|jpg|jpeg|png|webp|gif)(\?|$)/i.test(u.pathname))
      return { name: "Direct file", note: "your own media file" };
    return PLATFORMS.find((p) => p.hosts.some((h) => u.hostname === h || u.hostname.endsWith("." + h))) || null;
  } catch { return null; }
}

function syncInputUi() {
  $("clear-btn").hidden = !input.value;
  const p = input.value.trim() ? detectPlatform(input.value) : null;
  hint.hidden = !p;
  if (p) hint.innerHTML = `Detected: <b>${p.name}</b> — ${p.note}. Tap Download.`;
}
input.addEventListener("input", syncInputUi);

$("clear-btn").addEventListener("click", () => {
  input.value = "";
  errorBox.hidden = true;
  result.hidden = true;
  syncInputUi();
  input.focus();
});

$("paste-btn").addEventListener("click", async () => {
  try {
    input.value = extractUrl(await navigator.clipboard.readText());
    syncInputUi();
    if (detectPlatform(input.value)) form.requestSubmit();
    else input.focus();
  } catch {
    input.focus();
    showError("Clipboard is blocked by the browser — long-press the box and tap Paste instead.");
  }
});

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.hidden = false;
  result.hidden = true;
}

let activeRequest = null;
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const url = extractUrl(input.value);
  if (!url) return showError("Paste a link first.");
  input.value = url;
  syncInputUi();
  activeRequest?.abort();
  const ctrl = new AbortController();
  activeRequest = ctrl;
  const timer = setTimeout(() => ctrl.abort(), 30000);
  errorBox.hidden = true;
  result.hidden = true;
  $("skeleton").hidden = false;
  fetchBtn.disabled = true;
  fetchBtn.querySelector("span").textContent = "Fetching…";
  try {
    const res = await fetch("/api/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, format: selectedFormat }),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.message || "Could not fetch that link. Check that the post is public and try again.");
    renderResult(data);
  } catch (err) {
    if (err.name === "AbortError" && activeRequest !== ctrl) return; // superseded by a newer tap
    showError(err.name === "AbortError" ? "That took too long. Check your connection and tap Download again." : err.message);
  } finally {
    clearTimeout(timer);
    if (activeRequest === ctrl) {
      activeRequest = null;
      $("skeleton").hidden = true;
      fetchBtn.disabled = false;
      fetchBtn.querySelector("span").textContent = "Download";
    }
  }
});

const TYPE_ICONS = {
  video: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3 3 4-4 4 4"/></svg>',
  audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>',
};

function renderResult(data) {
  const plat = PLATFORMS.find((p) => p.id === data.platform_id);
  $("result-platform").innerHTML =
    (plat ? `<img src="/assets/icons/${plat.id}.svg" alt="">` : "") + (data.platform || "Media");
  $("result-title").textContent = data.title || "Your download is ready";
  $("result-author").textContent = data.author
    ? `by ${data.author}${data.author_username ? " (@" + data.author_username + ")" : ""}` : "";
  const thumb = $("result-thumb");
  if (data.thumbnail) { thumb.src = data.thumbnail; thumb.hidden = false; } else thumb.hidden = true;

  // Preview before save: play the best video/audio right here.
  const preview = $("result-preview");
  preview.innerHTML = "";
  const pv = data.downloads.find((d) => d.type === "video") || data.downloads.find((d) => d.type === "audio");
  if (pv && pv.type === "video") {
    const v = document.createElement("video");
    v.controls = true; v.playsInline = true; v.preload = "metadata";
    if (data.thumbnail) v.poster = data.thumbnail;
    v.src = pv.url;
    preview.appendChild(v);
    preview.hidden = false;
  } else if (pv && pv.type === "audio") {
    const a = document.createElement("audio");
    a.controls = true; a.preload = "metadata"; a.src = pv.url;
    preview.appendChild(a);
    preview.hidden = false;
  } else preview.hidden = true;

  // Image slideshow preview grid — tap any image to open/download it.
  const images = data.downloads.filter((d) => d.type === "image");
  const grid = $("result-images");
  grid.innerHTML = "";
  grid.hidden = images.length < 2;
  if (images.length >= 2) {
    images.forEach((d, i) => {
      const a = document.createElement("a");
      a.href = d.url; a.target = "_blank"; a.rel = "noopener";
      a.title = `Image ${i + 1} — tap to download`;
      a.innerHTML = `<img src="${escapeHtml(d.thumbnail || d.url)}" alt="Image ${i + 1}" loading="lazy" decoding="async"><span>${i + 1}</span>`;
      grid.appendChild(a);
    });
  }

  const box = $("result-downloads");
  box.innerHTML = "";
  data.downloads.forEach((d, i) => {
    const a = document.createElement("a");
    a.href = d.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.className = "dl-btn" + (i > 0 ? " secondary" : "");
    a.innerHTML = `${TYPE_ICONS[d.type] || TYPE_ICONS.video}<span>${escapeHtml(d.label)}</span>${d.quality ? `<small>${escapeHtml(d.quality)}</small>` : ""}`;
    box.appendChild(a);
  });
  const speed = $("result-speed");
  if (typeof data.response_time_ms === "number") {
    const secs = (data.response_time_ms / 1000).toFixed(data.response_time_ms < 1000 ? 2 : 1);
    speed.textContent = data.cached ? `Ready instantly from cache · ${secs}s` : `Ready in ${secs}s`;
    speed.hidden = false;
  } else speed.hidden = true;
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}


/* Supported platforms grid with real brand icons */
const mediaOf = (p) => {
  const n = p.note.toLowerCase();
  const tags = [];
  if (/video|reel|clip|short|spotlight|stories|recording|talk|template|vod|live|watch/.test(n)) tags.push("video");
  if (/image|photo|carousel|gif|pin/.test(n)) tags.push("images");
  if (/audio|mp3|music|track/.test(n)) tags.push("audio");
  return tags.length ? tags : ["video"];
};
$("platform-grid").innerHTML = PLATFORMS.map((p, i) => `
  <div class="platform-card" data-media="${mediaOf(p).join(" ")}" style="animation-delay:${Math.min(i * 18, 360)}ms">
    <div class="platform-icon" style="background:${p.color}"><img src="/assets/icons/${p.id}.svg" alt="${p.name} icon" loading="lazy" decoding="async" width="25" height="25"></div>
    <h3>${p.name}</h3><p>${p.note}</p>
  </div>`).join("");

/* Popular platform chips under the paste box — tap to focus the input */
const POPULAR = ["tiktok", "instagram", "facebook", "youtube", "x", "pinterest", "reddit", "douyin", "threads", "soundcloud"];
$("chip-row").innerHTML = POPULAR.map((id) => {
  const p = PLATFORMS.find((x) => x.id === id);
  return `<button type="button" class="chip" data-platform="${p.id}"><span class="chip-icon" style="background:${p.color}"><img src="/assets/icons/${p.id}.svg" alt=""></span>${p.name}</button>`;
}).join("");
$("chip-row").addEventListener("click", (e) => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  const p = PLATFORMS.find((x) => x.id === chip.dataset.platform);
  input.placeholder = `Paste your ${p.name} link here…`;
  hint.hidden = false;
  hint.innerHTML = `<b>${p.name}</b> — ${p.note}. Paste the link and tap Download.`;
  input.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* Light / dark theme (iOS style) */
$("theme-btn")?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("clipdrop-theme", next);
});

/* Platform search + media filter */
let activeFilter = "all";
function applyPlatformFilter() {
  const q = $("platform-search").value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll(".platform-card").forEach((card) => {
    const show = card.textContent.toLowerCase().includes(q)
      && (activeFilter === "all" || card.dataset.media.split(" ").includes(activeFilter));
    card.style.display = show ? "" : "none";
    if (show) visible++;
  });
  $("platform-empty").hidden = visible > 0;
}
$("platform-search")?.addEventListener("input", applyPlatformFilter);
document.querySelectorAll(".fpill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".fpill").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyPlatformFilter();
  });
});

/* 1,204-site index — loaded lazily on first focus so the page stays fast */
let siteIndex = null;
async function loadSiteIndex() {
  if (siteIndex) return siteIndex;
  try {
    const res = await fetch("/assets/sites.json");
    const data = await res.json();
    siteIndex = data.sites || [];
  } catch { siteIndex = []; }
  return siteIndex;
}
$("site-search")?.addEventListener("focus", loadSiteIndex, { once: true });
$("site-search")?.addEventListener("input", async (e) => {
  const q = e.target.value.trim().toLowerCase();
  const box = $("site-results"), count = $("site-count");
  if (!q) { box.hidden = true; box.innerHTML = ""; count.textContent = "1,204 sites supported by the universal engine"; return; }
  const sites = await loadSiteIndex();
  const hits = sites.filter((name) => name.toLowerCase().includes(q));
  box.innerHTML = hits.slice(0, 80).map((name) => `<span>${escapeHtml(name)}</span>`).join("");
  box.hidden = hits.length === 0;
  count.textContent = hits.length
    ? `${hits.length} matching site${hits.length === 1 ? "" : "s"}${hits.length > 80 ? " (showing first 80)" : ""} — paste a public link from any of them above`
    : "No match in the list — paste the link anyway, the generic extractor may still read it";
});
