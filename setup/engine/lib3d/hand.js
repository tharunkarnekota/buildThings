// Exact hand control for Rocketbox people: point a finger at a spot, hold a thing, curl fingers. Works for both hands.
import * as THREE from 'three';
import { reach, boneWorld, nudge } from './people.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const bw = (a, n) => boneWorld(a, 'Bip01_' + n).clone();

// wrist position and three directions: fwd (wrist to knuckles), palm (out of the palm), across (index to little finger)
export function handFrame(act, side) {
  const W = bw(act, side + '_Hand'), I = bw(act, side + '_Finger1'), P = bw(act, side + '_Finger4');
  const fwd = I.clone().add(P).multiplyScalar(0.5).sub(W).normalize();
  const across = P.sub(I); across.addScaledVector(fwd, -across.dot(fwd)).normalize();
  const palm = V().crossVectors(fwd, across).multiplyScalar(side === 'R' ? 1 : -1);
  return { W, fwd, palm, across };
}
const basis = (f, p) => { const x = f.clone().normalize(), y = p.clone().addScaledVector(x, -p.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y))); };
const _w = new THREE.Quaternion(), _p = new THREE.Quaternion();
function turn(b, q) { b.getWorldQuaternion(_w); b.parent.getWorldQuaternion(_p); _w.premultiply(q); b.quaternion.copy(_p.invert().multiply(_w)); b.updateMatrixWorld(true); }
export function orient(act, side, fwd, palm) {
  const F = handFrame(act, side); turn(act.bones[`Bip01_${side}_Hand`], basis(fwd, palm).multiply(basis(F.fwd, F.palm).invert()));
}
// bend finger f (0 thumb .. 4 little) by the three joint angles; positive closes the hand
export function curl(act, side, f, angles) {
  const { fwd, palm, across } = handFrame(act, side);
  const ax = f === 0 ? V().crossVectors(fwd, palm).lerp(palm.clone().multiplyScalar(side === 'R' ? -1 : 1), 0.55).normalize() : V().crossVectors(fwd, palm).normalize();
  ['', '1', '2'].forEach((j, i) => { if (angles[i]) { nudge(act, `Bip01_${side}_Finger${f}${j}`, ax, angles[i]); act.bones[`Bip01_${side}_Finger${f}${j}`].updateMatrixWorld(true); } });
}
export const tipOf = (act, side, f = 1) => { const a = bw(act, `${side}_Finger${f}1`), b = bw(act, `${side}_Finger${f}2`); return b.clone().addScaledVector(b.clone().sub(a), 0.95); };
export const palmPoint = (act, side, along = 0.085, out = 0.035) => { const F = handFrame(act, side); return F.W.clone().addScaledVector(F.fwd, along).addScaledVector(F.palm, out); };

// bend finger f so that its tip goes to a spot (used for the thumb: onto a pen, a phone edge, a dumbbell handle)
export function tipTo(act, side, f, target, joints = ['1', ''], iters = 6, most = 1.1) {
  const turned = {};
  for (let i = 0; i < iters; i++) for (const j of joints) {
    const bone = act.bones[`Bip01_${side}_Finger${f}${j}`], o = bone.getWorldPosition(V()), a = tipOf(act, side, f).sub(o).normalize(), c = target.clone().sub(o).normalize(), ang = a.angleTo(c), left = most - (turned[j] || 0);
    if (ang < 1e-3 || left <= 0) continue; const k = Math.min(1, left / ang); turned[j] = (turned[j] || 0) + ang * k;
    turn(bone, new THREE.Quaternion().setFromAxisAngle(V().crossVectors(a, c).normalize(), ang * k));
  }
}
// share the turn of the wrist with the forearm so the skin does not twist like a sweet wrapper
function twist(act, side, fwd, palm, share) {
  const h = act.bones[`Bip01_${side}_Hand`], fa = act.bones[`Bip01_${side}_Forearm`]; act.handRest ||= {}; const rest = act.handRest[side]; if (!rest) return;
  const keep = h.quaternion.clone(); h.quaternion.copy(rest); h.updateMatrixWorld(true); const nat = handFrame(act, side).palm; h.quaternion.copy(keep); h.updateMatrixWorld(true);
  const ax = bw(act, side + '_Hand').sub(bw(act, side + '_Forearm')).normalize(), flat = (v) => v.clone().addScaledVector(ax, -v.dot(ax)).normalize();
  const a = flat(nat), b = flat(palm), ang = Math.atan2(V().crossVectors(a, b).dot(ax), a.dot(b));
  turn(fa, new THREE.Quaternion().setFromAxisAngle(ax, ang * share)); orient(act, side, fwd, palm);
}
// put `point()` of the hand exactly on `target`, with the hand turned as asked. Call after pose() and after curling fingers.
export function place(act, side, target, { fwd, palm, pole, point = () => tipOf(act, side, 1), share = 0.55 }) {
  for (let i = 0; i < 4; i++) {
    orient(act, side, fwd, palm); const W = bw(act, side + '_Hand'), off = point().sub(W);
    reach(act, side, target.clone().sub(off), 1, 10, pole);
  }
  orient(act, side, fwd, palm); twist(act, side, fwd, palm, share);
}
// keep fingers 1..4 behind a flat thing (a phone held in the hand): lean back any finger that would poke through it.
// `o` is a point on the back face, `n` its direction towards the viewer, `gap` about half a finger
export function keepBehind(act, side, o, n, gap = 0.009) {
  const deep = (p) => p.clone().sub(o).dot(n) + gap;
  for (const f of [1, 2, 3, 4]) for (const [j, seen] of [['', [1, 2, 3]], ['1', [2, 3]], ['2', [3]]]) for (let i = 0; i < 14; i++) {
    const pts = [null, bw(act, `${side}_Finger${f}1`), bw(act, `${side}_Finger${f}2`), tipOf(act, side, f)]; if (Math.max(...seen.map((q) => deep(pts[q]))) <= 0) break;
    curl(act, side, f, ['', '1', '2'].map((x) => (x === j ? -0.07 : 0)));
  }
}
// remember how the hand sits on the arm in the plain pose (call once, right after the first pose())
export function rememberHands(act) { act.handRest = {}; for (const s of ['L', 'R']) act.handRest[s] = act.bones[`Bip01_${s}_Hand`].quaternion.clone(); }
export const FIST = [1.25, 1.45, 0.8];
export function pointing(act, side, k = 1) { for (const f of [2, 3, 4]) curl(act, side, f, FIST.map((a) => a * k * (f === 2 ? 0.92 : 1))); curl(act, side, 1, [0.12, 0.22, 0.18]); const F = handFrame(act, side); tipTo(act, side, 0, bw(act, `${side}_Finger22`).addScaledVector(F.across, -0.012).addScaledVector(F.palm, 0.004)); }
export function grip(act, side, k = 1) { for (const f of [1, 2, 3, 4]) curl(act, side, f, [1.15 * k, 1.3 * k, 0.7 * k]); const F = handFrame(act, side); tipTo(act, side, 0, bw(act, `${side}_Finger12`).addScaledVector(F.palm, 0.012).addScaledVector(F.across, 0.006)); }
