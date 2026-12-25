---
name: earshot-listening-setup
description: How to run earshot's listening commands (timeline, describe) on this PC, because the MCP tools lack torch
metadata:
  type: reference
---

The earshot MCP tools run in a separate uv environment without torch, so `describe` and `timeline` fail there. The user installed torch, transformers and librosa in system Python 3.14 on 2026-12-25. Run it from the shell instead:

`PYTHONPATH="C:/Users/tharu/.claude/plugins/cache/earshot/earshot/1.0.0" python -m earshot timeline <file> --detail low`

Used for sound checks in [[video-7-step-process]].
