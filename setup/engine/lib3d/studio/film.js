// Film builder: shots follow the voice. Each shot has a camera move, a set and an act(t, u) that poses things.
import { THREE, W, H, newCam, rig, ease, clamp } from './lib.js';
import { win, pop, iconX, iconCheck, iconQ, GOLD } from './hud.js';
import { makeUI, outlined, redEdge, TE, RED, GRN, SKY, fit } from './ui.js';
export { RED, GRN, SKY, GOLD, TE, win, pop, outlined, redEdge, fit };
export const ramp = (t, a, b) => ease((t - a) / (b - a));

export function makeFilm(beats, words) {
  const s = beats.s, END = beats.end, cam = newCam(40), ui = makeUI(() => cam), S = [], draws = [];
  const at = (w, after = 0) => { const x = (words[w] || []).find((v) => v >= after - 0.05); if (x === undefined) throw new Error(`word not in voice after ${after}s: ${w}`); return x; };
  const F = {
    s, END, cam, ui, at, S,
    // keys: [[x,y,z],[lookx,y,z],fov] from, to
    shot(t0, t1, set, c0, c1, act = () => {}) { S.push({ t0, t1, set, act, keys: [[0, ...c0], [t1 - t0, ...c1]] }); },
    text(text, a, b, o) { draws.push([a, b, (c, t) => ui.title(c, text, t, a, b, o)]); },
    label(text, p, a, b, dx, dy, o) { draws.push([a, b, (c, t) => ui.label(c, text, typeof p === 'function' ? p(t) : p, win(t, a, b), dx, dy, o)]); },
    yes(a, b, x = 0.8, y = 0.25, z = 160) { draws.push([a, b, (c, t) => iconCheck(c, W * x, H * y, z * pop(t, a), win(t, a, b))]); },
    no(a, b, x = 0.8, y = 0.25, z = 160) { draws.push([a, b, (c, t) => iconX(c, W * x, H * y, z * pop(t, a), win(t, a, b))]); },
    ask(a, b, x = 0.5, y = 0.2, z = 220) { draws.push([a, b, (c, t) => iconQ(c, W * x, H * y, z * pop(t, a), win(t, a, b))]); },
    big(text, a, b, { y = 0.2, x = 0.5, size = 130, color = GOLD } = {}) { draws.push([a, b, (c, t) => { const k = pop(t, a); c.save(); c.translate(W * x, H * y); c.scale(k, k); outlined(c, text, 0, 0, fit(c, text, size, W * 0.88), color, win(t, a, b)); c.restore(); }]); },
    danger(a, b, k = 0.5) { draws.push([a, b, (c, t) => redEdge(c, k * win(t, a, b, 0.3) * (0.7 + 0.3 * Math.sin(t * 6)))]); },
    draw(a, b, fn) { draws.push([a, b, fn]); },
    endCard(a) { const T = { like: at('లైక్', a), share: at('షేర్', a), sub: at('సబ్‌స్క్రైబ్', a) }; draws.push([a, END + 9, (c, t) => ui.endCard(c, t, a, END, T, 0.24)]); },
    done(thumb) {
      S.sort((a, b) => a.t0 - b.t0);
      return { END, shots: S.map((x) => x.t0), thumb,
        update(t) { let k = 0; while (k < S.length - 1 && t >= S[k + 1].t0) k++; const sh = S[k]; cam.clearViewOffset?.(); rig(cam, sh.keys, t - sh.t0); cam.updateMatrixWorld(); const q = sh.act(t, clamp((t - sh.t0) / (sh.t1 - sh.t0))) || {}; cam.updateMatrixWorld(); const st = sh.set; st.tick?.(t, cam); return { scene: st.scene || st, cam }; },
        hud(ctx, t) { for (const [a, b, fn] of draws) if (t >= a && t < b) fn(ctx, t); } };
    },
  };
  return F;
}
