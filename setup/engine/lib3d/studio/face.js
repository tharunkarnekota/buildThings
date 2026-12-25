// Things on a face: a map of the skin, sweat and tears that run down it, fire or breath that leaves the mouth.
import { THREE, mesh, rng, lerp, clamp } from './lib.js';
import { V, dots } from './look.js';
const E = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3();
// call once, while the person stands in a neutral pose. at(az, h) = spot on the skin in world space; az 0 = front, + = person's left; h in metres from the middle of the head
export function faceMap(M, { n = 36, m = 34, a1 = 1.7, h0 = -0.13, h1 = 0.15 } = {}) {
  M.a.group.updateMatrixWorld(true); const head = M.a.bones.Bip01_Head, { f, up } = M.faceDir(), c = M.head(), side = V(0, 0, 0).crossVectors(up, f).normalize(), P = [];
  M.a.obj.traverse((o) => { if (!o.isSkinnedMesh) return; const q = o.geometry.attributes.position, I = o.geometry.index, W = []; for (let i = 0; i < q.count; i++) W.push(o.getVertexPosition(i, V(0, 0, 0)).applyMatrix4(o.matrixWorld)); const N = I ? I.count : q.count; for (let i = 0; i < N; i += 3) { const t = [0, 1, 2].map((k) => W[I ? I.getX(i + k) : i + k]); if (t[0].distanceTo(c) < 0.24) for (const v of t) P.push(v.x, v.y, v.z); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const skin = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), R = new THREE.Raycaster(), L = [], D = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const az = lerp(-a1, a1, i / n), h = lerp(h0, h1, j / m), d = f.clone().multiplyScalar(Math.cos(az)).addScaledVector(side, Math.sin(az)), o = c.clone().addScaledVector(up, h).addScaledVector(d, 0.4); R.set(o, d.clone().negate()); const x = R.intersectObject(skin)[0]; L.push(head.worldToLocal((x ? x.point : c.clone().addScaledVector(up, h).addScaledVector(d, 0.09)).clone())); D.push(head.worldToLocal(head.getWorldPosition(V(0, 0, 0)).add(d))); }
  const lz = head.worldToLocal(head.getWorldPosition(V(0, 0, 0)));
  const pick = (A, az, h) => { const x = clamp((az + a1) / (2 * a1)) * n, y = clamp((h - h0) / (h1 - h0)) * m, i = Math.min(n - 1, Math.floor(x)), j = Math.min(m - 1, Math.floor(y)), u = x - i, v = y - j, w = n + 1; return A[j * w + i].clone().multiplyScalar((1 - u) * (1 - v)).addScaledVector(A[j * w + i + 1], u * (1 - v)).addScaledVector(A[(j + 1) * w + i], (1 - u) * v).addScaledVector(A[(j + 1) * w + i + 1], u * v); };
  return { at: (az, h, out = 0) => { const p = head.localToWorld(pick(L, az, h)); return out ? p.addScaledVector(dir(az, h), out) : p; }, dir: (az, h) => dir(az, h) };
  function dir(az, h) { return head.localToWorld(pick(D, az, h)).sub(head.localToWorld(lz.clone())).normalize(); }
}
const WET = () => new THREE.MeshPhysicalMaterial({ color: 0xbfd4e0, transparent: true, opacity: 0.24, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.7, depthWrite: false });
// sweat beads on the forehead, temples and cheeks; some of them run down
export function sweat(map, { n = 150, seed = 3, size = 0.0021 } = {}) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), WET(), n); im.frustumCulled = false; im.castShadow = false; const r = rng(seed), S = Array.from({ length: n }, () => [r(), r(), r(), r()]);
  return { g: im, set(t, k) { im.visible = k > 0.01; if (!im.visible) return; for (let i = 0; i < n; i++) { const [a, b, c, e] = S[i], run = e > 0.6, side = a < 0.5 ? -1 : 1; let az, h, s = size * (0.5 + 0.8 * c), long = 1; const on = clamp((k - b * 0.8) * 5); if (run) { const u = (c + t * (0.10 + 0.12 * b)) % 1; az = side * lerp(0.45, 1.05, a < 0.5 ? a * 2 : (a - 0.5) * 2) + 0.05 * Math.sin(u * 9 + i); h = lerp(0.075, -0.07, u); s *= 1.15 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.04)) ** 0.5; long = 1.7; } else if (i % 4 === 3) { az = side * lerp(0.55, 1.0, c); h = lerp(-0.045, 0.0, b); } else { az = lerp(-0.85, 0.85, a); h = lerp(0.045, 0.082, b); }
    const p = map.at(az, h, 0.0006), d = map.dir(az, h); _q.setFromUnitVectors(E.set(0, 0, 1), d); _m.compose(p, _q, _s.set(s, s * long, s * 0.6).multiplyScalar(Math.max(0.001, on))); im.setMatrixAt(i, _m); } im.instanceMatrix.needsUpdate = true; } };
}
// drops that run along given lines: path = [[az, h], ...]
export function tears(map, paths, { per = 5, size = 0.0032, speed = 0.35 } = {}) {
  const n = paths.length * per, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), WET(), n); im.frustumCulled = false; im.castShadow = false;
  return { g: im, set(t, k) { im.visible = k > 0.01; if (!im.visible) return; for (let i = 0; i < n; i++) { const P = paths[i % paths.length], u = (Math.floor(i / paths.length) / per + t * speed + (i % paths.length) * 0.13) % 1, x = u * (P.length - 1), j = Math.min(P.length - 2, Math.floor(x)), az = lerp(P[j][0], P[j + 1][0], x - j), h = lerp(P[j][1], P[j + 1][1], x - j), s = size * k * (0.6 + 0.5 * Math.sin(Math.PI * u)); _q.setFromUnitVectors(E.set(0, 0, 1), map.dir(az, h)); _m.compose(map.at(az, h, 0.0008), _q, _s.set(s, s * 1.7, s * 0.6)); im.setMatrixAt(i, _m); } im.instanceMatrix.needsUpdate = true; } };
}
// stream from the mouth: kind 'fire' or 'breath'. set(t, amount, from, direction, length)
export function blow({ kind = 'fire', n = 240, seed = 2 } = {}) {
  const fire = kind === 'fire', o = dots(n, { add: fire, color: fire ? 0xffffff : 0xf2f7ff }), r = rng(seed), S = Array.from({ length: n }, () => [r(), r(), r(), r()]), c0 = new THREE.Color(0xfff2b0), c1 = new THREE.Color(0xff8a18), c2 = new THREE.Color(0xd02a08), c = new THREE.Color();
  return { g: o.o, set(t, k, p, d, L = 0.35, { wide = 0.3, size = 0.05, rise = 0.25, speed = 1.3, alpha = fire ? 0.4 : 0.13, from = 0 } = {}) { o.set((i) => { const [a, b, e, f] = S[i], u0 = (a + t * speed * (0.7 + 0.6 * b)) % 1, u = lerp(from, 1, u0), w = wide * L * u; if (fire) u < 0.35 ? c.copy(c0).lerp(c1, u / 0.35) : c.copy(c1).lerp(c2, (u - 0.35) / 0.65); const l = L * u * (0.75 + 0.5 * f) * (0.5 + 0.5 * k); return [p.x + d.x * l + (b - 0.5) * 2 * w + 0.1 * w * Math.sin(t * 9 + i), p.y + d.y * l + rise * L * u * u + (e - 0.5) * 1.6 * w, p.z + d.z * l + (f - 0.5) * 2 * w, size * (fire ? 0.7 + 1.1 * Math.sin(Math.PI * Math.min(1, u * 1.1)) : 0.35 + 2.4 * u), alpha * Math.min(1, u0 * 8) * (1 - u0) ** 0.8, fire ? `#${c.getHexString()}` : undefined]; }, k); } };
}
