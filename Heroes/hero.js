// Channel heroes: load a hero folder, add the 3D extras (gamcha, glasses, belly, moustache volume) and named expressions.
// Works with the channel engine (lib3d/people.js). Copy a hero's model/ files to assets/rocketbox/web/<Hero>/ and this file next to the film.
//   await loadHeroes(['Hero_Seenu'], ['m_idle_neutral_01', 'm_walk_neutral_01']);
//   const h = hero('Hero_Seenu'); scene.add(h.group); h.pose([['m_walk_neutral_01', t]]); h.face('scared', 1);
import * as THREE from 'three';
import { loadPeople, actor } from '/lib3d/people.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const HEROES = {
  Hero_Seenu: { code: 'm001', extras: ['gamcha'], tache: 0.32 },
  Hero_Arjun: { code: 'm013', extras: ['glasses'], tache: 0.16, glasses: { color: 0x15171a, square: 0.62 } },
  Hero_Arun: { code: 'm013', extras: [], tache: 0 },
  Hero_SubbuMama: { code: 'm012', extras: ['glasses'], tache: 0.6, belly: 6.5, glasses: { color: 0x8a6a2c, square: 0.1, metal: true } },
};
// expressions = mixes of the model's ARKit face shapes (1 = the scan's full shape; a little over 1 reads better on a phone)
// LOCKED by the user (2026-12-26): he smiles with closed lips. No teeth in smile, happy, laugh or effort.
export const FACES = {
  neutral: {},
  smile: { LipCornerPuller: 0.95, MouthSmileLeft: 0.6, MouthSmileRight: 0.6, MouthPressLeft: 0.2, MouthPressRight: 0.2, CheekRaiser: 0.6, BrowOuterUpLeft: 0.25, BrowOuterUpRight: 0.25 },
  happy: { LipCornerPuller: 1.15, MouthSmileLeft: 0.75, MouthSmileRight: 0.75, MouthPressLeft: 0.25, MouthPressRight: 0.25, CheekRaiser: 0.9, BrowInnerUp: 0.25, BrowOuterUpLeft: 0.5, BrowOuterUpRight: 0.5 },
  laugh: { LipCornerPuller: 1.25, MouthSmileLeft: 1.0, MouthSmileRight: 1.0, MouthPressLeft: 0.3, MouthPressRight: 0.3, CheekRaiser: 1.0, EyeSquintLeft: 0.6, EyeSquintRight: 0.6, BrowInnerUp: 0.25, BrowOuterUpLeft: 0.6, BrowOuterUpRight: 0.6 },
  surprised: { JawOpen: 0.75, EyeWideLeft: 1.7, EyeWideRight: 1.7, BrowInnerUp: 1.5, BrowOuterUpLeft: 1.5, BrowOuterUpRight: 1.5, MouthFunnel: 0.4 },
  scared: { JawOpen: 0.42, EyeWideLeft: 1.7, EyeWideRight: 1.7, BrowInnerUp: 1.7, MouthStretchLeft: 1.4, MouthStretchRight: 1.4, MouthFrownLeft: 0.6, MouthFrownRight: 0.6, MouthLowerDownLeft: 0.5, MouthLowerDownRight: 0.5 },
  sad: { BrowInnerUp: 1.6, MouthFrownLeft: 1.4, MouthFrownRight: 1.4, MouthShrugLower: 0.7, EyeBlinkLeft: 0.32, EyeBlinkRight: 0.32, EyeLookDownLeft: 0.4, EyeLookDownRight: 0.4 },
  determined: { BrowDownLeft: 1.6, BrowDownRight: 1.6, EyeSquintLeft: 0.8, EyeSquintRight: 0.8, MouthPressLeft: 1, MouthPressRight: 1, NoseSneerLeft: 0.6, NoseSneerRight: 0.6 },
  effort: { BrowDownLeft: 1.5, BrowDownRight: 1.5, EyeSquintLeft: 1.4, EyeSquintRight: 1.4, MouthPressLeft: 0.7, MouthPressRight: 0.7, MouthFrownLeft: 0.8, MouthFrownRight: 0.8, NoseSneerLeft: 0.7, NoseSneerRight: 0.7 },
  thinking: { BrowDownLeft: 1, BrowOuterUpRight: 1.5, MouthLeft: 0.8, MouthPucker: 0.5, EyeLookUpLeft: 0.5, EyeLookUpRight: 0.5 },
};
const skinOf = (root) => { let m; root.traverse((o) => { if (o.isSkinnedMesh && !o.userData.extra) m ??= o; }); return m; };
const parts = {}; // hero -> shared extra geometry and materials

