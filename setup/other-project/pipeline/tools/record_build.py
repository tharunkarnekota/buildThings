"""Record a real Claude Code build automatically.

python pipeline/tools/record_build.py <work_dir> <out.mp4> "<instruction for claude>" [--file index.html] [--timeout 900]
Opens a new maximised console running Claude Code in <work_dir>, records the primary monitor,
waits until <file> exists, ends with </html> and stops changing for 25 s, then stops recording
and closes the console.
"""
import argparse, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent

ap = argparse.ArgumentParser()
ap.add_argument("work"); ap.add_argument("out"); ap.add_argument("instruction")
ap.add_argument("--file", default="index.html"); ap.add_argument("--timeout", type=int, default=900)
a = ap.parse_args()
work, target = Path(a.work).resolve(), Path(a.work).resolve() / a.file

rec = subprocess.Popen([sys.executable, str(HERE / "screenrec.py"), "start", a.out])
time.sleep(2)

si = subprocess.STARTUPINFO(); si.dwFlags |= subprocess.STARTF_USESHOWWINDOW; si.wShowWindow = 3  # maximised
cmd = f'cd /d "{work}" && claude --permission-mode acceptEdits "{a.instruction}"'
con = subprocess.Popen(["cmd", "/k", cmd], creationflags=subprocess.CREATE_NEW_CONSOLE, startupinfo=si)

t0, last, stable_since, ok = time.time(), None, None, False
while time.time() - t0 < a.timeout:
    if target.exists():
        sig = (target.stat().st_size, target.stat().st_mtime)
        if sig != last:
            last, stable_since = sig, time.time()
        elif time.time() - stable_since > 25 and target.read_text(encoding="utf-8", errors="ignore").rstrip().endswith("</html>"):
            ok = True
            break
    time.sleep(2)

time.sleep(3)
subprocess.run([sys.executable, str(HERE / "screenrec.py"), "stop"])
rec.wait(timeout=60)
subprocess.run(["taskkill", "/T", "/F", "/PID", str(con.pid)], capture_output=True)
print(f"{'built' if ok else 'TIMEOUT'} in {time.time() - t0:.0f}s; file: {target if target.exists() else 'missing'}; video: {a.out}")
