"""Search and download openly licensed audio from Openverse (api.openverse.org), commercial-use only.

Search:    python pipeline/tools/openverse.py search "calm tech background music" [--category music|sound_effect] [--n 10]
Download:  python pipeline/tools/openverse.py get <id> [--dest assets/audio/music]

- Always filters license_type=commercial (CC0, Public Domain, CC BY, CC BY-SA). NC and ND licences are never returned.
- Every download writes <file>.json (source, creator, licence, attribution) and appends to ATTRIBUTION.md in the folder,
  so credits for CC BY / CC BY-SA tracks are ready for the video description.
- No API key needed (anonymous access is rate-limited). For higher limits, register an app on Openverse and set
  OPENVERSE_TOKEN in your environment; it is read from there, never stored in files.
"""
import argparse, json, os, re, sys, urllib.parse, urllib.request
from pathlib import Path

API = "https://api.openverse.org/v1/audio/"
UA = {"User-Agent": "y2w-video-pipeline/1.0 (openverse audio helper)"}

def call(url):
    headers = dict(UA)
    if os.environ.get("OPENVERSE_TOKEN"):
        headers["Authorization"] = f"Bearer {os.environ['OPENVERSE_TOKEN']}"
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as r:
        return r.read()

def search(q, category, n):
    params = {"q": q, "license_type": "commercial", "page_size": n}
    if category:
        params["category"] = category
    data = json.loads(call(API + "?" + urllib.parse.urlencode(params)))
    print(f"{data.get('result_count', 0)} results (commercial-use licences only)\n")
    for r in data.get("results", []):
        dur = f"{(r.get('duration') or 0) / 1000:.0f}s" if r.get("duration") else "?"
        print(f"{r['id']}  {dur:>5}  {r.get('license', '').upper():6} {r.get('license_version', '')}  {r.get('title', '')[:60]}  —  {r.get('creator', '')}  [{r.get('source', '')}]")

def get(audio_id, dest):
    r = json.loads(call(API + audio_id + "/"))
    lic = (r.get("license") or "").lower()
    if lic.startswith("by-nc") or "nd" in lic.split("-"):
        sys.exit(f"refused: licence {lic} does not allow commercial use with changes")
    dest = Path(dest); dest.mkdir(parents=True, exist_ok=True)
    ext = (r.get("filetype") or Path(urllib.parse.urlparse(r["url"]).path).suffix.lstrip(".") or "mp3").lower()
    ext = {"mp32": "mp3", "mpeg": "mp3", "mp31": "mp3"}.get(ext, ext)
    name = re.sub(r"[^a-z0-9]+", "-", (r.get("title") or audio_id).lower()).strip("-")[:50] or audio_id
    out = dest / f"{name}.{ext}"
    out.write_bytes(call(r["url"]))
    meta = {k: r.get(k) for k in ("id", "title", "creator", "creator_url", "license", "license_version", "license_url",
                                  "attribution", "foreign_landing_url", "source", "provider", "url")}
    out.with_suffix(out.suffix + ".json").write_text(json.dumps(meta, indent=1, ensure_ascii=False), encoding="utf-8")
    needs_credit = lic not in ("cc0", "pdm")
    with open(dest / "ATTRIBUTION.md", "a", encoding="utf-8") as f:
        f.write(f"- {out.name}: {r.get('attribution') or r.get('title')} ({lic.upper()} {r.get('license_version') or ''}){'' if needs_credit else ' — no credit required'}\n")
    print(f"saved {out} ({lic.upper()}{' — credit required in description' if needs_credit else ' — no credit required'})")

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    s = sub.add_parser("search"); s.add_argument("q"); s.add_argument("--category"); s.add_argument("--n", type=int, default=10)
    g = sub.add_parser("get"); g.add_argument("id"); g.add_argument("--dest", default="assets/audio/music")
    a = ap.parse_args()
    search(a.q, a.category, a.n) if a.cmd == "search" else get(a.id, a.dest)
