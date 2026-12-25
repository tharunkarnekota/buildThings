// Copied from the old engine (D:/NextEmJarguthundi3D, read only) and changed to look for files here first: this project, Heroes/, then the old engine.
// Render a video's 3D page to frames and encode them.
// usage: node tools/render.mjs <videoDir> <out.mp4> [fps] [t0] [t1] [--workers N]
//        node tools/render.mjs <videoDir> --stills t1,t2,...
//        node tools/render.mjs <videoDir> --thumb <file.jpg>
// Page contract: window.ready, window.END, window.renderAt(t) draws onto <canvas id="out">, window.thumbAt() (optional).
// Frames must depend only on t: workers render them out of order and they are put back in order before encoding.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const OLD = 'D:/NextEmJarguthundi3D/3d-channel'; const puppeteer = createRequire(OLD + '/package.json')('puppeteer-core');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
let workers = 1; // the GPU is the limit: on a laptop with built-in graphics 2 or 3 were slower. Worth trying with a separate graphics card.
{ const i = args.indexOf('--workers'); if (i >= 0) workers = Math.max(1, Number(args.splice(i, 2)[1]) || 1); }
const [dirArg, outArg, ...rest] = args;
if (!dirArg || !outArg) { console.error('usage: node tools/render.mjs <videoDir> <out.mp4> [fps] [t0] [t1] [--workers N]'); process.exit(2); }
const videoDir = path.resolve(dirArg);
const rel = path.relative(ROOT, videoDir).split(path.sep).join('/');
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find((p) => p && fs.existsSync(p));
if (!chrome) { console.error('Chrome not found. Set CHROME_PATH.'); process.exit(2); }

