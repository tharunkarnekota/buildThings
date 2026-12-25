---
name: keep-laptop-awake
description: Start a keep-awake task before any video, render or audio job, without being asked, and stop it at the end
metadata:
  type: feedback
---

Before any job longer than a minute in this project, start a background keep-awake task (PowerShell loop calling SetThreadExecutionState 2147483649 every 30 s, with an end time), and stop it when the work is finished.

**Why:** the user interrupted the work twice on 2026-12-25 only to say "dont let the laptop sleep", after asking the same for the overnight job.
**How to apply:** make it the first call of the job. It does not cover closing the lid. Used with [[video-engine-setup]].
