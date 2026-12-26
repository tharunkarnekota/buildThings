// Arun rides: hips on the saddle, both feet on the pedals, both hands round the grips.
import * as THREE from 'three';
import { nudge } from '/lib3d/people.js';
import { grip, place, palmPoint } from '/lib3d/hand.js';
import { SADDLE, GRIP, pedal } from './machine.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), q = new THREE.Quaternion(), qw = new THREE.Quaternion(), qp = new THREE.Quaternion();
const wp = (b) => b.getWorldPosition(V(0, 0, 0));
function turn(b, dq) { b.getWorldQuaternion(qw); b.parent.getWorldQuaternion(qp); qw.premultiply(dq); b.quaternion.copy(qp.invert().multiply(qw)); b.updateMatrixWorld(true); }
const aim = (b, from, to) => turn(b, q.setFromUnitVectors(from.normalize(), to.normalize()));
function leg(a, s, ankle, pole) { const th = a.bones[`Bip01_${s}_Thigh`], ca = a.bones[`Bip01_${s}_Calf`], ft = a.bones[`Bip01_${s}_Foot`], S = wp(th), K = wp(ca), F = wp(ft), l1 = S.distanceTo(K), l2 = K.distanceTo(F), d = ankle.clone().sub(S), full = l1 + l2, L = Math.min(d.length(), full * 0.997); a.stretch = Math.max(a.stretch, d.length() / full); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), knee = S.clone().addScaledVector(d, x).addScaledVector(pp, h), end = S.clone().addScaledVector(d, L);
  aim(th, K.sub(S), knee.clone().sub(S)); const K2 = wp(ca); aim(ca, wp(ft).sub(K2), end.sub(K2)); }
// gives a man (engine/man.js) the ride() move
export function addRide(a) {
  a.group.position.set(0, 0, 0); a.group.quaternion.identity(); a.group.rotation.y = Math.PI / 2; a.pose([['m_idle_neutral_01', 0]]); a.group.updateMatrixWorld(true); 
  const rest = {}; for (const s of ['L', 'R']) { const f = a.bones[`Bip01_${s}_Foot`], F = wp(f), T = wp(a.bones[`Bip01_${s}_Toe0`]), d = T.clone().sub(F); d.y = 0; const yaw = Math.atan2(-d.z, d.x); rest[s] = { q: f.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromAxisAngle(Y, -yaw)), h: F.y, ball: d.length() }; }
  // o: th crank angle, t time, look [yaw, pitch] of the head, twist of the body, face [name, amount, extra], blink
  a.ride = ({ th, t, look = [0, 0], twist = 0, face = ['determined', 0.6], blink = 0, lean = 0.36, fist = 0, shake = 0, raise = 0, free = {} }) => {
    a.stretch = 0; a.pose([['m_idle_neutral_01', t]]); a.group.position.set(0, 0, 0); a.group.quaternion.setFromAxisAngle(Y, Math.PI / 2); a.group.updateMatrixWorld(true); const N = (b, ax, v) => { nudge(a, 'Bip01_' + b, ax, v); a.group.updateMatrixWorld(true); }, sw = Math.cos(th);
    N('Pelvis', Z, -lean * 0.4); N('Pelvis', X, 0.035 * sw); N('Spine', Z, -lean * 0.25); N('Spine', X, -0.03 * sw); N('Spine1', Z, -lean * 0.25); N('Spine2', Z, -lean * 0.1); N('Spine1', Y, twist * 0.45); N('Spine2', Y, twist * 0.55); N('Spine2', X, -0.02 * sw);
    N('Neck', Z, lean * 0.4 + look[1] * 0.4); N('Head', Z, lean * 0.4 + look[1] * 0.6); N('Neck', Y, look[0] * 0.45); N('Head', Y, look[0] * 0.55); N('Head', X, 0.02 * sw);
    const hip = wp(a.bones.Bip01_L_Thigh).lerp(wp(a.bones.Bip01_R_Thigh), 0.5); a.group.position.set(SADDLE.x + 0.005 + 0.16 * raise - hip.x, SADDLE.y + 0.085 + 0.13 * raise + 0.004 * Math.cos(2 * th) - hip.y, 0.008 * sw - hip.z); a.group.updateMatrixWorld(true);
    for (const s of ['L', 'R']) { const p = pedal(th, s), an = s === 'R' ? th : th + Math.PI, e = 0.16 + 0.2 * Math.cos(an - 2.2), r = rest[s], z = s === 'R' ? 1 : -1, off = V(-r.ball, r.h + 0.013, 0).applyAxisAngle(Z, -e); leg(a, s, p.clone().add(off), V(1, 0.35, z * 0.12)); const f = a.bones[`Bip01_${s}_Foot`]; f.parent.getWorldQuaternion(qp); f.quaternion.copy(qp.invert().multiply(new THREE.Quaternion().setFromAxisAngle(Y, -z * 0.06)).multiply(new THREE.Quaternion().setFromAxisAngle(Z, -e)).multiply(r.q)); f.updateMatrixWorld(true); }
    for (const s of ['L', 'R']) { const z = s === 'R' ? 1 : -1; if (free[s]) continue; grip(a, s, 0.92); const bar = V(-0.31, 0.0, z).normalize(), fwd = V(1, -0.42, z * 0.31).normalize(), palm = V(-0.42, -1, -z * 0.13); void bar; if (s === 'R' && fist > 0.001) { const f = fist, sh = wp(a.bones.Bip01_R_UpperArm), up = V(sh.x + 0.05, sh.y + 0.15 + 0.05 * shake, sh.z + 0.36), at = GRIP.R.clone().lerp(up, f).add(V(0.10 * Math.sin(Math.PI * f), 0, 0.10 * Math.sin(Math.PI * f))); place(a, s, at, { fwd: fwd.clone().lerp(V(-0.1, 1, -0.12), f).normalize(), palm: palm.clone().normalize().lerp(V(-0.45, 0, -0.9), f).normalize(), pole: V(-0.35, -1, 0.55).lerp(V(-0.15, -1, 0.5), f), point: () => palmPoint(a, s, 0.078, 0.024) }); continue; } place(a, s, GRIP[s], { fwd, palm, pole: V(-0.35, -1, z * 0.55), point: () => palmPoint(a, s, 0.078, 0.024) }); }
    a.face(face[0], face[1], face[2]); if (blink) a.blink(blink); a.group.updateMatrixWorld(true); return a;
  };
  return a;
}
