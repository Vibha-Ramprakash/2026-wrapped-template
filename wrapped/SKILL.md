---
name: wrapped
description: Make a "My 2026 Wrapped" year-in-review reel from the user's own photos and videos. Finds the best moment from each month, cuts it to the beat of their song, fills an Instagram-style profile up to their real follower milestones, rolls a month tag through the year, and renders portrait (9:16) or landscape (16:9). Use when the user says "make my wrapped", "year in review reel", "2026 wrapped", "/wrapped", or "100K template".
---

# My 2026 Wrapped · free starter template

Free starter by @vibha.in.progress. You (Claude) do the boring parts: finding the photos, picking the moments, matching the beat. The user approves every pick.

Files in this skill folder:
- `board.html` · the storyboard player. It reads `wrapped.json` and plays the edit with the song. It has sliders for the month text.
- `render.mjs` · renders `board.html` to an mp4, frame by frame (needs Chrome + ffmpeg + `npm i puppeteer-core`).
- `beats.py` · finds the beats in the song (needs ffmpeg + numpy).
- `wrapped.example.json` · the shape of `wrapped.json`.

## 0. Ground rules
- **Only real numbers.** Follower and post counts come from the user (Instagram Insights, old screenshots, or what they remember for sure). Never invent a milestone. If they don't know one, leave that grid out.
- **Copy, never move.** Never delete, move or edit anything in their photo library. Copy picks into the project's `media/` folder.
- **Other people.** If a pick shows someone else's face clearly, ask the user if that person is OK being in it.
- **Ask, then do.** Show your picks per month as a contact sheet before building.

## 1. Ask (one short message, only what's missing)
1. Portrait for Reels/TikTok, or landscape for YouTube/feed?
2. The song: a file path (mp3/m4a), plus where the good part starts (for example "from 1:45"). If they'll add a trending sound inside Instagram later, any song with the same tempo works as a guide track.
3. Where the year lives:
   - iPhone/Mac: in Photos, select the year (or a few favourites per month) → File → Export → Export Unmodified Original → a folder.
   - Google Photos: select photos at photos.google.com → Download (or Google Takeout for the whole year) → unzip to a folder.
   - Android: copy `DCIM/Camera` to the computer.
4. Real milestones: e.g. "April 388, July 20K, December 100K". Plus their name, one-line bio, a profile photo, and 9 to 15 of their post covers (screenshots are fine).
5. The closing line for the end card (their comment CTA).

## 2. Set up the project
```bash
mkdir -p ~/Desktop/my-2026-wrapped/media
cp ~/.claude/skills/wrapped/board.html ~/Desktop/my-2026-wrapped/
```

## 3. Sort the year by month
Read each file's capture date. On a Mac, `mdls -raw -name kMDItemContentCreationDate FILE` works for photos and videos. Elsewhere: `ffprobe -v error -show_entries format_tags=creation_time -of csv=p=0 FILE` for videos and `exiftool -DateTimeOriginal FILE` for photos (or the date in the file name, like `20260412_164745.jpg`). Group by month.

## 4. Find the B-roll (look before you pick)
For each month, build a contact sheet and look at it:
```bash
# videos: one frame every 2 s
ffmpeg -v error -i CLIP.mp4 -vf "fps=1/2,scale=-2:200,tile=8x2" -frames:v 1 sheet.jpg
```
Pick 1 to 3 moments per month. Good picks: their face, looking into the camera or turning to it; movement (walking, laughing, a reveal); good light; real-life moments (travel, work, food, friends who agreed, a big day). Skip blurry, dark, screenshots, and long static shots.
For each video, choose the in-point: sample frames every 0.5 s around the moment and start where the action starts. Show the user one sheet of all picks, swap what they don't like.

## 5. Make the picks play smoothly
Copy picks into `media/`. Convert HEIC photos to jpg (`sips -s format jpeg IN.heic --out OUT.jpg` on a Mac). Turn every video into a light H.264 copy so Chrome can seek it frame-exact:
```bash
ffmpeg -v error -ss IN -t 6 -i SRC.mov -vf "scale='if(gt(iw,ih),-2,1080)':'if(gt(iw,ih),1080,-2)',fps=30" -c:v libx264 -crf 20 -g 15 -an media/NAME.mp4
```
(Then that clip's in-point in `wrapped.json` is 0.)

## 6. Cut to the beat
```bash
python3 ~/.claude/skills/wrapped/beats.py media/song.mp3 START_SECONDS 32
```
Use the beat times as shot start times (`t`):
- Title card ("MY 2026 WRAPPED"): about 2 bars.
- Each profile grid: about 1 bar. The grid's posts and followers count up from one real milestone to the next.
- Month clips: 1 to 2 beats each. A fast run (half beats) right after the first grid feels great.
- The last grid lands the final milestone on a strong beat. Then the end card ("THANK YOU" + their CTA), 2 to 3 s.
Every shot except the title and end card has a `month` (0 = January … 11 = December). The month tag rolls on its own when the month changes.

## 7. Write `wrapped.json`
Copy the shape of `wrapped.example.json`. Landscape: set `"format": "landscape"` and give clip shots up to 3 `media` items; they play side by side as panels (great for phone videos in a wide frame). Portrait uses the first item only.

## 8. Preview and approve
```bash
cd ~/Desktop/my-2026-wrapped && python3 -m http.server 8000
```
Tell the user to open http://localhost:8000/board.html and press Play. They can drag the month text and use the sliders (font, weight, size, spacing, up/down). "Copy settings for Claude" copies their month look; save it as `monthStyle` in `wrapped.json`. Make their swaps, repeat until they say it's final.

## 9. Render
```bash
cd ~/Desktop/my-2026-wrapped && npm i puppeteer-core && node ~/.claude/skills/wrapped/render.mjs . my-2026-wrapped.mp4
```
If `render.mjs` can't find puppeteer-core, copy it into the project folder and run it from there. The mp4 has the song in it; on Instagram they can mute it and add the trending sound.

## Honest note for the user
This is the starter: hard cuts, a clean profile fill, the rolling month tag and split panels. The reel it comes from also has a colour grade per clip, a strip collage, the flip-card ending, a sound effects kit and frame-checked timing. That full version is built into Hop Studio: https://www.vibha.is/ai-video-studio
