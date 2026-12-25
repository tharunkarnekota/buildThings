// Records every Money Tracker scene as its own clip, fully automatic.
// Run:  node pipeline/recorder/clips-money-tracker.mjs [path-to-index.html]
// Output: pipeline/video/public/money-tracker/clips/<name>.mp4 + clips.json (marks in seconds per clip)
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const appFile = path.resolve(process.argv[2] || path.join(root, "projects", "money-tracker", "index.html"));
const app = pathToFileURL(appFile).href;
const out = path.join(root, "pipeline", "video", "public", "money-tracker", "clips");
const tmp = path.join(here, ".tmp-clips");
fs.mkdirSync(out, { recursive: true });
const W = 1920, H = 1080;
const browser = await chromium.launch();
const result = {};

const cursorScript = () => addEventListener("DOMContentLoaded", () => {
  const c = document.createElement("div");
  c.style.cssText = "position:fixed;left:960px;top:540px;width:26px;height:26px;margin:-4px 0 0 -4px;z-index:2147483647;pointer-events:none";
  c.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#111" stroke="#fff" stroke-width="1.5"/></svg>';
  document.body.appendChild(c);
  addEventListener("mousemove", (e) => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; }, true);
  addEventListener("mousedown", (e) => {
    const r = document.createElement("div");
    r.style.cssText = `position:fixed;left:${e.clientX - 22}px;top:${e.clientY - 22}px;width:44px;height:44px;border-radius:50%;border:3px solid #B6FF3B;z-index:2147483646;pointer-events:none;transition:all .45s ease-out`;
    document.body.appendChild(r);
    requestAnimationFrame(() => { r.style.transform = "scale(1.8)"; r.style.opacity = "0"; });
    setTimeout(() => r.remove(), 500);
  }, true);
});

async function clip(name, body) {
  fs.rmSync(tmp, { recursive: true, force: true });
  const context = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: tmp, size: { width: W, height: H } },
    colorScheme: "light", locale: "en-IN", permissions: ["clipboard-read", "clipboard-write"] });
  await context.addInitScript(cursorScript);
  const page = await context.newPage();
  const t0 = Date.now(); const marks = {};
  const mark = (k) => (marks[k] = +((Date.now() - t0) / 1000).toFixed(2));
  const wait = (ms) => page.waitForTimeout(ms);
  const moveTo = async (loc) => { const b = await loc.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 20 }); };
  const click = async (sel) => { const l = typeof sel === "string" ? page.locator(sel).first() : sel; await moveTo(l); await wait(200); await l.click(); await wait(350); };
  const type = async (sel, text, delay = 60) => { await click(sel); await page.locator(sel).first().pressSequentially(text, { delay }); };
  const add = async (text, { fast = false, hold = 1500 } = {}) => {
    await page.locator("#said").fill(""); await type("#said", text, fast ? 0 : 60); await page.keyboard.press("Enter");
    await page.locator("#dSave").waitFor(); if (!fast) mark("card"); await wait(fast ? 100 : hold);
    await click("#dSave"); await wait(fast ? 150 : 900);
  };
  await page.goto(app); await page.evaluate(() => localStorage.clear()); await page.reload();
  await page.mouse.move(W / 2, H / 2);
  await body({ page, mark, wait, click, type, add });
  await context.close();
  const webm = fs.readdirSync(tmp).find((f) => f.endsWith(".webm"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(tmp, webm), "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
    "-pix_fmt", "yuv420p", "-r", "30", "-an", path.join(out, `${name}.mp4`)]);
  const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.join(out, `${name}.mp4`)]).toString().trim();
  result[name] = { file: `money-tracker/clips/${name}.mp4`, marks, dur };
  console.log(name, JSON.stringify(marks));
}

const seed = async (add) => {
  for (const s of ["tea 20 from PhonePe with Pavan", "lunch 450 by GPay with Srikar and Dada", "auto 80 cash", "groceries 640 from PhonePe", "movie 300 card with Madhan"])
    await add(s, { fast: true });
};

await clip("type", async ({ mark, wait, add }) => { await wait(800); mark("start"); await add("tea 20 from PhonePe", { hold: 3500 }); mark("saved"); await wait(1500); });
await clip("gang", async ({ page, mark, wait, type, click, add }) => {
  await wait(800); mark("start");
  await type("#gangIn", "Ravi", 90); await wait(400); await page.keyboard.press("Enter"); await wait(1500);
  mark("lunch"); await add("lunch 450 by GPay with Srikar and Dada", { hold: 3500 }); await wait(1200);
});
await clip("yday", async ({ mark, wait, add }) => { await wait(800); mark("start"); await add("coffee 50 cash yesterday", { hold: 3000 }); mark("saved"); await wait(2000); });
await clip("features", async ({ page, mark, wait, click, type, add }) => {
  await seed(add); await page.evaluate(() => scrollTo(0, 0)); await wait(800);
  mark("summary"); await page.mouse.move(400, 160, { steps: 25 }); await wait(2200);
  mark("cat"); await click('#tabs button[data-t="cat"]'); await wait(1800);
  mark("app"); await click('#tabs button[data-t="app"]'); await wait(1800);
  mark("ppl"); await click('#tabs button[data-t="ppl"]'); await wait(1800);
  mark("search"); await type("#q", "lunch"); await wait(1500); await page.locator("#q").fill(""); await wait(500);
  mark("edit"); await click("#list .tx"); await wait(800); await page.locator("#dAmt").fill("460"); await wait(1000); await click("#dSave"); await wait(900);
  mark("delete"); await click("#list .tx"); await wait(700); await click("#dDel"); await wait(1200);
  const undo = page.getByRole("button", { name: /undo/i }).first(); if (await undo.isVisible()) await click(undo); await wait(1300);
  mark("csv"); await click("#csv"); await wait(2000);
  mark("end");
});

await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
const prompt = fs.readFileSync(path.join(root, "videos", "v1-money-tracker", "build-prompt.txt"), "utf8");
const buildFile = path.join(root, "pipeline", "video", "public", "money-tracker", "rec", "build.mp4");
const build = fs.existsSync(buildFile)
  ? { file: "money-tracker/rec/build.mp4", dur: +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", buildFile]).toString().trim() }
  : undefined;
fs.writeFileSync(path.join(out, "clips.json"), JSON.stringify({ app: path.relative(root, appFile), prompt, build, clips: result }, null, 1));
console.log("done", Object.keys(result).join(", "));
