# My 2026 Wrapped · free Claude template

The free starter template for the 100K "My 2026 Wrapped" reel by [@vibha.in.progress](https://www.instagram.com/vibha.in.progress/).

**Guide:** https://vibha-ramprakash.github.io/2026-wrapped-template/

Give Claude your year of photos and a song. It finds the best moment from each month, cuts it to the beat, fills a profile grid up to your real follower milestones, rolls a month tag through the year, and renders it in portrait or landscape.

## Install (Claude Code)
Paste this into Claude Code:

```text
Install the "wrapped" skill from https://github.com/Vibha-Ramprakash/2026-wrapped-template (copy its wrapped folder to ~/.claude/skills/wrapped), then make my 2026 wrapped.
```

## What's inside `wrapped/`
- `SKILL.md` · the step-by-step Claude follows
- `board.html` · the storyboard player with month text sliders
- `render.mjs` · frame-exact render to mp4 (Chrome + ffmpeg + puppeteer-core)
- `beats.py` · finds the beats in your song (ffmpeg + numpy)
- `wrapped.example.json` · the edit, as data

Free starter. The full version of the edit lives in [Hop Studio](https://www.vibha.is/ai-video-studio).