const browsers = []; let ff = null, failed = false;
function fail(msg) {
  if (failed) return; failed = true;
  console.error('FAILED:', msg); ff?.kill();
  Promise.allSettled(browsers.map((b) => b.close())).then(() => process.exit(1));
  setTimeout(() => process.exit(1), 5000);
}
process.on('unhandledRejection', (e) => fail(e?.message || e));

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const inbox = new Map(); // frame number -> resolve(jpeg)
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST' && url.startsWith('/__frame/')) {
    const parts = []; req.on('data', (d) => parts.push(d));
    req.on('end', () => { res.end(); const k = url.slice(9); inbox.get(k)?.(Buffer.concat(parts)); inbox.delete(k); });
    return;
  }
  if (url === '/favicon.ico') { res.writeHead(204); res.end(); return; }
  if (url.split('/').includes('..') || path.basename(url).startsWith('.env')) { res.writeHead(403); res.end(); return; }
  const hero = url.match(/^\/assets\/rocketbox\/web\/([^/]+)\/(.+)$/), tries = [ROOT + url];
  if (hero) tries.push(hero[1] === 'anim' ? `${ROOT}/Heroes/_work/anim/${hero[2]}` : `${ROOT}/Heroes/${hero[1]}/model/${hero[2]}`);
  if (url === '/hero.js') tries.push(ROOT + '/Heroes/hero.js');
  if (/^\/(lib3d|node_modules|assets)\//.test(url)) tries.push(OLD + url);
  const p = tries.find((q) => fs.existsSync(q)) || tries[0];
  fs.readFile(p, (err, data) => {
    if (err) { res.writeHead(404); res.end(); fail(`missing file ${url}`); return; }
    res.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(data);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

async function openPage() {
  const b = await puppeteer.launch({ executablePath: chrome, headless: 'new', protocolTimeout: 600000,
    args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--disable-gpu-sandbox', '--window-size=1080,1920',
      '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
  browsers.push(b);
  const page = await b.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  page.on('console', (m) => { // the Rocketbox files always print these two; they are harmless
    if (['error', 'warn', 'warning'].includes(m.type()) && !/TGA loader not found|MotionExtractionHelper|Footsteps/.test(m.text())) console.log('[page]', m.type(), m.text()); });
  page.on('pageerror', (e) => fail(`page error: ${e.message}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/${rel}/web/index.html${process.env.Q ? "?" + process.env.Q : ""}`);
  await page.waitForFunction('window.ready2 === true || (window.ready === true && !window.wait2)', { timeout: 300000 });
  return page;
}
// draw one frame and get it back as a JPEG over HTTP (no base64)
let seq = 0;
function grab(page, t, q = 0.93) {
  const id = String(seq++);
  const got = new Promise((r) => inbox.set(id, r));
  return Promise.all([got, page.evaluate(async (t, id, q) => {
    window.renderAt(t);
    const blob = await new Promise((r) => document.getElementById('out').toBlob(r, 'image/jpeg', q));
    await fetch('/__frame/' + id, { method: 'POST', body: blob });
  }, t, id, q)]).then(([d]) => d);
}

const st = Date.now(); const secs = () => ((Date.now() - st) / 1000).toFixed(0) + 's';
const first = await openPage();
const gpu = await first.evaluate('window.glInfo()');
console.log('GPU:', gpu);
if (/swiftshader|basic render/i.test(gpu)) console.log('WARNING: no GPU, rendering on the CPU. This will be very slow.');

if (outArg === '--thumb') {
  const d = await first.evaluate(() => window.thumbAt ? window.thumbAt() : null);
  if (!d) console.log('this video has no thumbAt(), no thumbnail made');
  else { fs.mkdirSync(path.dirname(path.resolve(rest[0])), { recursive: true }); fs.writeFileSync(rest[0], Buffer.from(d.slice(d.indexOf(',') + 1), 'base64')); console.log('thumb done', rest[0]); }
} else if (outArg === '--shots') { // --shots <per shot> <from> <to>: stills for every shot of films that list their shots
  const n = Number(rest[0] || 1), a = Number(rest[1] || 0), b = Number(rest[2] || 1e9), { S, end } = await first.evaluate(() => ({ S: window.film.shots, end: window.END })), T = [], dir = path.join(videoDir, 'stills'); fs.mkdirSync(dir, { recursive: true });
  S.forEach((x, i) => { const y = S[i + 1] ?? end; for (let k = 0; k < n; k++) T.push(+(x + (y - x) * (n === 1 ? 0.72 : (k + 0.75) / n - 0.05)).toFixed(2)); }); const U = T.filter((t) => t >= a && t <= b);
  for (const t of U) fs.writeFileSync(path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(first, t)); console.log('TIMES ' + U.join(','));
} else if (outArg === '--eval') { // --eval "<js>": run a check in the page and print the answer
  console.log(JSON.stringify(await first.evaluate(rest[0]), null, 1));
} else if (outArg === '--stills') {
  const dir = path.join(videoDir, 'stills'); fs.mkdirSync(dir, { recursive: true });
  for (const t of rest[0].split(',').map(Number)) fs.writeFileSync(path.join(dir, `t${t.toFixed(2).padStart(6, '0')}.jpg`), await grab(first, t));
  console.log('stills done', dir);
} else {
  const fps = Number(rest[0] || 30), end = await first.evaluate('window.END'), t0 = Number(rest[1] || 0), t1 = Math.min(Number(rest[2] || end), end);
  const n = Math.round((t1 - t0) * fps);
  const part = outArg.replace(/\.mp4$/i, '') + '.part.mp4'; // renamed only when finished, so a half render is never mistaken for a full one
  // canvas JPEGs are full-range BT.601; HD video players and YouTube expect limited-range BT.709
  ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=in_range=full:out_range=limited:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p,setparams=range=limited:color_primaries=bt709:color_trc=bt709:colorspace=bt709',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-r', String(fps), '-movflags', '+faststart', part], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((r) => ff.on('close', r));
  ff.on('error', (e) => fail(`ffmpeg: ${e.message}`)); ff.stdin.on('error', () => {}); // the exit code below reports it
  const AHEAD = 48; // frames held in memory at most
  const slots = Array.from({ length: n }, () => { let put; const got = new Promise((r) => (put = r)); return { put, got }; });
  let next = 0, written = 0, wake = [];
  const work = async (page) => {
    while (next < n) {
      const i = next++;
      while (i - written >= AHEAD) await new Promise((r) => wake.push(r));
      slots[i].put(await grab(page, t0 + i / fps));
    }
  };
  const writeAll = (async () => {
    for (; written < n; written++) {
      const d = await slots[written].got; slots[written] = null;
      if (!ff.stdin.write(d)) await Promise.race([new Promise((r) => ff.stdin.once('drain', r)), done]);
      if (written % 150 === 0) console.log(`frame ${written}/${n}  ${secs()}`);
      const w = wake; wake = []; w.forEach((r) => r());
    }
  })();
  // two frames in flight per page: one drawing while the previous one is being compressed
  const run = (page) => Promise.all([work(page), work(page)]);
  const want = Math.min(workers, Math.ceil(n / 60) || 1);
  await Promise.all([run(first), ...Array.from({ length: want - 1 }, () => openPage().then(run))]);
  await writeAll;
  ff.stdin.end();
  const code = await done;
  if (code !== 0 || written !== n) { fail(`ffmpeg exit code ${code}, ${written}/${n} frames`); await new Promise(() => {}); }
  fs.renameSync(part, outArg);
  console.log('video done', outArg, `${n} frames`, secs());
}
await Promise.all(browsers.map((b) => b.close())); server.close();
