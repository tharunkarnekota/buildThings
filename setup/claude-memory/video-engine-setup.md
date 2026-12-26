---
name: video-engine-setup
description: How to build, render and mix a Short in D:\YTvideos3D; shared engine files, commands, real render time, traps already hit
metadata:
  type: project
---

New videos live in `D:\YTvideos3D\videos\<name>\`. Start by copying the shape of `004-pot-fridge` (or `008-saree-thread`, newest): `web/story.js` (shots), a props file, `web/main.js`, `web/index.html`, `audio/cues.py`. The old engine `D:\NextEmJarguthundi3D\3d-channel` is read only.

- Shared code in `engine/`: `film.js` (shots, captions, labels, cards), `man.js` (Arun poses), `parts.js` (arrows, water, rope, dust), `yard.js` (house and yard), `sfx/*.mp3` (sound library, reuse before paying for new sounds).
- Commands from `D:\YTvideos3D`: `tools/make_voice.py` (Maddy by default, `VOICE=george` for George; one request is cut near 125 s of speech, so long scripts use its split option), `tools/voice_timing.py` (word times), `tools/look.sh <name> 1` (one still per shot) or a list of seconds, `node tools/render.mjs videos/<name> videos/<name>/render.mp4 30`, `tools/mix.py <dir> <final.mp4>` (-14 LUFS), `tools/cover.mjs` (cover picture), `tools/splice.sh` (swap only the end of a film, no full render).
- Python with numpy/PIL: `D:\NextEmJarguthundi3D\3d-channel\.venv\Scripts\python.exe`.
- Measured on 2026-12-25: a 2-minute film renders in 26 to 30 minutes, one at a time. Making stills at the same time slows it a lot.

**Why:** user skipped Blender on 2026-12-25; everything is made in code.
**How to apply:** check stills of every shot before the full render, and zoom on any Telugu text drawn on objects: the canvas cut the edges off a word twice (rice sack, newspaper). `happy`/`laugh` faces read best on Arun; `effort` looks angry.
- `render.mp4` (silent picture) was deleted from films 002 to 004 on 2026-12-25 at the user's request. `mix.py` needs it: to change the sound again, first get it back with `ffmpeg -i <final.mp4> -map 0:v -c copy render.mp4` (checked: same picture stream).
- Since 2026-12-25: `tools/render_parts.sh <dir> <END seconds> 7` instead of one long render (a plain render froze once when a second untested scene was opened beside it; parts are kept and a frozen part is tried again). `engine/short.js` (hero helpers, end shots), `engine/things.js`, `tools/cuekit.py` (sound cues), `tools/getpage.py` (save source pages), `tools/make_docs.py` (docs.json to brief, plan, script, upload text), `tools/apply_cta.py <dir> cta-george`.
- `engine/soil.js`: farm field that can be ploughed or cut open to show roots, crop and weed plants, flying mud (films 011, 013, 014). Freshest story to copy: `014-half-cycle/web/` (its `shot` wrapper has a `pull` factor that moves cameras back; `feet()` keeps walking feet planted). `makeMan(actor)` in `engine/man.js` also poses other people from the old engine, not only Arun.
- Render with `render_parts.sh` took about 33 minutes per film (2:20 long) when nothing else ran. When covers come out wrong: text sits on the top quarter, so pick a `thumb` time where his face and the machine are below it.
- Portrait frame is narrow: whole wide things need an angled camera about 12 m away, not a straight side view.
- Since 2026-12-26: `engine/stagehand.js` is the shared helper for new stories (shot, act, walk, light, arrows). Freshest story to copy: `023-fog-water/web/` (024 was deleted by the user). `tools/wordcheck.py` finds words in the story that are not in the voice; `tools/words.py` prints word times. Stills of a whole film take about 1 minute when no render runs, so look at every shot again after fixes.
- Traps from films 015 to 024: labels go off the top (camera half height x 1.12 pull; keep labels about 0.3 m under it), labels of 22+ letters need size 76 or less, docs.json needs exactly 2 fewer beats than script paragraphs, a flat sea or ground edge shows as a hard line (use the haze dome in `023-fog-water/web/fog.js`), people stand wrong if the ground is not flat (sample the height). Doctor in white coat: `Medical_Male_03` / `m153`.
- Since 2026-12-26: `engine/film.js` keeps labels inside the frame top and widens cards to fit their text. `tools/finish.sh <dir name> <final name> "<COVER>"` does mix, cover, checks and documents after a render. `tools/patch.sh <dir> <final name> <first> <end frame>` swaps a few seconds inside a finished film (both must be keyframes) and leaves the sound alone.
- Look at the cover before finishing: a night scene or an animal seen from behind makes a weak cover; choose a `thumb` time that shows the face, brighten if dark.
- Closing-line join: `tools/apply_cta.py` now cuts inside the last real silence. Before 2026-12-26 it trusted word times and left a bit of the old "Ila" in films 011 to 024; `tools/fix_join.sh <dir name> <final name>` repaired them without rendering.
- Voice breaks (2026-12-26): `voice_timing.py` added earlier pauses twice, so pauses cut words in films 002 to 023. Fixed in the tool; `tools/pauses.py <dir>` checks a voice, `tools/fix_sound.sh <dir name> <final name> [music dB]` repaired the films without rendering. `audio/v1/voice.wav` of those films is still the broken one, so `apply_cta.py` refuses to use it.
