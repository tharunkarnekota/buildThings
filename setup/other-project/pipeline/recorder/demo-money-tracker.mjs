// Automated, repeatable demo recording of the Money Tracker app.
// Run:  node pipeline/recorder/demo-money-tracker.mjs
// Output: pipeline/video/public/money-tracker/rec/demo.mp4  +  steps.json (timestamps of each action)
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const app = pathToFileURL(path.join(root, "projects", "money-tracker", "index.html")).href;
const out = path.join(root, "pipeline", "video", "public", "money-tracker", "rec");
const tmp = path.join(here, ".tmp-video");
fs.mkdirSync(out, { recursive: true });
fs.rmSync(tmp, { recursive: true, force: true });

const W = 1920, H = 1080;
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: { dir: tmp, size: { width: W, height: H } },
  colorScheme: "light",
  locale: "en-IN",
});

// Visible cursor + click ripple (headless recordings have no mouse pointer).
await context.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    const c = document.createElement("div");
    c.style.cssText = "position:fixed;left:0;top:0;width:26px;height:26px;margin:-4px 0 0 -4px;z-index:2147483647;pointer-events:none;transition:transform .05s";
    c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg>';
    document.body.appendChild(c);
    addEventListener("mousemove", (e) => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; }, true);
    addEventListener("mousedown", (e) => {
      const r = document.createElement("div");
      r.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;border:3px solid #B6FF3B;z-index:2147483646;pointer-events:none;transition:all .45s ease-out;opacity:1`;
      document.body.appendChild(r);
      requestAnimationFrame(() => { r.style.transform = "scale(1.8)"; r.style.opacity = "0"; });
      setTimeout(() => r.remove(), 500);
    }, true);
  });
});

const page = await context.newPage();
const t0 = Date.now();
const steps = [];
const mark = (name) => steps.push({ name, t: +((Date.now() - t0) / 1000).toFixed(2) });
const wait = (ms) => page.waitForTimeout(ms);

let mouse = { x: W / 2, y: H / 2 };
async function moveTo(sel) {
  const box = await page.locator(sel).first().boundingBox();
  const x = box.x + box.width / 2, y = box.y + box.height / 2;
  await page.mouse.move(x, y, { steps: 25 });
  mouse = { x, y };
}
async function click(sel) { await moveTo(sel); await wait(250); await page.locator(sel).first().click(); await wait(400); }
async function type(sel, text) { await click(sel); await page.locator(sel).first().pressSequentially(text, { delay: 65 }); await wait(500); }

async function addSpend(text) {
  mark(`type: ${text}`);
  await type("#said", text);
  await page.keyboard.press("Enter");
  await page.locator("#dSave").waitFor();
  mark(`check: ${text}`);
  await wait(1800);               // viewer reads the receipt card
  await click("#dSave");
  mark(`saved: ${text}`);
  await wait(1400);
}

await page.goto(app);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.mouse.move(mouse.x, mouse.y);
await wait(1500);
mark("open");
if (await page.locator("#tipX").isVisible()) await click("#tipX");

await addSpend("tea 20 from PhonePe with Pavan");
await addSpend("lunch 450 by GPay with Srikar and Dada");
await addSpend("auto 80 cash");
await addSpend("groceries 640 from PhonePe");
await addSpend("movie 300 card with Madhan");

mark("insights: payment app");
await click('#tabs button[data-t="app"]'); await wait(1800);
mark("insights: gang share");
await click('#tabs button[data-t="ppl"]'); await wait(2200);
await click('#tabs button[data-t="cat"]'); await wait(1200);

mark("search");
await type("#q", "lunch"); await wait(1600);
await page.locator("#q").fill(""); await wait(800);

mark("edit");
await click("#list .tx"); await wait(1500);
await click("#dCancel"); await wait(1000);
mark("end");
await wait(1500);

await context.close();
await browser.close();

const webm = fs.readdirSync(tmp).find((f) => f.endsWith(".webm"));
const mp4 = path.join(out, "demo.mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(tmp, webm), "-c:v", "libx264", "-preset", "veryfast",
  "-crf", "20", "-pix_fmt", "yuv420p", "-r", "30", "-an", mp4]);
fs.writeFileSync(path.join(out, "steps.json"), JSON.stringify(steps, null, 1));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`saved ${mp4} (${steps.length} steps, ${steps.at(-1).t}s)`);
