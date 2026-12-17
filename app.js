const PLATFORMS = [
  { id: "tiktok",        name: "TikTok",       hosts: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"],                          color: "#000000", note: "Videos | Images | MP3" },
  { id: "instagram",     name: "Instagram",    hosts: ["instagram.com"],                       color: "linear-gradient(135deg,#833ab4,#fd1d1d,#fcb045)", note: "Reels | Photos | Carousels | MP3" },
  { id: "facebook",      name: "Facebook",     hosts: ["facebook.com", "fb.watch"],            color: "#1877f2", note: "Reels | Videos | Photos | MP3" },
  { id: "youtube",       name: "YouTube",      hosts: ["youtube.com", "youtu.be"],             color: "#ff0000", note: "Shorts | Videos | MP3 | Thumbs" },
  { id: "x",             name: "X / Twitter",  hosts: ["x.com", "twitter.com", "mobile.twitter.com"],                color: "#000000", note: "Videos | Images | GIF | MP3" },
  { id: "pinterest",     name: "Pinterest",    hosts: ["pinterest.com", "pinterest.ph", "pin.it"], color: "#e60023", note: "Video pins | Images | GIF" },
  { id: "reddit",        name: "Reddit",       hosts: ["reddit.com", "redd.it"],               color: "#ff4500", note: "Videos | Images | GIF | MP3" },
  { id: "snapchat",      name: "Snapchat",     hosts: ["snapchat.com"],                        color: "#c9a800", note: "Spotlight | Stories | Photos" },
  { id: "threads",       name: "Threads",      hosts: ["threads.net", "threads.com"],          color: "#000000", note: "Videos | Images | Carousels" },
  { id: "linkedin",      name: "LinkedIn",     hosts: ["linkedin.com", "lnkd.in"],                        color: "#0a66c2", note: "Videos | Images | MP3" },
  { id: "twitch",        name: "Twitch Clips", hosts: ["twitch.tv"],                           color: "#9146ff", note: "Clips | VOD | MP3" },
  { id: "vimeo",         name: "Vimeo",        hosts: ["vimeo.com", "player.vimeo.com"],                           color: "#1ab7ea", note: "Videos | MP3" },
  { id: "dailymotion",   name: "Dailymotion",  hosts: ["dailymotion.com", "dai.ly"],           color: "#0a0a0a", note: "Videos | MP3" },
  { id: "soundcloud",    name: "SoundCloud",   hosts: ["soundcloud.com", "on.soundcloud.com"],                      color: "#ff5500", note: "Audio MP3" },
  { id: "tumblr",        name: "Tumblr",       hosts: ["tumblr.com"],                          color: "#001935", note: "Videos | Images | Audio" },
  { id: "bluesky",       name: "Bluesky",      hosts: ["bsky.app"],                            color: "#0285ff", note: "Videos | Images | GIF" },
  { id: "bilibili",      name: "Bilibili",     hosts: ["bilibili.com", "b23.tv"],              color: "#00a1d6", note: "Video | MP3" },
  { id: "vk",            name: "VK",           hosts: ["vk.com", "vkvideo.ru"],                color: "#0077ff", note: "Videos | Clips | Photos" },
  { id: "loom",          name: "Loom",         hosts: ["loom.com"],                            color: "#625df5", note: "Recordings" },
  { id: "odnoklassniki", name: "OK.ru",        hosts: ["ok.ru"],                               color: "#ee8208", note: "Videos" },
  { id: "xiaohongshu",   name: "Xiaohongshu",  hosts: ["xiaohongshu.com", "xhslink.com"],      color: "#ff2442", note: "Videos | Images | Beta" },
  { id: "rumble",        name: "Rumble",       hosts: ["rumble.com"],                          color: "#85c742", note: "Videos | Beta" },
  { id: "kick",          name: "Kick",         hosts: ["kick.com"],                            color: "#53fc18", note: "Clips | VOD | Beta" },
  { id: "imgur",         name: "Imgur",        hosts: ["imgur.com"],                           color: "#1bb76e", note: "Images | GIF | Beta" },
  { id: "spotify",       name: "Spotify",      hosts: ["open.spotify.com", "spotify.link"],                    color: "#1db954", note: "Audio | Covers | Beta" },
  { id: "telegram",      name: "Telegram",     hosts: ["t.me", "telegram.me"],                 color: "#26a5e4", note: "Videos | Photos | Audio | Beta" },
  { id: "sinaweibo",     name: "Weibo",        hosts: ["weibo.com", "weibo.cn"],               color: "#e6162d", note: "Videos | Images | Beta" },
  { id: "niconico",      name: "Niconico",     hosts: ["nicovideo.jp", "nico.ms"],             color: "#231815", note: "Videos | Beta" },
  { id: "bandcamp",      name: "Bandcamp",     hosts: ["bandcamp.com"],                        color: "#1da0c3", note: "Audio | Beta" },
  { id: "giphy",         name: "Giphy",        hosts: ["giphy.com"],                           color: "#00ff99", note: "GIF | Beta" },
  { id: "odysee",        name: "Odysee",       hosts: ["odysee.com"],                          color: "#ef1970", note: "Videos | Beta" },
  { id: "kuaishou",      name: "Kwai",         hosts: ["kuaishou.com", "kwai.com"],            color: "#ff4906", note: "Videos | Beta" },
  { id: "douyin",        name: "Douyin",       hosts: ["douyin.com", "iesdouyin.com"],         color: "#161823", note: "Videos | Images | MP3 | Beta" },
  { id: "streamable",    name: "Streamable",   hosts: ["streamable.com"],                      color: "#0f90fa", note: "Videos" },
  { id: "mixcloud",      name: "Mixcloud",     hosts: ["mixcloud.com"],                        color: "#5000ff", note: "Audio | Beta" },
  { id: "ted",           name: "TED",          hosts: ["ted.com"],                             color: "#e62b1e", note: "Talks | Beta" },
  { id: "mastodon",      name: "Mastodon",     hosts: ["mastodon.social"],                     color: "#6364ff", note: "Videos | Images | Beta" },
  { id: "capcut",        name: "CapCut",       hosts: ["capcut.com", "capcutshare.com"],       color: "#111111", note: "Templates | Beta" },
  { id: "lemon8",        name: "Lemon8",       hosts: ["lemon8-app.com"],                      color: "#f5c518", note: "Videos | Photos | Beta" },
  { id: "peertube",      name: "PeerTube",     hosts: ["peertube.tv"],                         color: "#f1680d", note: "Videos | Beta" },
  { id: "whatsapp", name: "WhatsApp", hosts: ["whatsapp.com"], color: "#25d366", note: "Status | Videos | Photos | Beta" },
  { id: "discord", name: "Discord", hosts: ["discord.com"], color: "#5865f2", note: "Videos | Images | GIF | Beta" },
  { id: "signal", name: "Signal", hosts: ["signal.org"], color: "#3a76f0", note: "Public links | Beta" },
  { id: "9gag", name: "9GAG", hosts: ["9gag.com"], color: "#111111", note: "Video | GIF | Images" },
  { id: "vsco", name: "VSCO", hosts: ["vsco.co"], color: "#111111", note: "Photos | Video | Beta" },
  { id: "flickr", name: "Flickr", hosts: ["flickr.com"], color: "#0063dc", note: "Photos | Video | Beta" },
  { id: "behance", name: "Behance", hosts: ["behance.net"], color: "#1769ff", note: "Images | Video | Beta" },
  { id: "medium", name: "Medium", hosts: ["medium.com"], color: "#111111", note: "Images | Audio | Beta" },
  { id: "quora", name: "Quora", hosts: ["quora.com"], color: "#b92b27", note: "Images | Video | Beta" },
  { id: "likee", name: "Likee", hosts: ["likee.video"], color: "#ff2d55", note: "Video | MP3 | Beta" },
  { id: "sharechat", name: "ShareChat", hosts: ["sharechat.com"], color: "#f26522", note: "Videos | Images | Beta" },
  { id: "triller", name: "Triller", hosts: ["triller.co"], color: "#111111", note: "Video | MP3 | Beta" },
  { id: "applemusic", name: "Apple Music", hosts: ["music.apple.com"], color: "#fa243c", note: "Previews | Beta" },
  { id: "deezer", name: "Deezer", hosts: ["deezer.com"], color: "#a238ff", note: "Audio | Beta" },
  { id: "tidal", name: "TIDAL", hosts: ["tidal.com"], color: "#111111", note: "Audio | Video | Beta" },
  { id: "audiomack", name: "Audiomack", hosts: ["audiomack.com"], color: "#ffa200", note: "Audio MP3 | Beta" },
  { id: "messenger", name: "Messenger", hosts: ["messenger.com", "m.me"], color: "linear-gradient(135deg,#00b2ff,#006aff,#a033ff)", note: "Videos | Photos | GIF | Beta" },
  { id: "viber", name: "Viber", hosts: ["viber.com"], color: "#7360f2", note: "Videos | Photos | Beta" },
  { id: "line", name: "LINE", hosts: ["line.me"], color: "#00c300", note: "Videos | Photos | Beta" },
  { id: "wechat", name: "WeChat", hosts: ["wechat.com", "weixin.qq.com"], color: "#07c160", note: "Videos | Photos | Beta" },
  { id: "kakaotalk", name: "KakaoTalk", hosts: ["kakao.com", "kakaocorp.com"], color: "#3c1e1e", note: "Videos | Photos | Beta" },
  { id: "dribbble", name: "Dribbble", hosts: ["dribbble.com"], color: "#ea4c89", note: "Images | GIF | Beta" },
  { id: "patreon", name: "Patreon", hosts: ["patreon.com"], color: "#ff424d", note: "Video | Audio | Images | Beta" },
  { id: "substack", name: "Substack", hosts: ["substack.com"], color: "#ff6719", note: "Images | Audio | Beta" },
  { id: "wattpad", name: "Wattpad", hosts: ["wattpad.com"], color: "#ff6122", note: "Images | Beta" },
  { id: "youtubemusic", name: "YouTube Music", hosts: ["music.youtube.com"], color: "#ff0000", note: "Audio MP3 | Beta" },
  { id: "lastfm", name: "Last.fm", hosts: ["last.fm"], color: "#d51007", note: "Audio | Images | Beta" },
  { id: "genius", name: "Genius", hosts: ["genius.com"], color: "#111111", note: "Images | Audio | Beta" },
  { id: "goodreads", name: "Goodreads", hosts: ["goodreads.com"], color: "#553b08", note: "Images | Beta" },
  { id: "letterboxd", name: "Letterboxd", hosts: ["letterboxd.com"], color: "#14181c", note: "Images | Beta" },
  { id: "deviantart", name: "DeviantArt", hosts: ["deviantart.com"], color: "#05cc47", note: "Images | Art | Beta" },
  { id: "pixiv", name: "Pixiv", hosts: ["pixiv.net"], color: "#0096fa", note: "Images | Art | Beta" },
  { id: "artstation", name: "ArtStation", hosts: ["artstation.com"], color: "#13aff0", note: "Images | Videos | Beta" },
  { id: "500px", name: "500px", hosts: ["500px.com"], color: "#222222", note: "Images | Photos | Beta" },
  { id: "unsplash", name: "Unsplash", hosts: ["unsplash.com"], color: "#111111", note: "Images | Photos" },
  { id: "pexels", name: "Pexels", hosts: ["pexels.com"], color: "#05a081", note: "Images | Videos" },
  { id: "pixabay", name: "Pixabay", hosts: ["pixabay.com"], color: "#2ec66d", note: "Images | Videos" },
  { id: "smugmug", name: "SmugMug", hosts: ["smugmug.com"], color: "#6db33f", note: "Images | Photos | Beta" },
  { id: "slideshare", name: "SlideShare", hosts: ["slideshare.net"], color: "#0077b5", note: "Images | Slides | Beta" },
  { id: "issuu", name: "Issuu", hosts: ["issuu.com"], color: "#f26f61", note: "Images | Magazines | Beta" },
  { id: "researchgate", name: "ResearchGate", hosts: ["researchgate.net"], color: "#00a99d", note: "Images | Papers | Beta" },
  { id: "academia", name: "Academia.edu", hosts: ["academia.edu"], color: "#41454a", note: "Images | Papers | Beta" },
  { id: "applepodcasts", name: "Apple Podcasts", hosts: ["podcasts.apple.com"], color: "#9933ff", note: "Audio | Podcasts | Beta" },
  { id: "castbox", name: "Castbox", hosts: ["castbox.fm"], color: "#f55b23", note: "Audio | Podcasts | Beta" },
  { id: "overcast", name: "Overcast", hosts: ["overcast.fm"], color: "#fc7e0f", note: "Audio | Podcasts | Beta" },
  { id: "pocketcasts", name: "Pocket Casts", hosts: ["pocketcasts.com", "pca.st"], color: "#f43e37", note: "Audio | Podcasts | Beta" },
  { id: "iheartradio", name: "iHeartRadio", hosts: ["iheart.com"], color: "#c6002b", note: "Audio | Radio | Beta" },
  { id: "shazam", name: "Shazam", hosts: ["shazam.com"], color: "#0088ff", note: "Audio | Music | Beta" },
  { id: "napster", name: "Napster", hosts: ["napster.com"], color: "#2251cc", note: "Audio | Music | Beta" },
  { id: "nebula", name: "Nebula", hosts: ["nebula.tv"], color: "#1f6f9f", note: "Videos | Beta" },
  { id: "floatplane", name: "Floatplane", hosts: ["floatplane.com"], color: "#00aeef", note: "Videos | Beta" },
  { id: "wistia", name: "Wistia", hosts: ["wistia.com", "wi.st"], color: "#54bbff", note: "Videos | Beta" },
  { id: "bereal", name: "BeReal", hosts: ["bereal.com", "bere.al"], color: "#111111", note: "Photos | Images | Beta" },
  { id: "minds", name: "Minds", hosts: ["minds.com"], color: "#111111", note: "Videos | Photos | Beta" },
  { id: "mewe", name: "MeWe", hosts: ["mewe.com"], color: "#173a6b", note: "Videos | Photos | Beta" },
  { id: "kik", name: "Kik", hosts: ["kik.com"], color: "#82bc23", note: "Photos | Videos | Beta" },
  { id: "zalo", name: "Zalo", hosts: ["zalo.me"], color: "#0068ff", note: "Photos | Videos | Beta" },
  { id: "gumroad", name: "Gumroad", hosts: ["gumroad.com"], color: "#111111", note: "Videos | Audio | Beta" },
  { id: "naver", name: "Naver TV", hosts: ["naver.com"], color: "#03c75a", note: "Videos | Clips | Beta" },
  { id: "imdb", name: "IMDb", hosts: ["imdb.com"], color: "#111111", note: "Videos | Trailers | Beta" },
];

const $ = (id) => document.getElementById(id);
const form = $("dl-form"), input = $("url-input"), fetchBtn = $("fetch-btn");
const hint = $("platform-hint"), errorBox = $("error-box"), result = $("result");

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
    let best = null, bestLen = -1;
    for (const p of PLATFORMS) for (const h of p.hosts)
      if ((u.hostname === h || u.hostname.endsWith("." + h)) && h.length > bestLen) { best = p; bestLen = h.length; }
    return best;
  } catch { return null; }
}