function clothTexture() { // red and white gamcha checks
  const c = document.createElement('canvas'); c.width = 128; c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#f0e4d2'; g.fillRect(0, 0, 128, 1024); g.globalAlpha = 0.72; g.fillStyle = '#a81c22';
  for (let y = 0; y < 1024; y += 16) g.fillRect(0, y, 128, 8); for (let x = 0; x < 128; x += 16) g.fillRect(x, 0, 8, 1024);
  g.globalAlpha = 1; g.fillStyle = '#8d1218'; for (const y of [20, 46, 960, 986]) g.fillRect(0, y, 128, 14); g.fillRect(0, 0, 7, 1024); g.fillRect(121, 0, 7, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function gamcha(a, m) { // a cloth strip laid on the body in its rest pose, then moved by the same bones as the shirt below it
  const toW = m.matrixWorld, inv = toW.clone().invert(), P = m.geometry.attributes.position, plain = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); plain.matrixWorld.copy(toW); plain.morphTargetInfluences = undefined;
  const pw = []; for (let i = 0; i < P.count; i++) pw.push(V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(toW));
  const nk = a.bones.Bip01_Neck.getWorldPosition(V(0, 0, 0)), y0 = nk.y, z0 = nk.z, half = [[0.085, -0.44, 0.0, 0, 0, 1], [0.088, -0.33, 0.0, 0, 0, 1], [0.09, -0.22, 0.0, 0, 0.05, 1], [0.089, -0.12, 0.0, 0.05, 0.3, 1], [0.088, -0.035, 0.03, 0.25, 1, 0.55], [0.083, 0.0, -0.02, 0.35, 1, -0.15], [0.06, 0.015, -0.05, 0.3, 0.8, -0.8], [0, 0.02, -0.06, 0, 0.55, -1]];
  const all = [...half.map((h) => [...h]), ...half.slice(0, -1).reverse().map(([x, y, z, dx, dy, dz]) => [-x, y, z, -dx, dy, dz])], cp = new THREE.CatmullRomCurve3(all.map((q) => V(q[0], y0 + q[1], z0 + q[2])), false, 'centripetal'), cd = new THREE.CatmullRomCurve3(all.map((q) => V(q[3], q[4], q[5]).normalize()), false, 'centripetal');
  const nu = 110, nv = 9, wide = 0.095, ray = new THREE.Raycaster(), grid = [], R = Math.random;
  for (let i = 0; i <= nu; i++) { const u = i / nu, c = cp.getPoint(u), d = cd.getPoint(u).normalize(), t = cp.getTangent(u), w = V(0, 0, 0).crossVectors(t, d).normalize(), row = []; const wd = wide * (1 - 0.32 * Math.exp(-(((u - 0.5) / 0.22) ** 2)));
    for (let j = 0; j <= nv; j++) { const s = j / nv - 0.5, p = c.clone().addScaledVector(w, s * wd); ray.set(p.clone().addScaledVector(d, 0.5), d.clone().negate()); const h = ray.intersectObject(plain, false)[0]; row.push({ p, d, r: h ? 0.5 - h.distance : null, f: 0.012 + 0.0045 * Math.cos(s * Math.PI * 5 + Math.sin(u * 22) * 0.6) + 0.004 * Math.sin(u * 46 + s * 3) }); } grid.push(row); }
  // holes take the neighbours' height; then the height is smoothed so it hangs like cloth
  for (let k = 0; k < 14; k++) for (const [i, row] of grid.entries()) for (const [j, q] of row.entries()) { const nb = [grid[i - 1]?.[j], grid[i + 1]?.[j], row[j - 1], row[j + 1]].filter((x) => x && x.r != null); if (!nb.length) continue; const m0 = nb.reduce((x, y) => x + y.r, 0) / nb.length; q.r = q.r == null ? m0 : Math.max(q.base ??= q.r, 0.35 * q.r + 0.65 * m0); }
  const pos = [], uv = [], idx = [], si = [], sw = [], SI = m.geometry.attributes.skinIndex, SW = m.geometry.attributes.skinWeight, lp = V(0, 0, 0);
  for (const [i, row] of grid.entries()) for (const [j, q] of row.entries()) { const w = q.p.clone().addScaledVector(q.d, (q.r ?? 0) + q.f); let b = 0, bd = 1e9; for (let k = 0; k < pw.length; k++) { const e = pw[k].distanceToSquared(w); if (e < bd) { bd = e; b = k; } }
    lp.copy(w).applyMatrix4(inv); pos.push(lp.x, lp.y, lp.z); uv.push(j / nv, i / nu); for (let k = 0; k < 4; k++) { si.push(SI.getComponent(b, k)); sw.push(SW.getComponent(b, k)); } if (i < nu && j < nv) { const A = i * (nv + 1) + j, B = A + nv + 1; idx.push(A, B, A + 1, B, B + 1, A + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
  return { geo: g, mat: new THREE.MeshStandardMaterial({ map: clothTexture(), roughness: 0.95, side: THREE.DoubleSide }) };
}
function glasses(a, m, o, side) { // built around the eyes, then fixed to the head bone
  const L = a.bones.Bip01_LEye ?? a.bones.Bip01_LEyeBlinkTop, Rr = a.bones.Bip01_REye ?? a.bones.Bip01_REyeBlinkTop, l = L.getWorldPosition(V(0, 0, 0)), r = Rr.getWorldPosition(V(0, 0, 0)), mid = l.clone().add(r).multiplyScalar(0.5), sx = Math.sign(l.x - r.x) || 1, ex = Math.abs(l.x - r.x) / 2, z = mid.z + (o.out ?? 0.036), y = mid.y - 0.003, G = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({ color: o.color, roughness: 0.28, metalness: o.metal ? 1 : 0, clearcoat: 1 }), lens = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.1, roughness: 0.03, metalness: 0, depthWrite: false, envMapIntensity: 1.6 }), rx = 0.0265, ry = o.square > 0.3 ? 0.0195 : 0.0215, th = o.metal ? 0.0011 : 0.0021;
  const rim = (cx) => { const pts = []; for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2, k = 1 - o.square * 0.62, c = Math.cos(t), s = Math.sin(t); const q = V(cx + rx * Math.sign(c) * Math.abs(c) ** k, y + ry * Math.sign(s) * Math.abs(s) ** k, 0); q.z = z - ((Math.abs(q.x - mid.x)) ** 2) * 2.2; pts.push(q); } return new THREE.CatmullRomCurve3(pts, true); };
  for (const s of [-1, 1]) { const cx = mid.x + s * ex, c = rim(cx); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, 96, th, 10, true), mat)); const sh = new THREE.Shape(c.getPoints(48).map((p) => new THREE.Vector2(p.x, p.y))), lg = new THREE.ShapeGeometry(sh, 1), lpz = lg.attributes.position; for (let i = 0; i < lpz.count; i++) lpz.setZ(i, z - ((Math.abs(lpz.getX(i) - mid.x)) ** 2) * 2.2); const lm = new THREE.Mesh(lg, lens); lm.userData.extra = true; G.add(lm);
    const hx = mid.x + s * (ex + rx), hz = z - (ex + rx) ** 2 * 2.2, at = (dy, dz) => V(mid.x + s * Math.max(side(y + dy, hz + dz) + 0.0025, 0.055), y + dy, hz + dz); G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(hx, y + 0.008, hz), at(0.009, -0.03), at(0.009, -0.05), at(0.008, -0.068), at(0.006, -0.085)]), 40, th, 8), mat)); }
  G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(mid.x - ex + rx * 0.97, y + 0.004, z - 0.0003), V(mid.x, y + 0.0085, z + 0.002), V(mid.x + ex - rx * 0.97, y + 0.004, z - 0.0003)]), 20, th, 8), mat));
  G.traverse((q) => { q.userData.extra = true; if (q.isMesh) q.castShadow = q.material === mat; }); return G;
}
async function maskAt(url) { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; return (u, v) => d[(Math.min(c.height - 1, Math.max(0, Math.floor((1 - v) * c.height))) * c.width + Math.min(c.width - 1, Math.max(0, Math.floor(u * c.width)))) * 4] / 255; }

