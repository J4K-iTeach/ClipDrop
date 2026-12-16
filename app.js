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

function detectPlatform(raw) {
  try {
    const u = new URL(raw.trim());
    if (/\.(mp4|webm|mov|m4v|mp3|m4a|jpg|jpeg|png|webp|gif)(\?|$)/i.test(u.pathname))
      return { name: "Direct file", note: "your own media file" };
    return PLATFORMS.find((p) => p.hosts.some((h) => u.hostname === h || u.hostname.endsWith("." + h))) || null;
  } catch { return null; }
}

input.addEventListener("input", () => {
  const p = detectPlatform(input.value);
  hint.hidden = !p;
  if (p) hint.innerHTML = `Detected: <b>${p.name}</b> — ${p.note}. Tap Download.`;
});

$("paste-btn").addEventListener("click", async () => {
  try {
    input.value = await navigator.clipboard.readText();
    input.dispatchEvent(new Event("input"));
    input.focus();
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

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const url = input.value.trim();
  if (!url) return showError("Paste a link first.");
  errorBox.hidden = true;
  result.hidden = true;
  fetchBtn.disabled = true;
  fetchBtn.querySelector("span").textContent = "Fetching…";
  try {
    const res = await fetch("/api/download", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, format: selectedFormat }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.ok) throw new Error(data.message || "Could not fetch that link. Check that the post is public and try again.");
    renderResult(data);
    saveHistory(url, data.title);
  } catch (err) {
    showError(err.message);
  } finally {
    fetchBtn.disabled = false;
    fetchBtn.querySelector("span").textContent = "Download";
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
      a.innerHTML = `<img src="${d.thumbnail || d.url}" alt="Image ${i + 1}" loading="lazy"><span>${i + 1}</span>`;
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
    a.innerHTML = `${TYPE_ICONS[d.type] || TYPE_ICONS.video}<span>${d.label}</span>${d.quality ? `<small>${d.quality}</small>` : ""}`;
    box.appendChild(a);
  });
  result.hidden = false;
  result.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* Recent links (this browser only) */
const KEY = "clipdrop-history";
function saveHistory(url, title) {
  const items = JSON.parse(localStorage.getItem(KEY) || "[]").filter((i) => i.url !== url);
  items.unshift({ url, title: title || url });
  localStorage.setItem(KEY, JSON.stringify(items.slice(0, 6)));
  renderHistory();
}
function renderHistory() {
  const items = JSON.parse(localStorage.getItem(KEY) || "[]");
  $("history-wrap").hidden = items.length === 0;
  const list = $("history-list");
  list.innerHTML = "";
  items.forEach((i) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.textContent = i.title;
    b.title = i.url;
    b.onclick = () => { input.value = i.url; input.dispatchEvent(new Event("input")); form.requestSubmit(); };
    li.appendChild(b);
    list.appendChild(li);
  });
}
renderHistory();

/* Supported platforms grid with real brand icons */
$("platform-grid").innerHTML = PLATFORMS.map((p) => `
  <div class="platform-card">
    <div class="platform-icon" style="background:${p.color}"><img src="/assets/icons/${p.id}.svg" alt="${p.name} icon"></div>
    <h3>${p.name}</h3><p>${p.note}</p>
  </div>`).join("");
