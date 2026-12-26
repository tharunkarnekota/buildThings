# Job: videos 005 to 014 (started 2026-12-25, all alone, no approval stops, no upload)
Voice George (`VOICE=george`), end = comment question + new closing line (engine/cta-george), music `tools/music.py <dir> 48 3 harp`, mix default 20 dB. Render one at a time in background.
User's order (2026-12-25): finish 005, 006, 007; then the other 7 stories of `New story ideas/stories - 1.docx`, one after another, no stop.
COOLING BREAK: after every 3 finished videos stop all work on the PC for 1 hour (use a wake-up), then go on. Laptop must stay awake (no sleep).
Batch 1: 007 bottle light, 006 cycle washer, 005 ice mountain -> break 1 h
Batch 2: 008 saree thread machine (Mallesham), 009 rope bridge (Girish Bharadwaj), 010 canal current (Siddappa) -> break 1 h
Batch 3: 011 Bullet tractor (Jagani), 012 coconut climber (M. J. Joseph), 013 bamboo windmill (Assam brothers) -> break 1 h
Last: 014 half cycle plough (Gopal Bhise)
Each video: research with sources -> script -> voice -> stills -> render -> sound, mix -> cover -> brief, plan, script.md, upload.md
- [x] 005, 006, 007: research, scripts, captions, voices, timing
- [x] engine/short.js, film.js askButton
- [x] 007 DONE (bottle_light.mp4, cover, texts)
- [x] 006 DONE (cycle_washer.mp4, cover, texts)
- [x] 005 DONE (ice_mountain.mp4, cover, texts). BREAK 1 h from 13:20 to 14:21 on 25 Dec
- [x] 008, 009, 010 DONE (films, covers, texts). BREAK 1 h from 16:06 to 17:06 on 25 Dec
- [x] 011, 012, 013 DONE (films, covers, texts). BREAK 1 h from 18:50 to 19:50 on 25 Dec
- [x] 014 DONE (half_cycle.mp4, cover, texts)
- [x] at the very end: memory update, copy memory to setup/claude-memory, stop keep-awake, final report

Tools: tools/getpage.py (sources), tools/make_docs.py (docs.json -> brief, plan, script.md, upload.md), tools/cuekit.py (cues). Finished film: delete own render.mp4, stills, look_*, chk, audio/mix.wav.

Render now with tools/render_parts.sh <dir> <END> <parts>: finished parts are kept, a frozen part is tried again. On 25 Dec the 006 render froze when a new, untested scene was opened beside it. tools/rescue.py saves frames of a broken render.part.mp4.
