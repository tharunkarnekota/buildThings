---
name: laptop-disk-warning
description: The laptop's only SSD (C and D) logged bad blocks on 2026-12-23 and C corruption on 2026-12-26; back up and verify copies
metadata:
  type: project
---

Windows event log: many "bad block" errors on Harddisk0 on 2026-12-23, and on 2026-12-26 09:53 Ntfs 55/131, damaged file records on C, "run chkdsk". C and D are on the same 512 GB SSD, status still "Healthy". The same day one of 14 copied films had one damaged piece; making it again was fine.

Again on 2026-12-26 around 16:20: the first new copy of film 017 had a damaged picture spot (rejected by the check), and one read of film 011's voice gave a single wrong bit (2048) that two repeats did not. Single wrong bits can mean bad RAM as well as a bad disk; neither is proven. User was told to run Windows Memory Diagnostic.

**Why:** videos 005 to 024 are not on GitHub, so the laptop may hold the only copy. User was told on 2026-12-26 to back up first.
**How to apply:** ask if the backup is done before big jobs. Never replace a finished film without comparing the new copy with the old one (`tools/fix_join.sh` and `tools/patch.sh` keep the old file until then). Do not run a repair without the user's yes; C needs a restart. See [[github-and-new-laptop]].
