// usage: node shot.mjs <page.html> <out folder> : opens the page, saves every picture window.jobs() lists. Reads the old engine, never writes there.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const OLD = 'D:/NextEmJarguthundi3D/3d-channel', HERE = path.dirname(fileURLToPath(import.meta.url)), HER = path.dirname(HERE);
const puppeteer = createRequire(OLD + '/package.json')('puppeteer-core');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const find = (u) => { const a = u.match(/^\/assets\/rocketbox\/web\/([^/]+)\/(.+)$/), c = [];
  if (a && a[1] !== 'anim') c.push(`${HER}/${a[1]}/model/${a[2]}`, `${HERE}/raw/${a[1]}/${a[2]}`);
  if (a && a[1] === 'anim') c.push(`${HERE}/anim/${a[2]}`);
  if (/^\/(lib3d|node_modules|assets)\//.test(u)) c.push(OLD + u); c.push(HER + u); return c.find((p) => fs.existsSync(p)); };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u.includes('..') || u.includes('.env')) { r.writeHead(403); return r.end(); } const p = find(u); if (!p) { if (!u.includes('favicon')) console.log('404', u); r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': mime[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(p).pipe(r); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', process.env.LOCALAPPDATA + '/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find((p) => fs.existsSync(p));
const b = await puppeteer.launch({ executablePath: chrome, headless: 'new', protocolTimeout: 170000, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-webgl', '--disable-gpu-sandbox'] });
let code = 0; try { const pg = await b.newPage(); pg.on('console', (m) => { if (['error', 'warn', 'warning'].includes(m.type()) && !/TGA loader|MotionExtraction|404|GPU stall/.test(m.text())) console.log('[page]', m.text().slice(0, 9000)); }); pg.on('pageerror', (e) => { console.log('PAGE ERROR', e.message); code = 1; });
  await pg.goto(`http://127.0.0.1:${srv.address().port}/_work/${process.argv[2]}`); await pg.waitForFunction('window.ready === true', { timeout: 150000 });
  const out = process.argv[3], only = process.argv[4]; fs.mkdirSync(out, { recursive: true });
  for (const j of (await pg.evaluate('window.jobs()')).filter((x) => !only || x.includes(only))) { const d = await pg.evaluate((n) => window.shoot(n), j); const f = path.join(out, j); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(d.slice(d.indexOf(',') + 1), 'base64')); console.log('saved', f); }
} catch (e) { console.log('FAILED', e.message); code = 1; } finally { await b.close(); srv.close(); process.exit(code); }
