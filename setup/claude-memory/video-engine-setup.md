---
name: video-engine-setup
description: How to build, render and mix a Short in D:\YTvideos3D; shared engine files, commands, real render time, traps already hit
metadata:
  type: project
---

New videos live in `D:\YTvideos3D\videos\<name>\`. Start by copying the shape of `004-pot-fridge` (newest): `web/story.js` (shots), a props file, `web/main.js`, `web/index.html`, `audio/cues.py`. The old engine `D:\NextEmJarguthundi3D\3d-channel` is read only.

- Shared code in `engine/`: `film.js` (shots, captions, labels, cards), `man.js` (Arun poses), `parts.js` (arrows, water, rope, dust), `yard.js` (house and yard), `sfx/*.mp3` (sound library, reuse before paying for new sounds).
- Commands from `D:\YTvideos3D`: `tools/make_voice.py` (Maddy; one request is cut near 125 s of speech, so long scripts use its split option), `tools/voice_timing.py` (word times), `tools/look.sh <name> 1` (one still per shot) or a list of seconds, `node tools/render.mjs videos/<name> videos/<name>/render.mp4 30`, `tools/mix.py <dir> <final.mp4>` (-14 LUFS), `tools/cover.mjs` (cover picture), `tools/splice.sh` (swap only the end of a film, no full render).
- Python with numpy/PIL: `D:\NextEmJarguthundi3D\3d-channel\.venv\Scripts\python.exe`.
- Measured on 2026-12-25: a 2-minute film renders in 26 to 30 minutes, one at a time. Making stills at the same time slows it a lot.

**Why:** user skipped Blender on 2026-12-25; everything is made in code.
**How to apply:** check stills of every shot before the full render, and zoom on any Telugu text drawn on objects: the canvas cut the edges off a word twice (rice sack, newspaper). `happy`/`laugh` faces read best on Arun; `effort` looks angry.
- `render.mp4` (silent picture) was deleted from films 002 to 004 on 2026-12-25 at the user's request. `mix.py` needs it: to change the sound again, first get it back with `ffmpeg -i <final.mp4> -map 0:v -c copy render.mp4` (checked: same picture stream).
