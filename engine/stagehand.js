// One call that prepares what every story needs: camera wrapper, arrows, hiding props per shot, walking feet, following camera, extra people. Used from film 015 on.
import { THREE, clamp, lerp, sstep, noise } from '/lib3d/studio/lib.js';
import { V } from '/lib3d/studio/look.js';
import { actor } from '/lib3d/people.js';
import { makeMan } from '/engine/man.js';
import { arrow, pathArrow, RED, YEL, GRN, BLUE, TAU } from '/engine/parts.js';
import { short } from '/engine/short.js';
export const RD = 'rgba(205,40,20,0.96)', BL = 'rgba(24,90,170,0.96)', OR = 'rgba(200,120,10,0.96)', GR = 'rgba(24,130,80,0.96)';
export const far = (p, t, k) => p.map((v, i) => t[i] + (v - t[i]) * k);
// feet that stay planted while the body moves; dist: distance walked, yaw: walking direction
export const feet = (hx, hz, dist, yaw = Math.PI / 2, { sep = 0.1, D = 1.24, y0 = 0 } = {}) => { const f = {}, s = Math.sin(yaw), c = Math.cos(yaw); for (const [k, o, z] of [['R', 0, sep], ['L', 0.5, -sep]]) { const q = ((dist / D + o) % 1 + 1) % 1, a = 0.36 * D / 1.24; let r, y = 0, p = 0; if (q < 0.6) { r = a - D * q; const e = sstep(0.4, 0.6, q); p = 0.5 * e; y = 0.05 * e; } else { const u = (q - 0.6) / 0.4, e = u * u * (3 - 2 * u); r = lerp(a - 0.6 * D, a, e); y = 0.05 * (1 - u) + 0.1 * Math.sin(Math.PI * u); p = lerp(0.5, -0.2, e) * (u < 0.98 ? 1 : 0); } f[k] = [hx + s * r - c * z, y0 + y, hz + c * r + s * z, yaw, p]; } return f; };
export function stagehand({ P, words, Y, pull = 1.2, crew = [] }) {
  const K = short({ P, words, home: Y }), { S, shot: shot0, man, into, sub, A } = K, U = Y.userData, X = [sub];
  const shot = (t, cam, run, o = {}) => { const k = o.pull ?? pull; return shot0(t, typeof cam === 'function' ? (a, b) => { const q = cam(a, b); return [far(q[0], q[1], k), q[1], q[2]]; } : [far(cam[0], cam[1], k), cam[1], cam[2], far(cam[3], cam[4], k), cam[4], cam[5]], run, o); };
  const add = (...o) => { for (const q of o) { const g = q.o || q; Y.add(g); X.push(g); } return o[0]; };
  const others = crew.map((n) => { const a = actor(n); a.face = () => {}; a.blink = () => {}; const m = makeMan(a); add(m.group); return m; });
  const ar = [RED, RED, YEL, YEL, GRN, GRN].map((c) => arrow(c, 0.042)), c1 = pathArrow(YEL, 0.026), c2 = pathArrow(RED, 0.028), c3 = pathArrow(BLUE, 0.026); add(...ar, c1, c2, c3);
  const light = (cam, k = 2.2, h = null) => U.faceLight(cam, h || A.headPos(), k);
  const set = (T, ...show) => { A.T0 = T; into(Y); for (const q of X) q.visible = false; for (const q of show) (q.o || q).visible = true; };
  const act = (m, o) => { m.group.visible = true; return m.act(o); };
  // someone walking: m null = Arun. at (x, z), dist walked, yaw
  const walk = (m, T, x, z, yaw, dist, o = {}) => { const q = { t: T, at: [x, (o.y ?? 0) + 0.012 * Math.sin(dist / 1.24 * TAU * 2), z], yaw, drop: 0.045, lean: 0.1, feet: feet(x, z, dist, yaw, { y0: o.y ?? 0 }), ...o }; delete q.y; if (!q.hands) { const sw = Math.sin(dist / 1.24 * TAU), h = (s, k) => ({ rel: [0.12 + 0.2 * k, -0.42, 0.03], as: 'side', g: 0.3 }); q.hands = { R: h('R', -sw), L: h('L', sw) }; } return m ? act(m, q) : man(q); };
  const fol = (fx, a, ta, f, b = a, tb = ta) => (t, u) => { const x = fx(t), e = u * u * (3 - 2 * u); return [[x + lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)], [x + lerp(ta[0], tb[0], e), lerp(ta[1], tb[1], e), lerp(ta[2], tb[2], e)], f]; };
  // body lying on its back: head towards direction yaw + PI, back at height y. returns the act options to add
  const lie = (x, y, z, yaw, more = 0) => ({ at: [x, y, z], yaw, tilt: { at: [x, y, z], ax: [-Math.cos(yaw), 0, Math.sin(yaw)], a: Math.PI / 2 - more } });
  return { ...K, shot, add, others, ar, c1, c2, c3, light, set, act, walk, fol, lie, X, U };
}
export { THREE, clamp, lerp, sstep, noise, V, TAU };
