import { run } from '/lib3d/studio/run.js';
import { loadHeroes } from '/hero.js';
import { build, captions, CUTS, END } from './film.js';
await loadHeroes(['Hero_Arun'], ['m_idle_neutral_01']);
let F, force = null; const q = new URLSearchParams(location.search);
await run({ real: true, assets: { light: ['studio_small_09'], sky: ['kloofendal_48d_partly_cloudy_puresky'], tex: ['brown_mud_dry', 'brown_leather', 'white_plaster_02', 'concrete_floor_02', 'weathered_planks', 'rusty_painted_metal'], models: ['metal_tool_chest', 'wooden_crate_01', 'old_tyre', 'brass_pot_01', 'combination_wrench'] },
  film: async () => { F = build(); return { END: END + 20, shots: CUTS, thumb: () => ({ ...F.thumb() }), update: (t) => F.state(t - 5, force ?? undefined), hud: () => {} }; }, cover: [] });
// the engine fades to black at both ends; the +5 s shift keeps the film clear of that. Dissolve = the last picture of one shot over the first of the next.
const draw = window.renderAt, out = document.getElementById('out'), ctx = out.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = out.width; tmp.height = out.height; const tc = tmp.getContext('2d');
const one = (t) => { const i = CUTS.findIndex((c, k) => k && t >= c - 0.05 && t < c + 0.05); if (i > 0) { force = i - 1; draw(t + 5); tc.drawImage(out, 0, 0); force = i; draw(t + 5); force = null; ctx.globalAlpha = 1 - (t - CUTS[i] + 0.05) / 0.1 * 0.75 - 0.125; ctx.drawImage(tmp, 0, 0); ctx.globalAlpha = 1; } else draw(t + 5); };
// motion blur: the average of three moments inside a half-open shutter (1/60 s)
const acc = document.createElement('canvas'); acc.width = out.width; acc.height = out.height; const ac = acc.getContext('2d'); const BLUR = q.get('blur') === '0' ? 1 : 3;
window.renderAt = (t) => { for (let i = 0; i < BLUR; i++) { one(Math.max(0, t + (i - (BLUR - 1) / 2) / 180)); ac.globalAlpha = 1 / (i + 1); ac.drawImage(out, 0, 0); } ctx.globalAlpha = 1; ctx.drawImage(acc, 0, 0); captions(ctx, t); };
window.END = END; window.F = F; void q;
window.ready2 = true;
// contact check: distances in millimetres between the body and the cycle at time t
window.check = (t) => { F.state(t); const a = F.A, w = (n) => { const e = a.bones[n].matrixWorld.elements; return [e[12], e[13], e[14]]; }, r = {}, { pedal, BB } = window.MM, hd = (n) => a.bones[n], T = window.T3; void BB; const th = 0.9 - 0.92 * Math.PI * 2 * t; for (const s of ['L', 'R']) { const p = pedal(th, s), b = w(`Bip01_${s}_Toe0`), g = window.MM.GRIP[s], k = window.HH.palmPoint(a, s, 0.078, 0.024); r[s] = { ballToPedal: [b[0] - p.x, b[1] - p.y, b[2] - p.z].map((v) => Math.round(v * 1000)), palmToGrip: Math.round(k.distanceTo(g) * 1000) }; } const f = new T.Vector3(0, 0, 1), e1 = w('Bip01_LEye') , e2 = w('Bip01_REye'); void f; const rx = e2[0] - e1[0], rz = e2[2] - e1[2]; r.headYawDeg = Math.round(Math.atan2(-rx, rz) * 57.3); r.legStretch = +a.stretch.toFixed(3); void hd; return r; };
window.MM = await import('./machine.js'); window.HH = await import('/lib3d/hand.js'); window.T3 = await import('three');
