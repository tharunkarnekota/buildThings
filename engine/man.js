// Arun's body control: any clip as a base, then lean, crouch, planted feet and exact hands. He faces +Z at yaw 0.
import * as THREE from 'three';
import { nudge } from '/lib3d/people.js';
import { grip, place, palmPoint, rememberHands } from '/lib3d/hand.js';
import { hero } from '/hero.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const Y = V(0, 1, 0), qw = new THREE.Quaternion(), qp = new THREE.Quaternion(), qd = new THREE.Quaternion();
export const wp = (b) => b.getWorldPosition(V());
function turn(b, dq) { b.getWorldQuaternion(qw); b.parent.getWorldQuaternion(qp); qw.premultiply(dq); b.quaternion.copy(qp.invert().multiply(qw)); b.updateMatrixWorld(true); }
const aim = (b, from, to) => turn(b, qd.setFromUnitVectors(from.normalize(), to.normalize()));
export function leg(a, s, ankle, pole) { const th = a.bones[`Bip01_${s}_Thigh`], ca = a.bones[`Bip01_${s}_Calf`], ft = a.bones[`Bip01_${s}_Foot`], S = wp(th), K = wp(ca), F = wp(ft), l1 = S.distanceTo(K), l2 = K.distanceTo(F), d = ankle.clone().sub(S), full = l1 + l2, L = Math.min(d.length(), full * 0.997); a.stretch = Math.max(a.stretch || 0, d.length() / full); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), knee = S.clone().addScaledVector(d, x).addScaledVector(pp, h), end = S.clone().addScaledVector(d, L);
  aim(th, K.sub(S), knee.clone().sub(S)); const K2 = wp(ca); aim(ca, wp(ft).sub(K2), end.sub(K2)); }
