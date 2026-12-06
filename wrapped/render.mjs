// Render the board to an mp4, frame by frame.
// usage: node render.mjs [project folder=.] [out=wrapped.mp4] [fps=30]
// needs: Google Chrome, ffmpeg, and `npm i puppeteer-core` once.
import puppeteer from 'puppeteer-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { execFileSync } from 'node:child_process';

const DIR = path.resolve(process.argv[2] || '.'), OUT = path.resolve(process.argv[3] || 'wrapped.mp4'), FPS = +(process.argv[4] || 30);
const data = JSON.parse(fs.readFileSync(path.join(DIR, 'wrapped.json'), 'utf8'));
const [W, H] = data.format === 'landscape' ? [1920, 1080] : [1080, 1920];
const CHROME = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => fs.existsSync(p));
if (!CHROME) throw new Error('Google Chrome not found');

const types = {'.html':'text/html','.json':'application/json','.mp4':'video/mp4','.mov':'video/quicktime','.m4v':'video/mp4','.webm':'video/webm','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.m4a':'audio/mp4'};
const srv = http.createServer((q, r) => {
  const p = path.join(DIR, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(DIR)) { r.writeHead(403); return r.end(); }
  fs.stat(p, (e, st) => {
    if (e || !st.isFile()) { r.writeHead(404); return r.end(); }
    const ty = types[path.extname(p).toLowerCase()] || 'application/octet-stream', rng = q.headers.range;
    if (rng) { const [a, b] = rng.replace('bytes=', '').split('-'); const s = +a, en = b ? +b : st.size - 1;
      r.writeHead(206, {'Content-Type': ty, 'Content-Range': `bytes ${s}-${en}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': en - s + 1});
      fs.createReadStream(p, {start: s, end: en}).pipe(r); }
    else { r.writeHead(200, {'Content-Type': ty, 'Content-Length': st.size}); fs.createReadStream(p).pipe(r); }
  });
}).listen(0);

const frames = fs.mkdtempSync(path.join(os.tmpdir(), 'wrapped-'));
const br = await puppeteer.launch({executablePath: CHROME, headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), 'wrapped-chrome-')),
  args: ['--use-mock-keychain', '--password-store=basic', '--mute-audio', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required']});
const pg = await br.newPage();
await pg.setViewport({width: W, height: H});
await pg.goto(`http://127.0.0.1:${srv.address().port}/board.html?still=1`, {waitUntil: 'networkidle0', timeout: 120000});
await pg.waitForFunction('window.READY === true', {timeout: 120000});
await pg.evaluate(() => document.fonts.ready);
const total = Math.round(data.duration * FPS), stage = await pg.$('#stage');
for (let f = 0; f < total; f++) {
  await pg.evaluate(tt => window.seekTo(tt), f / FPS);
  await stage.screenshot({path: path.join(frames, `f${String(f).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95});
  if (f % 60 === 0) console.log(`frame ${f}/${total}`);
}
await br.close(); srv.close();

execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(frames, 'f%05d.jpg'),
  '-ss', String(data.songStart || 0), '-i', path.join(DIR, data.song), '-t', String(data.duration),
  '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k',
  '-af', `afade=t=out:st=${Math.max(0, data.duration - 1)}:d=1`, '-movflags', '+faststart', OUT], {stdio: 'inherit'});
fs.rmSync(frames, {recursive: true, force: true});
console.log('done →', OUT);
