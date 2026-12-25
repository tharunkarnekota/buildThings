// Fire, smoke and heat made of soft dots. Everything depends only on t.
import { THREE, rng, lerp, clamp } from './lib.js';
import { V, dots } from './look.js';
const seeds = (n, s) => { const r = rng(s); return Array.from({ length: n }, () => [r(), r(), r(), r(), r()]); };
// flames: w = half width of the burning place, h = height. set(t, k, centre, spread?) spread(i, a, b) gives a start point
export function fire({ n = 260, w = 0.1, d = 0.05, h = 0.4, seed = 1, size = 0.09 } = {}) {
  const core = dots(n, { color: 0xffffff }), sm = dots(50, { color: 0x3a3634, add: false, order: 4 }), S = seeds(n, seed), Q = seeds(50, seed + 9), g = new THREE.Group(); g.add(sm.o, core.o); const c0 = new THREE.Color(0xfff0a0), c1 = new THREE.Color(0xff8a18), c2 = new THREE.Color(0xd62a08), c = new THREE.Color();
  return { g, set(t, k, p = V(0, 0, 0), spread = null) { g.visible = k > 0.01; if (!g.visible) return;
    core.set((i) => { const [a, b, e, f, q] = S[i], u = (a + t * (0.9 + 0.8 * b)) % 1, x0 = spread ? spread(i, e, f) : [(e - 0.5) * 2 * w, 0, (f - 0.5) * 2 * d], nar = 1 - 0.75 * u, sw = 0.35 * w * Math.sin(t * 7 + e * 9 + u * 5) * u; (u < 0.35 ? c.copy(c0).lerp(c1, u / 0.35) : c.copy(c1).lerp(c2, (u - 0.35) / 0.65)); return [p.x + x0[0] * nar + sw, p.y + x0[1] + u * h * (0.5 + 0.7 * q) * k, p.z + x0[2] * nar, size * (1.15 - 0.85 * u) * (0.6 + 0.4 * k), 0.36 * Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.12)), c.getHex()]; }, k);
    sm.set((i) => { const [a, b, e, f] = Q[i], u = (a + t * 0.3 * (0.7 + b)) % 1; return [p.x + (e - 0.5) * (w + u * h) * 1.4, p.y + h * (0.6 + 1.9 * u), p.z + (f - 0.5) * (d + u * h), size * (1.4 + 4.5 * u), 0.3 * Math.sin(Math.PI * u)]; }, k); } };
}
export function smoke({ n = 90, seed = 3, color = 0xe6e9ec, order = 5 } = {}) {
  const o = dots(n, { color, add: false, order }), S = seeds(n, seed);
  return { g: o.o, set(t, k, p, { dir = V(0, 1, 0), len = 1, spread = 0.3, size = 0.12, grow = 4, speed = 0.4, alpha = 0.24, col } = {}) { o.set((i) => { const [a, b, c, e] = S[i], u = (a + t * speed * (0.7 + 0.6 * b)) % 1; return [p.x + dir.x * len * u + (c - 0.5) * spread * (0.15 + u), p.y + dir.y * len * u + (b - 0.5) * spread * 0.4 * u, p.z + dir.z * len * u + (e - 0.5) * spread * (0.15 + u), size * (0.5 + grow * u), alpha * (1 - u) * Math.min(1, u * 7), col]; }, k); } };
}
// glowing heat specks that rise; stop(y) keeps them below a lid (they slide sideways there)
export function heat({ n = 90, seed = 5, color = 0xff6a20 } = {}) {
  const o = dots(n, { color }), S = seeds(n, seed);
  return { g: o.o, set(t, k, p, { w = 0.1, d = 0.05, h = 0.3, size = 0.02, lid = null, speed = 0.4, alpha = 0.8 } = {}) { o.set((i) => { const [a, b, c, e] = S[i], u = (a + t * speed * (0.7 + 0.6 * b)) % 1; let x = p.x + (c - 0.5) * 2 * w, y = p.y + u * h; if (lid !== null && y > lid) { x += (x > p.x ? 1 : -1) * (y - lid) * 1.2; y = lid - 0.25 * (y - lid); } return [x + 0.15 * w * Math.sin(t * 3 + b * 9), y, p.z + (e - 0.5) * 2 * d, size * (0.6 + 0.7 * c), alpha * Math.sin(Math.PI * u)]; }, k); } };
}
// water coming out of a pipe: a thick stream of drops that falls in an arc, with splash where it lands
export function gush({ n = 260, seed = 7, color = 0xbfe6ff } = {}) {
  const o = dots(n, { color, add: false, order: 5 }), S = seeds(n, seed);
  return { g: o.o, set(t, k, p, v, { floor = 0, size = 0.05, spread = 0.12, g = 9.8, life = 0.9, alpha = 0.6 } = {}) { o.set((i) => { const [a, b, c, e, q] = S[i], u = (a + t / life) % 1, s = u * life, sp = 0.85 + 0.3 * q; let x = p.x + v.x * sp * s + (b - 0.5) * spread * (0.3 + u * 2), y = p.y + v.y * sp * s - g * s * s / 2 + (c - 0.5) * spread * (0.3 + u), z = p.z + v.z * sp * s + (e - 0.5) * spread * (0.3 + u * 2), al = alpha; if (y < floor) { const d = floor - y; y = floor + Math.min(d * 0.25, 0.25) * (1 - d) * (0.4 + c); x += (b - 0.5) * d; z += (e - 0.5) * d; al *= Math.max(0, 1 - d * 1.2); } return [x, y, z, size * (0.5 + 0.9 * q) * (0.7 + 0.7 * u), al, q > 0.6 ? 0xffffff : color]; }, k); } };
}
export function rain({ n = 420, w = 6, d = 4, h = 5, seed = 4, color = 0xcfe6ff, len = 0.22 } = {}) {
  const S = seeds(n, seed), geo = new THREE.BufferGeometry(), P = new Float32Array(n * 6); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.5, depthWrite: false })); m.frustumCulled = false;
  return { g: m, set(t, k, c = V(0, 0, 0)) { m.visible = k > 0.01; if (!m.visible) return; m.material.opacity = 0.5 * k; for (let i = 0; i < n; i++) { const [a, b, q, e] = S[i], u = (a + t * (1.5 + 0.5 * e)) % 1, x = c.x + (b - 0.5) * w, z = c.z + (q - 0.5) * d, y = c.y + h * (1 - u); P.set([x, y, z, x + 0.02, y + len, z], i * 6); } geo.attributes.position.needsUpdate = true; } };
}