export async function loadHeroes(ids, clips) {
  await loadPeople(ids.map((i) => [i, HEROES[i].code]), clips);
  for (const id of ids) {
    const H = HEROES[id], a = actor(id), m = skinOf(a.obj), g = m.geometry; a.group.updateMatrixWorld(true);
    // keep the ARKit shapes and three smile shapes (55 of 178): a third of the graphics memory
    const keep = Object.entries(m.morphTargetDictionary).filter(([k]) => /\.AK_\d+_|HB_07_MouthSmile|AU_12_LipCornerPuller|AU_06_CheekRaiser/.test(k)).sort((x, y) => x[1] - y[1]); H.shape = {}; keep.forEach(([k], i) => { H.shape[k.replace(/^.*(AK|HB|AU)_\d+_/, '')] = i; });
    for (const k of Object.keys(g.morphAttributes)) g.morphAttributes[k] = keep.map(([, i]) => g.morphAttributes[k][i]);
    const P = g.attributes.position, Nn = g.attributes.normal, uv = g.attributes.uv, inv = m.matrixWorld.clone().invert(), nm = new THREE.Matrix3().getNormalMatrix(m.matrixWorld), sc = 0.01, head = new Set(), ix = g.index, mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const gr of g.groups) if (mats[gr.materialIndex]?.name === 'head') for (let i = gr.start; i < gr.start + gr.count; i++) head.add(ix ? ix.getX(i) : i);
    const hair = await maskAt(`/assets/rocketbox/web/${id}/moustache_mask.png`), hp = [], sp = a.bones.Bip01_Spine1.getWorldPosition(V(0, 0, 0)), w = V(0, 0, 0), n = V(0, 0, 0); H.moved = 0;
    for (let i = 0; i < P.count; i++) { w.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); n.fromBufferAttribute(Nn, i).applyMatrix3(nm).normalize(); let d = 0;
      if (head.has(i)) hp.push(w.clone());
      if (head.has(i)) { const k = hair(uv.getX(i), uv.getY(i)); if (k > 0.05) { d = H.tache * k * sc; w.addScaledVector(n, d); H.moved++; } }
      else if (H.belly) { const k = Math.exp(-(((w.y - sp.y + 0.03) / 0.15) ** 2) - ((w.x / 0.17) ** 2)) * THREE.MathUtils.smoothstep(w.z, sp.z - 0.05, sp.z + 0.09) * (Math.abs(w.x) < 0.2 ? 1 : 0); d = H.belly * k * sc; w.z += d; w.x *= 1 + k * 0.1; }
      if (d) { w.applyMatrix4(inv); P.setXYZ(i, w.x, w.y, w.z); } }
    const cx = a.bones.Bip01_Head.getWorldPosition(V(0, 0, 0)).x; H.side = (y, z) => { let b = 0; for (const q of hp) if (Math.abs(q.y - y) < 0.012 && Math.abs(q.z - z) < 0.014) b = Math.max(b, Math.abs(q.x - cx)); return Math.min(b, 0.082); }; // half width of the head at a height and depth
    P.needsUpdate = true; if (H.belly) { const old = Nn.clone(); g.computeVertexNormals(); const N2 = g.attributes.normal; for (let i = 0; i < P.count; i++) { w.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); if (head.has(i) || Math.abs(w.y - sp.y) > 0.3 || Math.abs(w.x) > 0.17) N2.setXYZ(i, old.getX(i), old.getY(i), old.getZ(i)); } }
    parts[id] = { gamcha: H.extras.includes('gamcha') ? gamcha(a, m) : null };
  }
}
export function hero(id) {
  const H = HEROES[id], a = actor(id), m = skinOf(a.obj); a.group.updateMatrixWorld(true); m.morphTargetInfluences = new Array(Object.keys(H.shape).length).fill(0);
  if (parts[id].gamcha) { const s = new THREE.SkinnedMesh(parts[id].gamcha.geo, parts[id].gamcha.mat); s.userData.extra = true; s.castShadow = s.receiveShadow = true; s.frustumCulled = false; m.parent.add(s); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); s.updateMatrixWorld(true); s.bind(m.skeleton, m.bindMatrix); a.gamcha = s; }
  if (H.extras.includes('glasses')) { const G = glasses(a, m, H.glasses, H.side); a.group.add(G); G.updateMatrixWorld(true); a.bones.Bip01_Head.attach(G); a.glasses = G; }
  a.face = (name, k = 1, more = null) => { const F = { ...FACES[name] }; if (more) for (const [q, v] of Object.entries(more)) F[q] = (F[q] ?? 0) + v / Math.max(k, 1e-6); m.morphTargetInfluences.fill(0); for (const [q, v] of Object.entries(F)) if (H.shape[q] != null) m.morphTargetInfluences[H.shape[q]] = Math.min(1.8, v * k); return a; };
  a.blink = (k) => { for (const q of ['EyeBlinkLeft', 'EyeBlinkRight']) m.morphTargetInfluences[H.shape[q]] = Math.max(m.morphTargetInfluences[H.shape[q]], k); return a; };
  a.skin = m; return a;
}
