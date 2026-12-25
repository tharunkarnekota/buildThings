// Solid shapes made from cross-sections, tubes and extrusions.
import { THREE, mesh } from './lib.js';
import { V } from './look.js';
// body along x: sections [x, centreY, halfHeight, halfWidth, power, centreZ]. power 2 = oval, 4 = boxy
export function loft(sec, mat, { seg = 40, sub = 6, smooth = true } = {}) {
  const rows = []; if (smooth) { const c = [0, 1, 2, 3, 4, 5].map((k) => new THREE.CatmullRomCurve3(sec.map((s, i) => V(i, s[k] ?? (k === 4 ? 2 : 0), 0)), false, 'catmullrom', 0.5)); const n = (sec.length - 1) * sub; for (let i = 0; i <= n; i++) rows.push(c.map((q) => q.getPoint(i / n).y)); } else rows.push(...sec.map((s) => [s[0], s[1], s[2], s[3], s[4] ?? 2, s[5] ?? 0]));
  const P = [], I = [], uv = [], m = seg + 1; rows.forEach(([x, cy, h, w, p, cz], i) => { h = Math.max(h, 1e-4); w = Math.max(w, 1e-4); for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = 2 / Math.max(1.2, p); P.push(x, cy + h * Math.sign(s) * Math.abs(s) ** e, cz + w * Math.sign(c) * Math.abs(c) ** e); uv.push(i / (rows.length - 1), j / seg); } });
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * m + j, b = a + m; I.push(a, b, a + 1, a + 1, b, b + 1); }
  for (const [i, f] of [[0, 1], [rows.length - 1, 0]]) { const q = P.length / 3, r = rows[i]; P.push(r[0], r[1], r[5]); uv.push(0, 0); for (let j = 0; j < seg; j++) { const a = i * m + j; f ? I.push(q, a, a + 1) : I.push(q, a + 1, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i < rows.length; i++) { const a = i * m, b = a + seg, n = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(b, n.x, n.y, n.z); }
  return mat ? mesh(g, mat) : g;
}
export const tube = (pts, r, mat, { seg = 60, t = 0.5, rad = 14, closed = false } = {}) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => (Array.isArray(p) ? V(...p) : p)), closed, 'catmullrom', t), seg, r, rad, closed), mat);
export function rod(a, b, r, mat, r2 = r) { a = Array.isArray(a) ? V(...a) : a; b = Array.isArray(b) ? V(...b) : b; const m = mesh(new THREE.CylinderGeometry(r2, r, a.distanceTo(b), 24), mat); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return m; }
export const disc = (r, w, mat, axis = 'z', r2 = r) => { const m = mesh(new THREE.CylinderGeometry(r2, r, w, 56), mat); if (axis === 'z') m.rotation.x = Math.PI / 2; if (axis === 'x') m.rotation.z = Math.PI / 2; return m; };
export const turned = (pts, mat, { seg = 64, start = 0, len = Math.PI * 2 } = {}) => mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, start, len), mat);
export function plate(pts, depth, mat, { bevel = 0.01, curve = 24, holes = [] } = {}) { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); s.holes.push(...holes); const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: curve }); g.translate(0, 0, -depth / 2 + bevel); return mesh(g, mat); }
export function circlePath(x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; }
export function coil(a, b, r, turns, wire, mat) { const A = V(...a), B = V(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), L = d.length(), P = []; for (let i = 0; i <= turns * 14; i++) { const u = i / (turns * 14), w = u * turns * Math.PI * 2; P.push(V(Math.cos(w) * r, u * L, Math.sin(w) * r).applyQuaternion(q).add(A)); } return tube(P, wire, mat, { seg: turns * 20, rad: 8 }); }
