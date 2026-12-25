"""Summarise a real headless Claude Code build log for the on-screen replay.

python pipeline/tools/build_summary.py <build-log.jsonl> <built index.html> <out build.json>
Everything shown in the video comes from the real log and the real file.
"""
import json, sys
from pathlib import Path

log, html, out = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
tools, result, model = [], {}, None
for line in log.read_text(encoding="utf-8", errors="ignore").splitlines():
    try:
        ev = json.loads(line)
    except ValueError:
        continue
    if ev.get("type") == "system" and ev.get("model"):
        model = ev["model"]
    if ev.get("type") == "assistant":
        for block in ev.get("message", {}).get("content", []):
            if block.get("type") == "tool_use":
                inp = block.get("input", {})
                name = Path(inp.get("file_path", "")).name if inp.get("file_path") else ""
                tools.append({"tool": block.get("name"), "file": name,
                              "lines": len(inp.get("content", "").splitlines()) if "content" in inp else None})
    if ev.get("type") == "result":
        result = {"duration_s": round(ev.get("duration_ms", 0) / 1000), "turns": ev.get("num_turns"),
                  "ok": not ev.get("is_error"), "text": (ev.get("result") or "")[:400]}

code = html.read_text(encoding="utf-8").splitlines()
summary = {"model": model, "tools": tools, "result": result, "file_lines": len(code), "file_kb": round(html.stat().st_size / 1024, 1),
           "code": code[:400]}
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps({k: v for k, v in summary.items() if k != "code"}, indent=1))
