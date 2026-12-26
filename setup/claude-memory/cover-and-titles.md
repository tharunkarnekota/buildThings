---
name: cover-and-titles
description: User's rules for covers (short English words, bold white, top) and for giving every title in English and Telugu
metadata:
  type: feedback
---

Asked on 2026-12-25 with a screenshot of the reference channel's Shorts page:

- Cover: short English words only, 3 or 4, a question or what we are building, bold white capitals near the top. No Telugu on the cover. Made with `node tools/cover.mjs <dir> "WORDS?" [top px]`.
- `upload.md`: one English title and one Telugu title; the user picks.

**Why:** the reference covers with 1M to 4.8M views look like this, and the user wants ours similar.
**How to apply:** YouTube's page cuts about 155 px off the top and bottom of a cover, so keep words inside 180 to 1740 px. Cover and title should say different things, and numbers in titles must match the sources. See [[video-7-step-process]].

From video 011 on (user, 2026-12-26: wants hashtags in the title and better search): `docs.json` has `title_best`, printed first in `upload.md` as "Paste this one". Shape: Telugu question first, then the English search name of the topic, then `#shorts #telugu` (one topic tag if it fits), 100 characters at most. YouTube decides Shorts by shape and length (up to 3 minutes), so #shorts is only for search.
- Description ends with 10 hashtags (user, 2026-12-26): 7 about the topic, best first because YouTube shows up to 3 by the title, then `#telugufacts #3danimation #shorts`. Only true topic words.