// Accurate link classification: platform + what the link actually points to.
// A profile/search/homepage link must never be reported as a detected post.
const POST_PATHS = {
  instagram: /^\/(p|reel|reels|tv)\/[A-Za-z0-9_-]+/,
  tiktok: /^(\/@[^/]+\/(video|photo)\/\d+|\/(t|v)\/[A-Za-z0-9]+)/,
  youtube: /^(\/watch|\/shorts\/[A-Za-z0-9_-]+|\/live\/[A-Za-z0-9_-]+|\/embed\/[A-Za-z0-9_-]+)/,
  youtubemusic: /^\/watch/,
  x: /^\/[^/]+\/status\/\d+/,
  facebook: /\/(watch|reel|reels|videos|share|posts|photo|permalink|story\.php)/,
  threads: /^\/@[^/]+\/post\/[A-Za-z0-9_-]+/,
  reddit: /^\/r\/[^/]+\/comments\//,
  pinterest: /^\/pin\//,
};
function classifyLink(u, platform) {
  if (!platform) return "unknown";
  const path = u.pathname || "/";
  if (["vm.tiktok.com","vt.tiktok.com","fb.watch","youtu.be","pin.it","redd.it","instagr.am","lnkd.in","spotify.link","on.soundcloud.com","dai.ly"].includes(u.hostname.replace(/^www\./,"")))
    return "post";
  const rule = POST_PATHS[platform.id];
  if (!rule) return path.length > 1 ? "post" : "page";
  if (rule.test(path)) return "post";
  if (path === "/" || /^\/(explore|search|home|feed|discover|trending|results)/.test(path)) return "page";
  return "profile";
}

