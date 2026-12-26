---
name: closing-line-and-music
description: User's fixed closing line (like, share, subscribe) and the peaceful background music rule for every video, with the tools that make them
metadata:
  type: feedback
---

On 2026-12-25 the user rejected the sound of videos 002 to 004 as "too noisy" and asked for peaceful, pleasant music like the older Next Em Jarugutundi 3D videos, plus the same closing line as before.

- END OF EVERY VIDEO FROM 005 ON (user, 2026-12-25), two parts in this order:
  1. A comment question: one easy, personal question about that video's topic, ending "కామెంట్ చేయండి" (user's example: "Meeru kuda kundalo neellu eppudaina thagara? Comment cheyandi").
  2. Fixed closing line: "ఇలా నెక్స్ట్ ఏం జరుగుతుందో తెలుసుకోవాలి అనుకుంటే, లైక్, షేర్, సబ్‌స్క్రైబ్ చేయండి!" Recorded once in George's voice in `engine/cta-george/`.
- Old closing line, only in 002 to 004: "మీకు ఈ ఇన్ఫర్మేషన్ నచ్చినట్టయితే, లైక్, షేర్, సబ్‌స్క్రైబ్ చేయండి!" (Maddy, `engine/cta/`). `ctaTimes`/`ctaButtons` in `engine/film.js` show LIKE and SHARE on the words.
- Music: `tools/music.py <dir> 48 3 harp`, then `tools/mix.py <dir> <final.mp4>`. Slow harp and piano (about 74 beats a minute), no drums. The mixer's default is 20 dB under the voice.
- History on 2026-12-25: the user LIKES the pot fridge film's music (key 48, seed 3, 16.5 dB under the voice; do not change it). A faster, higher harp tune at the same level in 002 was "dominating the voice over". Guitar at 26.5 (002) and 21 dB (003) was tried and replaced. The user then approved the pot fridge tune at 20 dB for 002 and 003.
- Reference videos (Vinay), measured 2026-12-25 with Demucs, calibrated on our own films, about 1 to 2 dB uncertain: submarine 22, boat 23, aeroplane 24, helicopter 24.5, motorbike over 26.5 (almost nothing). Not a clear tune: a faint soft pad mixed with machine sounds.

**Why:** the "music" was a constant outdoor loop made from nearly silent files; boosting them made hiss and insects.
**How to apply:** no constant ambience loops, never boost a quiet sound file by more than 14 dB. The closing line replaces the older "end flows back to the start" joke. The voice must always be clearly on top. LOCKED by the user on 2026-12-25 ("so cute, lock this sound"): slow harp and piano tune at 20 dB, recorded in `D:\YTvideos3D\SOUND_LOCK.md`. Do not change it unless the user asks. See [[video-engine-setup]].
