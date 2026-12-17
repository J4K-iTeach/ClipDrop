# ClipDrop mux: combine silent video + separate audio track into one MP4
# (with sound) so "Download MP4" always includes the MP3/song.
# GET /api/mux?v=<video url>&a=<audio url>
import os, subprocess, tempfile, urllib.request
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

def _ok_url(u):
    p = urlparse(u or "")
    return p.scheme == "https" and bool(p.hostname) and "." in p.hostname

def _fetch(url, path):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=25) as r, open(path, "wb") as f:
        while True:
            chunk = r.read(1 << 20)
            if not chunk: break
            f.write(chunk)
            if f.tell() > 80 * 1024 * 1024: raise ValueError("file too large")

class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        q = parse_qs(urlparse(self.path).query)
        v, a = (q.get("v") or [""])[0], (q.get("a") or [""])[0]
        if not (_ok_url(v) and _ok_url(a)):
            return self._err(400, "Missing or invalid v/a parameters.")
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except Exception:
            return self._err(503, "Muxer not available.")
        try:
            with tempfile.TemporaryDirectory() as td:
                vp, ap, out = f"{td}/v.mp4", f"{td}/a.m4a", f"{td}/out.mp4"
                _fetch(v, vp); _fetch(a, ap)
                subprocess.run([ffmpeg, "-y", "-i", vp, "-i", ap,
                                "-c:v", "copy", "-c:a", "aac", "-shortest",
                                "-movflags", "+faststart", out],
                               check=True, capture_output=True, timeout=50)
                data = open(out, "rb").read()
            self.send_response(200)
            self.send_header("Content-Type", "video/mp4")
            self.send_header("Content-Disposition", 'attachment; filename="clipdrop-video.mp4"')
            self.send_header("Content-Length", str(len(data)))
            self.end_headers(); self.wfile.write(data)
        except Exception as e:
            self._err(502, f"Could not combine video and sound: {e}")
    def _err(self, code, msg):
        body = msg.encode()
        self.send_response(code)
        self.send_header("Content-Type", "text/plain")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)
    def log_message(self, *args): pass