function syncInputUi() {
  $("clear-btn").hidden = !input.value;
  const p = input.value.trim() ? detectPlatform(input.value) : null;
  hint.hidden = !p;
  if (p) {
    let kind = "post";
    try { kind = classifyLink(new URL(extractUrl(input.value)), p); } catch {}
    hint.innerHTML = kind === "post"
      ? `Detected: <b>${p.name}</b> post — ${p.note}. Tap Download.`
      : kind === "profile"
        ? `That is a <b>${p.name}</b> profile link, not a post. Open the post, copy its link, then paste it here.`
        : `That is the <b>${p.name}</b> homepage/search, not a post. Open the post, copy its link, then paste it here.`;
  }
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
      body: JSON.stringify({ url, format: "auto" }),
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

  // One viewer for everything: photos, videos, or mixed. No format tabs —
  // paste once and every file shows: this item, all items, and the MP3.
  const media = data.downloads.filter((d) => d.type === "image" || d.type === "video")
    .sort((a, b) => (a.type === "video" ? 0 : 1) - (b.type === "video" ? 0 : 1));
  const audio = data.downloads.find((d) => d.type === "audio")
    || data.downloads.find((d) => d.type === "video");
  const viewer = $("result-viewer");
  const box = $("result-downloads");
  viewer.innerHTML = ""; box.innerHTML = "";
  let idx = 0;
  const stage = document.createElement("div"); stage.className = "viewer-stage";
  const counter = document.createElement("span"); counter.className = "viewer-counter";
  const prev = document.createElement("button"); prev.className = "viewer-nav prev"; prev.textContent = "\u2039"; prev.setAttribute("aria-label", "Previous");
  const next = document.createElement("button"); next.className = "viewer-nav next"; next.textContent = "\u203a"; next.setAttribute("aria-label", "Next");
  const strip = document.createElement("div"); strip.className = "viewer-strip";
  const audioBar = document.createElement("div"); audioBar.className = "viewer-audio";
  viewer.append(stage, counter, prev, next, audioBar, strip);
  // Image post with a song: playable right in the viewer, like a reel.
  if (audio && media.some((d) => d.type === "image") && !media.some((d) => d.type === "video")) {
    const a = document.createElement("audio");
    a.controls = true; a.preload = "metadata"; a.src = audio.url;
    const label = document.createElement("span"); label.textContent = "Song";
    audioBar.append(label, a);
  } else audioBar.hidden = true;
  viewer.hidden = !media.length;

  const dlBtn = (label, href, primary) => {
    const a = document.createElement("a");
    a.href = href; a.target = "_blank"; a.rel = "noopener";
    a.className = "dl-btn" + (primary ? "" : " secondary");
    a.innerHTML = `<span>${escapeHtml(label)}</span>`;
    return a;
  };
  function renderButtons() {
    box.innerHTML = "";
    const cur = media[idx];
    if (cur) {
      const mux = cur.type === "video" && audio && audio.url !== cur.url;
      box.appendChild(dlBtn(
        mux ? "Download MP4 (with sound)"
          : media.length > 1 ? `Download this ${cur.type === "video" ? "video" : "photo"}` : (cur.label || "Download"),
        mux ? `/api/mux?v=${encodeURIComponent(cur.url)}&a=${encodeURIComponent(audio.url)}` : cur.url, true));
    }
    if (media.length > 1) {
      const all = document.createElement("button");
      all.type = "button"; all.className = "dl-btn secondary";
      all.innerHTML = `<span>Download all (${media.length})</span>`;
      all.addEventListener("click", () => {
        media.forEach((d, i) => setTimeout(() => {
          const a = document.createElement("a");
          a.href = d.url; a.target = "_blank"; a.rel = "noopener";
          document.body.appendChild(a); a.click(); a.remove();
        }, i * 700));
      });
      box.appendChild(all);
    }
    if (audio) box.appendChild(dlBtn("Download MP3 song", audio.url, false));
    // Extra quality/format options the engine returned, beyond the viewer set
    data.downloads.filter((d) => !media.includes(d) && d !== audio)
      .forEach((d) => box.appendChild(dlBtn(d.label || "Download", d.url, false)));
  }
  function show(i) {
    if (!media.length) return;
    idx = (i + media.length) % media.length;
    const cur = media[idx];
    stage.innerHTML = "";
    if (cur.type === "video") {
      const v = document.createElement("video");
      v.controls = true; v.playsInline = true; v.preload = "metadata";
      if (data.thumbnail) v.poster = data.thumbnail;
      v.src = cur.url; stage.appendChild(v);
      // Some reels arrive as silent video + separate song track: play both
      // together so the preview always has sound.
      const syncAudio = audio && audio.url !== cur.url ? new Audio(audio.url) : null;
      if (syncAudio) {
        syncAudio.preload = "auto"; syncAudio.load();
        let driftTimer = null;
        const align = () => {
          if (Math.abs(syncAudio.currentTime - v.currentTime) > 0.18)
            syncAudio.currentTime = v.currentTime;
        };
        v.addEventListener("play", () => {
          syncAudio.currentTime = v.currentTime;
          syncAudio.play().catch(() => {});
          driftTimer = setInterval(align, 400);
        });
        v.addEventListener("pause", () => { syncAudio.pause(); clearInterval(driftTimer); });
        v.addEventListener("seeked", align);
        v.addEventListener("ended", () => { syncAudio.pause(); clearInterval(driftTimer); });
      }
    } else {
      const img = document.createElement("img");
      img.src = cur.url; img.alt = `Photo ${idx + 1}`; img.decoding = "async";
      stage.appendChild(img);
    }
    counter.textContent = media.length > 1 ? `${idx + 1} / ${media.length}` : "";
    counter.hidden = media.length < 2;
    prev.hidden = next.hidden = media.length < 2;
    strip.querySelectorAll("button").forEach((b, j) => b.classList.toggle("active", j === idx));
    renderButtons();
  }
  prev.addEventListener("click", () => show(idx - 1));
  next.addEventListener("click", () => show(idx + 1));
  if (media.length > 1) {
    media.forEach((d, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", `Open item ${i + 1}`);
      b.innerHTML = d.type === "video"
        ? `<span class="strip-video">${TYPE_ICONS.video}</span>`
        : `<img src="${escapeHtml(d.thumbnail || d.url)}" alt="" loading="lazy" decoding="async">`;
      b.addEventListener("click", () => show(i));
      strip.appendChild(b);
    });
  } else strip.hidden = true;
  show(0);

  // Caption with Copy button
  const captionText = (data.caption || "").trim()
    || ((data.title && !/^(Instagram post|Media download|Your download)/.test(data.title)) ? data.title.trim() : "");
  $("result-caption").hidden = !captionText;
  if (captionText) {
    $("caption-text").textContent = captionText;
    const copyBtn = $("copy-caption");
    copyBtn.textContent = "Copy caption";
    copyBtn.onclick = async () => {
      try { await navigator.clipboard.writeText(captionText); copyBtn.textContent = "Copied"; }
      catch { copyBtn.textContent = "Long-press to copy"; }
      setTimeout(() => { copyBtn.textContent = "Copy caption"; }, 1800);
    };
  }
  const speed = $("result-speed");
  if (typeof data.response_time_ms === "number") {
    const secs = (data.response_time_ms / 1000).toFixed(data.response_time_ms < 1000 ? 2 : 1);
    speed.textContent = data.cached ? `Ready instantly from cache | ${secs}s` : `Ready in ${secs}s`;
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
  <div class="platform-card" data-index="${i}" data-media="${mediaOf(p).join(" ")}">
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


/* Platform search + media filter */
let activeFilter = "all";
let gridExpanded = false;
function applyPlatformFilter() {
  const q = $("platform-search").value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll(".platform-card").forEach((card) => {
    const searching = q.length > 0 || activeFilter !== "all";
    const show = card.textContent.toLowerCase().includes(q)
      && (activeFilter === "all" || card.dataset.media.split(" ").includes(activeFilter))
      && (gridExpanded || searching || Number(card.dataset.index) < 12);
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


$("show-all-btn")?.addEventListener("click", () => {
  gridExpanded = !gridExpanded;
  const btn = $("show-all-btn");
  btn.textContent = gridExpanded ? "Show less" : `Show all ${PLATFORMS.length} platforms`;
  btn.setAttribute("aria-expanded", String(gridExpanded));
  applyPlatformFilter();
  if (!gridExpanded) $("platform-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
applyPlatformFilter();

/* Light / dark toggle: sun icon in dark mode, moon icon in light mode.
   Default follows the device system theme. */
$("theme-btn")?.addEventListener("click", () => {
  const current = document.documentElement.dataset.theme ||
    (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  const next = current === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("clipdrop-theme", next); } catch (e) {}
});

// Wake a sleeping free-tier media engine early so the first download is fast.
try { fetch("/api/v1/health?warm=1").catch(() => {}); } catch {}
