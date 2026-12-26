// Shared film runner for the channel's Shorts: shots with 3-frame dissolves, motion blur, captions and on-screen labels.
// A film gives build({ P, END, words }) -> { shots: [{ t, cam: [p0, l0, f0, p1, l1, f1], run(t, u, s) -> scene }], ... }.
import { run } from '/lib3d/studio/run.js';
import { THREE, W, H, newCam, clamp, lerp, sstep, backOut } from '/lib3d/studio/lib.js';
import { loadHeroes } from '/hero.js';
export const HI = '#35E0C8';
const FONT = '"Poppins","Segoe UI",Arial';
const LABELS = []; // filled by the shot that is being drawn
// label(text, world position, alpha 0..1, { color, dx, dy, size })
export const label = (text, pos, a = 1, o = {}) => { if (a > 0.01) LABELS.push({ text, pos: pos.clone ? pos.clone() : pos, a, ...o }); };
export const card = (lines, a = 1, o = {}) => { if (a > 0.01) LABELS.push({ lines, a, ...o }); };
// closing line: LIKE and SHARE buttons that pop on the spoken words. const C = ctaTimes(words); ctaButtons(T, C)
export const ctaTimes = (words) => { const at = (r) => words.filter((w) => w.r.toLowerCase().startsWith(r)).pop().s; return { like: at('like'), share: at('share'), sub: at('subscribe') }; };
export const ctaButtons = (T, C, y = 0.15) => { for (const [k, x, col] of [['like', 0.2, '#2f7de1'], ['share', 0.8, '#2eaa4f']]) if (T > C[k]) LABELS.push({ btn: k, x, y, col, a: clamp((T - C[k]) / 0.28) }); };
// comment question: a speech bubble button that pops. askButton(T, start time)
export const askButton = (T, t0, x = 0.5, y = 0.13) => { if (T > t0) LABELS.push({ btn: 'comment', x, y, col: '#f08a1c', a: clamp((T - t0) / 0.28) }); };
const ICON = { comment(c) { c.beginPath(); c.roundRect(-54, -46, 108, 76, 20); c.fill(); c.beginPath(); c.moveTo(-26, 26); c.lineTo(-34, 56); c.lineTo(4, 26); c.closePath(); c.fill(); c.fillStyle = '#f08a1c'; for (const q of [-26, 0, 26]) { c.beginPath(); c.arc(q, -8, 8.5, 0, 7); c.fill(); } c.fillStyle = '#fff'; }, like(c) { c.beginPath(); c.roundRect(-50, -12, 24, 56, 5); c.fill(); c.beginPath(); c.moveTo(-18, 40); c.lineTo(-18, -10); c.lineTo(4, -50); c.quadraticCurveTo(22, -52, 18, -28); c.lineTo(13, -10); c.lineTo(44, -10); c.quadraticCurveTo(56, -6, 51, 8); c.lineTo(42, 38); c.quadraticCurveTo(38, 46, 28, 46); c.lineTo(-8, 46); c.closePath(); c.fill(); }, share(c) { c.beginPath(); c.moveTo(8, -44); c.lineTo(54, -4); c.lineTo(8, 36); c.lineTo(8, 14); c.quadraticCurveTo(-32, 12, -52, 42); c.quadraticCurveTo(-46, -18, 8, -22); c.closePath(); c.fill(); } };
function drawBtn(c, l) { const s = backOut(l.a) * 1.12; c.globalAlpha = 1; c.translate(W * l.x, H * l.y); c.scale(s, s); c.beginPath(); c.arc(0, 0, 92, 0, 7); c.fillStyle = l.col; c.fill(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; ICON[l.btn](c); c.font = `800 54px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 13; c.strokeStyle = '#101418'; c.strokeText(l.btn.toUpperCase(), 0, 138); c.fillText(l.btn.toUpperCase(), 0, 138); }
export const win = (t, a, b, f = 0.18) => Math.min(sstep(a, a + f, t), 1 - sstep(b - f, b, t));
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function drawLabels(c, cam) {
  for (const l of LABELS) { c.save(); c.globalAlpha = clamp(l.a); if (l.btn) { drawBtn(c, l); c.restore(); continue; }
    if (l.lines) { const s = 0.9 + 0.1 * backOut(l.a), w = Math.max(l.w ?? 860, ...l.lines.map(([t, z]) => { c.font = `800 ${z}px ${FONT}`; return c.measureText(t).width + 80; })), h = 70 + l.lines.reduce((q, [, z]) => q + z * 1.25, 0), y = l.y ?? 250; c.translate(W / 2, y + h / 2); c.scale(s, s); rr(c, -w / 2, -h / 2, w, h, 34); c.fillStyle = 'rgba(12,30,34,0.86)'; c.fill(); c.lineWidth = 6; c.strokeStyle = HI; c.stroke(); let q = -h / 2 + 35; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [t, z, col] of l.lines) { c.font = `800 ${z}px ${FONT}`; c.fillStyle = col || '#fff'; c.fillText(t, 0, q + z * 0.62); q += z * 1.25; } c.restore(); continue; }
    const p = l.pos.clone().project(cam); if (p.z > 1) { c.restore(); continue; } const z = l.size ?? 58, x = (p.x + 1) / 2 * W + (l.dx ?? 0), y = (1 - p.y) / 2 * H + (l.dy ?? 0), s = 0.7 + 0.3 * backOut(l.a); c.font = `800 ${z}px ${FONT}`; const w = c.measureText(l.text).width + z * 0.9, h = z * 1.5, X = Math.min(W - w / 2 - 24, Math.max(w / 2 + 24, x)); c.translate(X, Math.max(h / 2 + 84, y)); // never above the frame top or on the channel name
     c.scale(s, s); rr(c, -w / 2, -h / 2, w, h, h * 0.32); c.fillStyle = l.color ?? 'rgba(16,22,26,0.88)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke(); c.fillStyle = l.fg ?? '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l.text, 0, z * 0.05); c.restore(); }
}
// captions: 2 to 4 words, one line, active word in colour
function group(words, c) { const L = []; let g = []; const width = (q) => q.reduce((s, w) => s + c.measureText(w.r).width + 22, -22); c.font = `800 78px ${FONT}`;
  for (const w of words) { const last = g[g.length - 1]; if (g.length && (g.length >= 4 || width([...g, w]) > 900 || last.p !== w.p || /[.!?…]$/.test(last.r) || (/,$/.test(last.r) && g.length > 1))) { L.push(g); g = []; } g.push(w); } if (g.length) L.push(g);
  return L.map((ws, i) => ({ ws, a: ws[0].s - 0.04, b: Math.min(L[i + 1] ? L[i + 1][0].s - 0.04 : 1e9, ws[ws.length - 1].e + 0.45) })); }
function captions(c, t, L) { const g = L.find((q) => t >= q.a && t < q.b); if (!g) return; c.save(); c.font = `800 78px ${FONT}`; c.textBaseline = 'middle'; c.lineJoin = 'round'; const sp = 22, ws = g.ws, w = ws.map((q) => c.measureText(q.r).width); let tot = w.reduce((a, b) => a + b, 0) + sp * (ws.length - 1); const k = Math.min(1, 980 / tot); c.translate(W / 2, H * 0.775); c.scale(k, k); let x = -tot / 2; ws.forEach((q, i) => { const nx = ws[i + 1]?.s ?? 1e9, on = t >= q.s - 0.02 && t < nx - 0.02; c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 12; c.lineWidth = 16; c.strokeStyle = '#101418'; c.strokeText(q.r, x, 0); c.shadowBlur = 0; c.fillStyle = on ? HI : '#ffffff'; c.fillText(q.r, x, 0); x += w[i] + sp; }); c.restore(); }

export async function film({ clips, assets, build, cover = [] }) {
  await loadHeroes(['Hero_Arun'], clips);
  let F, force = null, END, L; const cam = newCam(34), q = new URLSearchParams(location.search);
  const state = (t, k0) => { const S = F.shots; let k = k0; if (k == null) { k = 0; while (k < S.length - 1 && t >= S[k + 1].t) k++; }
    const s = S[k], b = S[k + 1]?.t ?? END, u = clamp((t - s.t) / (b - s.t)), e = (u * u * (3 - 2 * u)) * 0.35 + u * 0.65, lt = t - s.t; LABELS.length = 0;
    const C = typeof s.cam === 'function' ? s.cam(lt, u, b - s.t) : [s.cam[0].map((v, i) => lerp(v, s.cam[3]?.[i] ?? v, e)), s.cam[1].map((v, i) => lerp(v, s.cam[4]?.[i] ?? v, e)), lerp(s.cam[2], s.cam[5] ?? s.cam[2], e)];
    cam.position.set(...C[0]); cam.lookAt(...C[1]); cam.fov = C[2]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const scene = s.run(lt, u, b - s.t, cam, t); return { scene, cam }; };
  await run({ real: true, assets, cover, film: async (beats, words) => { END = beats.END; F = await build({ P: beats.P, END, words, cam }); L = group(words, document.createElement('canvas').getContext('2d')); return { END: END + 20, shots: F.shots.map((s) => s.t), thumb: () => (F.thumb ? F.thumb(state) : state(1)), update: (t) => state(t - 5, force), hud: () => {} }; } });
  // the engine fades to black at both ends; the +5 s shift keeps the film clear of that. Dissolve = the end of one shot over the start of the next.
  const draw = window.renderAt, out = document.getElementById('out'), ctx = out.getContext('2d'), mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }, tmp = mk(), tc = tmp.getContext('2d'), acc = mk(), ac = acc.getContext('2d');
  const T = F.shots.map((s) => s.t), one = (t) => { const i = T.findIndex((c, k) => k && !F.shots[k].cut && t >= c - 0.05 && t < c + 0.05); if (i > 0) { force = i - 1; draw(t + 5); tc.drawImage(out, 0, 0); force = i; draw(t + 5); force = null; ctx.globalAlpha = 1 - (t - T[i] + 0.05) / 0.1 * 0.75 - 0.125; ctx.drawImage(tmp, 0, 0); ctx.globalAlpha = 1; } else draw(t + 5); };
  const BLUR = q.get('blur') === '0' ? 1 : 3;
  window.renderAt = (t) => { for (let i = 0; i < BLUR; i++) { one(Math.max(0, t + (i - (BLUR - 1) / 2) / 180)); ac.globalAlpha = 1 / (i + 1); ac.drawImage(out, 0, 0); } ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0); drawLabels(ctx, cam); captions(ctx, t, L); };
  window.END = END; window.F = F; window.film = { shots: T }; window.STATE = state; window.CAPS = () => L.map((g) => [g.a.toFixed(2), g.ws.map((w) => w.r).join(' ')]);
  window.ready2 = true;
}
