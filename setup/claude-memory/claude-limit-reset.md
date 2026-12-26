---
name: claude-limit-reset
description: What to do when the Claude usage limit runs out in a long job - wait for the reset time, then continue by itself
metadata:
  type: feedback
---

If the Claude limit ends during a long job, wait until the reset time and then start the same work again without asking.

User's reset times given on 2026-12-25: 5-hour limit resets at 2:31 pm, weekly limit resets at 8:31 pm (same day, local time).

**Why:** the user leaves long video jobs running alone and does not want them to stop half way.
**How to apply:** at the start of a long job, set one-time wake-ups (CronCreate) 2 minutes after each known reset time with a prompt that says "continue the job". Keep a progress note in the job's folder so work can restart from the right step. See [[keep-laptop-awake]] and [[autonomy-overnight]].
