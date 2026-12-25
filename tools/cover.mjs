// Cover picture for a Short: node tools/cover.mjs <videoDir> "<ENGLISH WORDS>" [top px, default 215]
// Bold white capitals near the top, 3 or 4 words. YouTube's Shorts page cuts about 155 px off the top and bottom, so keep words between 180 and 1740.
// Needs <videoDir>/thumb.jpg (tools/render.mjs <videoDir> --thumb <videoDir>/thumb.jpg). Writes <videoDir>/cover.jpg, 1080x1920.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const puppeteer = createRequire('D:/NextEmJarguthundi3D/3d-channel/package.json')('puppeteer-core');
const [dir, text, top = '215'] = process.argv.slice(2);
const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((p) => fs.existsSync(p));
const pic = fs.readFileSync(`${dir}/thumb.jpg`).toString('base64');
const b = await puppeteer.launch({ executablePath: chrome, headless: true }); const p = await b.newPage(); await p.setViewport({ width: 1080, height: 1920 });
await p.setContent(`<body style="margin:0;width:1080px;height:1920px;position:relative;overflow:hidden;background:url(data:image/jpeg;base64,${pic}) center/cover"><div style="position:absolute;inset:0 0 auto 0;height:${+top + 330}px;background:linear-gradient(rgba(6,14,24,.8),rgba(6,14,24,.55) 55%,rgba(6,14,24,0))"></div><div style="position:absolute;left:0;right:0;top:${top}px;text-align:center"><span id="s" style="display:inline-block;white-space:nowrap;color:#fff;font:400 170px Impact;line-height:1.1;letter-spacing:1px;text-shadow:0 5px 0 rgba(0,0,0,.55),0 0 26px rgba(0,0,0,.75)">${text}</span></div></body>`);
const px = await p.evaluate(() => { const s = document.getElementById('s'); let f = 170; while (s.offsetWidth > 960 && f > 60) { f -= 2; s.style.fontSize = f + 'px'; } return f; });
await p.screenshot({ path: `${dir}/cover.jpg`, type: 'jpeg', quality: 92 }); await b.close(); console.log('cover', dir, 'letters', px, 'px');
