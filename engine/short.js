// Pieces every Short shares: word times, hero helpers, soft mist, rain, and the two end shots (comment question, then SUBSCRIBE board).
import { THREE, clamp, sstep, noise } from '/lib3d/studio/lib.js';
import { V } from '/lib3d/studio/look.js';
import { makeMan, blinkAt } from '/engine/man.js';
import { askButton, ctaTimes, ctaButtons } from '/engine/film.js';
import { board, h01, TAU } from '/engine/parts.js';
export function short({ P, words, home, cta = null }) {
  const w = (p, s, n = 0) => { const q = words.filter((k) => k.p === p && k.r.toLowerCase().startsWith(s)); if (!q[n]) throw new Error(`no word ${p} ${s}`); return q[n].s; };
  const A = makeMan(), who = new THREE.Group(); who.add(A.group); home.add(who);
  const sub = board([['SUBSCRIBE', 0.52]], { w: 0.95, h: 0.3, bg: '#e0201b', edge: '#ffffff' }); home.add(sub); sub.visible = false;
  const S = [], shot = (t, cam, run, o = {}) => S.push({ t, cam, run, ...o });
  const man = (o) => A.act({ blink: blinkAt((o.t ?? 0) % 3.1, 1.3), ...o }), hide = () => who.position.set(0, -50, 0), into = (sc) => { if (who.parent !== sc) sc.add(who); who.position.set(0, 0, 0); };
  const jt = (t, a = 1, f = 9) => a * noise.noise3d(t * f, 3.3, 0);
  const C = ctaTimes(words), n = P.length;
  // at: where Arun stands. clean(T): puts the home scene in its finished state. light(cam, k): face light
  function ending({ at = [0, 0, 0.5], clean, light, k = 2.0 }) { const [x, , z] = at, y = at[1];
    shot(P[n - 2] - 0.05, [[x + 0.45, y + 1.5, z + 2.5], [x, y + 1.36, z], 36, [x + 0.3, y + 1.52, z + 2.05], [x, y + 1.4, z], 35], (t, u, d, cam, T) => { clean(T); into(home); sub.visible = false; const q = sstep(0.1, 0.5, t), c = sstep(w(n - 1, 'comment') - P[n - 2] - 0.15, w(n - 1, 'comment') - P[n - 2] + 0.2, t);
      man({ t: T, at, yaw: 0.1, lean: 0.08 * q, look: [0.05 + 0.1 * Math.sin(t * 1.6), 0.03], hands: { R: { rel: [0.42 * q, -0.16 + 0.03 * Math.sin(t * 6), 0.02], as: 'under', g: 0.1, w: q }, L: { rel: [0.32, -0.2 + 0.24 * c, 0.14], as: c > 0.5 ? 'up' : 'under', g: 0.15, w: Math.max(0.01, c) } }, face: [c > 0.5 ? 'happy' : 'smile', 1] }); askButton(T, w(n - 1, 'comment') - 0.1); light(cam, k); return home; });
    shot(P[n - 1] - 0.05, [[x + 0.35, y + 1.5, z + 4.1], [x, y + 1.2, z], 34, [x + 0.3, y + 1.5, z + 3.75], [x, y + 1.22, z], 34], (t, u, d, cam, T) => { clean(T); into(home); man({ t: T, at, yaw: 0.05, hands: { L: { p: [x + 0.43, y + 1.12, z + 0.34], as: 'side', g: 0.4 }, R: { p: [x - 0.42, y + 1.12, z + 0.38], as: 'side', g: 0.4 } }, face: ['happy', 1] }); sub.visible = true; const q = clamp((T - C.sub) / 0.35); sub.scale.setScalar(1 + 0.07 * Math.sin(Math.PI * q)); ctaButtons(T, C); sub.position.set(x + 0.01, y + 1.12 + 0.012 * Math.sin(t * 7), z + 0.4); sub.rotation.set(-0.06, 0.05, 0); light(cam, k); return home; }); }
  // soft mist around a point c; side: drifts outwards instead of up
  const wisps = (D, t, k, c, { r = 0.2, h = 0.5, s = 0.07, side = 0, sp = 0.45, a = 0.4 } = {}) => { D.o.visible = k > 0.02; if (!D.o.visible) return; D.set((i) => { const q = (h01(i, 1) + t * sp) % 1, an = h01(i, 2) * TAU, R0 = r * Math.sqrt(h01(i, 3)); return [c[0] + Math.cos(an) * R0 * (1 + side * q * 2.4) + 0.03 * Math.sin(q * 8 + i), c[1] + h * (side ? q * 0.4 - 0.12 * q : q) + (side ? (h01(i, 5) - 0.5) * 0.28 : 0), c[2] + Math.sin(an) * R0 * (1 + side * q * 2.4), s * (0.6 + 1.4 * q), k * a * Math.sin(q * Math.PI)]; }); };
  return { w, A, who, S, shot, man, hide, into, jt, sub, ending, wisps };
}
// straight rain in a box: set(t, k)
export function rainBox({ n = 900, w = 7, d = 6, h = 5, y0 = 0, at = [0, 0, 0], r = 0.0028, len = 0.3 } = {}) { const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, len, 4), new THREE.MeshBasicMaterial({ color: 0xd4e6f2, transparent: true, opacity: 0.5, depthWrite: false }), n), m = new THREE.Matrix4(); o.frustumCulled = false; o.visible = false; o.set = (t, k) => { o.visible = k > 0; if (!k) return; for (let i = 0; i < n; i++) { const y = y0 + h - ((h01(i, 1) * h + t * 8.5) % h); m.makeRotationZ(0.08); m.setPosition(at[0] - w / 2 + w * h01(i, 2), y, at[2] - d / 2 + d * h01(i, 3)); o.setMatrixAt(i, m); } o.instanceMatrix.needsUpdate = true; }; return o; }
