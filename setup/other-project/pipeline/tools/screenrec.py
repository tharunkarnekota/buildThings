"""Automatic screen recorder (FFmpeg gdigrab) that Claude starts and stops.

Start (run in background):  python pipeline/tools/screenrec.py start <out.mp4> [--window "exact window title"] [--fps 30]
Stop (from anywhere):       python pipeline/tools/screenrec.py stop
Status:                     python pipeline/tools/screenrec.py status

Records the primary monitor by default (--full for all monitors, --window for one window). Stopping writes a flag file; the recorder then sends "q"
to FFmpeg so the MP4 is finalised cleanly (never killed mid-write). No audio is recorded.
"""
import argparse, json, os, subprocess, sys, time
from pathlib import Path

STATE = Path(__file__).resolve().parent / ".screenrec"
FLAG, INFO = STATE / "stop.flag", STATE / "info.json"

def primary_region():
    """Primary monitor as (x, y, w, h) in gdigrab desktop coordinates."""
    import ctypes
    u = ctypes.windll.user32
    try:
        u.SetProcessDPIAware()
    except Exception:
        pass
    w, h = u.GetSystemMetrics(0), u.GetSystemMetrics(1)
    vx, vy = u.GetSystemMetrics(76), u.GetSystemMetrics(77)
    return -vx, -vy, w, h

def start(out, window, fps, full=False):
    STATE.mkdir(exist_ok=True)
    FLAG.unlink(missing_ok=True)
    out = Path(out).resolve(); out.parent.mkdir(parents=True, exist_ok=True)
    src = f"title={window}" if window else "desktop"
    region = []
    if not window and not full:
        x, y, w, h = primary_region()
        region = ["-offset_x", str(x), "-offset_y", str(y), "-video_size", f"{w}x{h}"]
        src_label = f"primary monitor {w}x{h}"
    else:
        src_label = src
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "gdigrab", "-framerate", str(fps), "-draw_mouse", "1", *region, "-i", src,
           "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "22",
           "-pix_fmt", "yuv420p", str(out)]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    INFO.write_text(json.dumps({"pid": p.pid, "out": str(out), "started": time.time(), "source": src_label}))
    print(f"recording {src_label} -> {out}", flush=True)
    while p.poll() is None:
        if FLAG.exists():
            try:
                p.stdin.write(b"q"); p.stdin.flush()
            except OSError:
                pass
            p.wait(timeout=30)
            break
        time.sleep(0.3)
    FLAG.unlink(missing_ok=True); INFO.unlink(missing_ok=True)
    print(f"stopped, exit {p.returncode}: {out}", flush=True)
    return p.returncode

def stop():
    if not INFO.exists():
        print("not recording"); return 1
    FLAG.parent.mkdir(exist_ok=True); FLAG.write_text("stop")
    for _ in range(100):
        if not INFO.exists():
            print("stopped"); return 0
        time.sleep(0.3)
    print("stop requested; recorder still finishing"); return 0

def status():
    if INFO.exists():
        i = json.loads(INFO.read_text()); print(f"recording {i['source']} for {time.time() - i['started']:.0f}s -> {i['out']}")
    else:
        print("not recording")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["start", "stop", "status"])
    ap.add_argument("out", nargs="?")
    ap.add_argument("--window")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--full", action="store_true", help="record all monitors")
    a = ap.parse_args()
    if a.cmd == "start":
        if not a.out: sys.exit("start needs an output path")
        sys.exit(start(a.out, a.window, a.fps, a.full))
    sys.exit(stop() if a.cmd == "stop" else status() or 0)
