# Mistakes and fixes

Read this before making every new video. When something goes wrong, add it here: what was wrong, why, the fix, and how we stop it from coming back.

## Check before every upload

- [ ] No voice break: `pauses.py videos/<name>` says "ok, no pause inside speech" (`finish.sh` runs it too)
- [ ] Nothing of the old closing line before "Ila next em jarugutundo..."
- [ ] Labels only name a part (valve, blood cells). No label repeats the voice
- [ ] No label or card is cut at the edge of the frame
- [ ] Arun smiles with closed lips
- [ ] Cover shows a face or the machine clearly, and the text does not cover it
- [ ] The finished film plays from start to end with 0 errors

## Sound

### 1. Voice breaks in the middle of a sentence
- **Seen in:** all videos 002 to 023 (020, 022 and 024 were already deleted and not checked). Found by the user on 26 Dec 2026 in 005 and 008.
- **What happened:** the voice stopped for 0.1 to 1.6 seconds inside a sentence. ElevenLabs' voice was clean.
- **Why:** `voice_timing.py` adds short pauses between paragraphs. It counted the earlier pauses again when it chose the next place, so every pause came later than the one before, in the end more than 1 second late, inside the next words.
- **Fix:** each pause now goes into the middle of the real silence between two paragraphs. The finished films got new sound; pictures, length and captions stayed the same.
- **Never again:** `voice_timing.py` and `apply_cta.py` stop with an error if a pause cuts speech, and `finish.sh` checks the finished voice.

### 2. A piece of the old closing line before the fixed closing line
- **Seen in:** 011 to 024. Found by the user on 26 Dec 2026.
- **What happened:** a short "I..." was heard, then the voice stopped, then "Ila next em jarugutundo..." started.
- **Why:** the old closing line was cut a little too late.
- **Fix:** `apply_cta.py` cuts inside the last real silence before the closing line.
- **Never again:** the tool stops if it finds no silence there.

### 3. A tiny sound left where two voice recordings are joined
- **Seen in:** 002, 003, 004 and 006, about 0.05 seconds each. Found while fixing number 1.
- **Why:** the first recording was cut a little after its last word, so a bit of the next sound stayed in.
- **Fix:** removed from the finished films. `make_voice.py` now ends the first recording inside the silence.
- **Never again:** the same check as number 1 finds it.

### 4. Noisy background sound
- **Seen in:** the first versions of 002 to 004.
- **What happened:** the music and the constant outdoor sound were noisy.
- **Fix:** slow harp and piano, 20 dB under the voice. See `SOUND_LOCK.md`.
- **Never again:** do not change the locked music, and do not add a constant outdoor sound.

## Picture

### 5. Labels that repeat the voice
- **Seen in:** 005 to 024. Found by the user on 26 Dec 2026 in 022.
- **What happened:** the text at the top said the same words as the caption at the bottom.
- **Fix, from video 025:** a label is only a noun of 1 or 2 words, next to the part it names. No sentences, no reactions.

### 6. Labels cut at the top of the frame
- **Seen in:** 016 to 019, before upload.
- **Fix:** those seconds were made again, and `engine/film.js` now keeps labels inside the frame.
- **Never again:** look at a still of every shot before the full render.

### 7. Smile with open teeth
- **Seen in:** Arun, up to video 014.
- **Fix:** closed-lip smile in `Heroes/hero.js`.

### 8. Weak cover
- **Seen in:** 019. The lion was shown from behind.
- **Fix:** new cover with the lion's face.
- **Never again:** look at the cover at phone size before finishing.

## Files

### 9. Damaged piece in a copied film
- **Seen in:** the first new copies of 013 and 017, 26 Dec 2026. Both were rejected and made again. The laptop's disk or memory makes errors sometimes.
- **Never again:** a finished film is replaced only after the new copy is compared with the old one. Keep a backup of `D:\YTvideos3D` on another drive.

## How we work

- **Listen to the sound without music before finishing.** Loudness numbers were correct in all videos, but they do not show a broken word.
- **Find the cause before the fix.** The first guess for number 1 was "the word times are wrong". The real cause was in the script.
- **When one video has a mistake, check all the others.**
