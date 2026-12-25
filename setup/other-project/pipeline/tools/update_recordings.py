"""Register screen recordings for a video.

Drop clips named after their scene (s4.mp4, s5.mp4 ...) into pipeline/video/public/<video>/rec/,
then run:  python pipeline/tools/update_recordings.py v1
Writes pipeline/video/public/<video>/recordings.json, which the video uses instead of placeholders.
"""
import json, sys
from pathlib import Path

video = sys.argv[1] if len(sys.argv) > 1 else "v1"
base = Path(__file__).resolve().parents[1] / "video" / "public" / video
clips = {p.stem: f"{video}/rec/{p.name}" for p in sorted((base / "rec").glob("s*.mp4"))}
(base / "recordings.json").write_text(json.dumps(clips, indent=1) + "\n", encoding="utf-8")
print(f"{len(clips)} recordings registered: {', '.join(clips) or 'none'}")