export function makeMan() {
  const a = hero('Hero_Arun'); a.group.rotation.y = 0; a.pose([['m_idle_neutral_01', 0]]); a.group.updateMatrixWorld(true); rememberHands(a);
  const rest = {}; for (const s of ['L', 'R']) { const f = a.bones[`Bip01_${s}_Foot`], F = wp(f), T = wp(a.bones[`Bip01_${s}_Toe0`]), d = T.clone().sub(F); d.y = 0; const yaw = Math.atan2(d.x, d.z); rest[s] = { q: f.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromAxisAngle(Y, -yaw)), h: F.y, ball: d.length() }; } a.rest = rest;
  a.hipH = wp(a.bones.Bip01_L_Thigh).lerp(wp(a.bones.Bip01_R_Thigh), 0.5).y;
  const foot = (s, yaw, pitch = 0) => { const f = a.bones[`Bip01_${s}_Foot`]; f.parent.getWorldQuaternion(qp); const ax = V(Math.cos(yaw), 0, -Math.sin(yaw)); f.quaternion.copy(qp.invert().multiply(new THREE.Quaternion().setFromAxisAngle(ax, pitch)).multiply(new THREE.Quaternion().setFromAxisAngle(Y, yaw)).multiply(rest[s].q)); f.updateMatrixWorld(true); };
  // hand shapes, as directions relative to the body: f forward, o outward (that hand's own side), u up
  const SH = { bar: [[1, -0.42, 0.31], [-0.42, -1, -0.13], [-0.35, -1, 0.55]], rope: [[0.95, 0.05, -0.25], [-0.1, 0, -1], [-0.2, -1, 0.5]], carry: [[0.12, -1, 0], [0, 0, -1], [-0.7, -0.2, 0.6]], under: [[1, 0.05, -0.1], [0, 1, -0.15], [-0.3, -1, 0.4]], side: [[1, 0.0, -0.1], [0, 0, -1], [-0.3, -0.8, 0.8]], over: [[0.9, -0.3, -0.2], [0, -1, 0], [-0.2, -0.6, 0.9]], up: [[0.1, 1, 0], [1, 0, -0.3], [0.1, -0.6, 1]], push: [[0.1, 1, 0], [1, -0.05, 0], [-0.2, -1, 0.5]], fist: [[-0.1, 1, -0.12], [-0.35, 0, -0.9], [-0.15, -1, 0.5]] };
  a.act = (o = {}) => {
    const { clip = 'm_idle_neutral_01', t = 0, layers = null, at = [0, 0, 0], yaw = 0, drop = 0, hip = null, lean = 0, side = 0, twist = 0, look = [0, 0], feet = null, hands = {}, face = ['neutral', 1], blink = 0, tilt = null, wide = 0 } = o;
    const X = V(Math.cos(yaw), 0, -Math.sin(yaw)), F = V(Math.sin(yaw), 0, Math.cos(yaw)); a.stretch = 0;
    a.group.quaternion.setFromAxisAngle(Y, yaw); a.group.position.set(...at); a.pose(layers || [[clip, t]]); a.group.updateMatrixWorld(true);
    const an = {}; for (const s of ['L', 'R']) an[s] = wp(a.bones[`Bip01_${s}_Foot`]); const up = () => a.group.updateMatrixWorld(true), N = (b, ax, v) => { if (!v) return; nudge(a, 'Bip01_' + b, ax, v); up(); };
    N('Pelvis', X, lean * 0.25); N('Spine', X, lean * 0.3); N('Spine1', X, lean * 0.25); N('Spine2', X, lean * 0.2); N('Spine', F, side * 0.4); N('Spine1', F, side * 0.4); N('Spine1', Y, twist * 0.45); N('Spine2', Y, twist * 0.55);
    N('Neck', X, -lean * 0.3 + look[1] * 0.4); N('Head', X, -lean * 0.3 + look[1] * 0.6); N('Neck', Y, look[0] * 0.45); N('Head', Y, look[0] * 0.55);
    if (hip) { const h = wp(a.bones.Bip01_L_Thigh).lerp(wp(a.bones.Bip01_R_Thigh), 0.5); a.group.position.add(V(...hip).sub(h)); } else if (drop) a.group.position.y -= drop; up();
    if (drop || feet || hip) for (const s of ['L', 'R']) { const out = X.clone().multiplyScalar(s === 'L' ? 1 : -1), f = feet?.[s]; let T, y = yaw, p = 0; if (f) { T = V(f[0], f[1] + rest[s].h, f[2]); y = f[3] ?? yaw; p = f[4] ?? 0; } else T = an[s].clone().addScaledVector(out, wide); leg(a, s, T, F.clone().multiplyScalar(f?.[5] ?? 1).addScaledVector(Y, 0.3).addScaledVector(out, 0.25)); if (f || drop) foot(s, y + (s === 'L' ? 0.12 : -0.12), p); }
    for (const s of ['L', 'R']) { const h = hands[s]; if (!h) continue; const out = X.clone().multiplyScalar(s === 'L' ? 1 : -1), D = (v) => (v.isVector3 ? v.clone() : F.clone().multiplyScalar(v[0]).addScaledVector(Y, v[1]).addScaledVector(out, v[2])).normalize(), k = SH[h.as || 'rope']; const g = h.g ?? 0.9; if (g > 0.01) grip(a, s, g); const w = h.w ?? 1; let p = Array.isArray(h.p) ? V(...h.p) : h.p; if (h.rel) p = wp(a.bones[`Bip01_${s}_UpperArm`]).add(F.clone().multiplyScalar(h.rel[0])).addScaledVector(Y, h.rel[1]).addScaledVector(out, h.rel[2]);
      const pt = () => palmPoint(a, s, h.along ?? 0.078, h.out ?? 0.024); if (w < 1) p = pt().lerp(p, w); place(a, s, p, { fwd: D(h.fwd || k[0]), palm: D(h.palm || k[1]), pole: D(h.pole || k[2]), point: pt }); }
    a.face(face[0], face[1] ?? 1, face[2]); if (blink) a.blink(blink);
    if (tilt) { const P = V(...tilt.at), qq = new THREE.Quaternion().setFromAxisAngle(V(...tilt.ax).normalize(), tilt.a); a.group.position.sub(P).applyQuaternion(qq).add(P); a.group.quaternion.premultiply(qq); }
    up(); return a;
  };
  a.headPos = () => wp(a.bones.Bip01_Head); a.gripAt = (s) => palmPoint(a, s, 0.078, 0.024);
  return a;
}
export const blinkAt = (t, ...c) => Math.max(0, ...c.map((q) => 1 - Math.abs(t - q) / 0.08));
