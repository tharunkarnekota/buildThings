// People for films: a Rocketbox person whose arms are posed by directions, who can sweat, glow or turn to glass.
import { THREE, clamp, lerp, rng } from './lib.js';
import { V } from './look.js';
import { actor, nudge, boneWorld, reach, bakePose } from '/lib3d/people.js';
import { curl, grip, place, palmPoint, handFrame, rememberHands, tipTo, tipOf, pointing, orient } from '/lib3d/hand.js';
import { recolour } from '/lib3d/skin.js';
export { curl, grip, place, palmPoint, handFrame, tipTo, tipOf, pointing, boneWorld };

export const INDIAN = { tone: [0.8, 0.77, 0.75], hair: 0.45, eyes: [0.75, 0.45, 0.28] };
// recolour an avatar once; use the result for every copy
export async function dresser(dir, code, opt = INDIAN) {
  const m = actor(dir), mats = []; await recolour(m, dir, code, opt); m.obj.traverse((o) => { if (o.isMesh) mats.push(o.material); });
  return (act) => { let i = 0; act.obj.traverse((o) => { if (o.isMesh) o.material = mats[i++]; }); };
}
// many still people of one kind: spots = [[x, y, z, turn, size], ...]. pose = [clip, time] or layers
export function crowd(dir, dress, pose, spots, tweak = null) {
  const b = bakePose(dir, Array.isArray(pose[0]) ? pose : [pose], { dress, tweak }), im = new THREE.InstancedMesh(b.geo, b.mats, spots.length), o = new THREE.Object3D(); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
  spots.forEach(([x, y, z, ry = 0, s = 1], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); return im;
}
export function human(dir, dress, { idle = 'm_idle_neutral_01' } = {}) {
  const a = actor(dir); dress?.(a); a.pose([[idle, 0]]); rememberHands(a);
  const U = { uGhost: { value: 0 }, uGC: { value: new THREE.Color(0x6fc0ff) }, uSpot: { value: new THREE.Vector4(0, 0, 0, 0.1) }, uSpotK: { value: 0 }, uSpotC: { value: new THREE.Color(0xff3020) }, uTint: { value: new THREE.Color(1, 1, 1) }, uPress: { value: new THREE.Vector4(0, 0, 0, 0.1) }, uPD: { value: new THREE.Vector3(0, 0, 0) }, uPuff: { value: 0 } }, mats = new Map();
  const fit = (m) => {
    if (mats.has(m)) return mats.get(m); const n = m.clone();
    n.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, U);
      if (m.name === 'body') sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + objectNormal * uPuff;');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPuff; varying vec3 vWP; uniform vec4 uPress; uniform vec3 uPD;').replace('#include <project_vertex>', ' if (dot(uPD, uPD) > 0.0) { vec3 wq = (modelMatrix * vec4(transformed, 1.0)).xyz; float qk = 1.0 - smoothstep(0.0, uPress.w, distance(wq, uPress.xyz)); transformed += (inverse(modelMatrix) * vec4(uPD * qk, 0.0)).xyz; }\n#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uGhost, uSpotK; uniform vec3 uGC, uSpotC, uTint; uniform vec4 uSpot;').replace('#include <opaque_fragment>', `
        float rF = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 1.9), sp = smoothstep(uSpot.w, uSpot.w * 0.15, distance(vWP, uSpot.xyz)) * uSpotK;
        outgoingLight *= uTint; outgoingLight = mix(outgoingLight, outgoingLight * 0.45 + uSpotC * (0.5 + 0.5 * rF), sp * 0.85);
        outgoingLight = mix(outgoingLight, uGC * (0.35 + 1.5 * rF) + uSpotC * sp, uGhost); diffuseColor.a *= mix(1.0, 0.07 + 0.8 * rF + 0.5 * sp, uGhost);
        #include <opaque_fragment>`);
    }; n.customProgramCacheKey = () => 'human' + (m.roughness < 0.7 ? 'h' : m.roughness === 0.75 ? 'o' : 'b'); mats.set(m, n); return n;
  };
  a.group.updateMatrixWorld(true); const headRest = a.bones.Bip01_Head.getWorldQuaternion(new THREE.Quaternion()).invert();
  a.obj.traverse((o) => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map(fit) : fit(o.material); o.renderOrder = 3; } });
  const bw = (n) => boneWorld(a, 'Bip01_' + n).clone(), turn = (v) => v.applyQuaternion(a.group.getWorldQuaternion(new THREE.Quaternion()));
  const M = {
    a, g: a.group, bw, dir: (x, y, z) => turn(V(x, y, z)), U,
    into(sc) { if (a.group.parent !== sc) sc.add(a.group); a.group.visible = true; return M; },
    stand(x, y, z, ry = 0, rx = 0, rz = 0) { a.group.position.set(x, y, z); a.group.rotation.set(rx, ry, rz); return M; },
    pose(clip, t = 0) { a.pose(Array.isArray(clip) ? clip : [[clip, t]]); return M; },
    ghost(k, color = 0x6fc0ff) { U.uGhost.value = k; U.uGC.value.set(color); for (const [m, n] of mats) { const tr = k > 0.01; if (m.roughness !== 0.75 && n.transparent !== tr) { n.transparent = tr; n.needsUpdate = true; } if (m.roughness === 0.75) n.opacity = 1 - k; } a.obj.traverse((o) => { if (o.isMesh) o.castShadow = k < 0.5; }); return M; },
    spot(p, r, k, color = 0xff3020) { if (p) U.uSpot.value.set(p.x, p.y, p.z, r); U.uSpotK.value = k; U.uSpotC.value.set(color); return M; },
    press(p, r, d) { U.uPress.value.set(p.x, p.y, p.z, r); U.uPD.value.copy(d); return M; }, // push the body in at a spot (world space)
    tint(r = 1, g = 1, b = 1) { U.uTint.value.setRGB(r, g, b); return M; },
    // e = shoulder to elbow, f = elbow to wrist, p = where the palm looks, all in body space
    arm(side, e, f, p, hand = 'open') {
      a.group.updateMatrixWorld(true); const S = bw(side + '_UpperArm'), E0 = bw(side + '_Forearm'), W0 = bw(side + '_Hand'), l1 = S.distanceTo(E0), l2 = E0.distanceTo(W0), ed = turn(V(...e).normalize()), fd = turn(V(...f).normalize()), pd = turn(V(...p).normalize());
      const E = S.clone().addScaledVector(ed, l1), W = E.clone().addScaledVector(fd, l2), pole = E.clone().sub(S.clone().add(W).multiplyScalar(0.5)); if (pole.length() < 0.004) pole.copy(turn(V(0, 0, -1)));
      M.fingers(side, hand); place(a, side, W, { fwd: fd, palm: pd, pole, point: () => bw(side + '_Hand') }); return M;
    },
    fingers(side, hand) { if (hand === 'grip') grip(a, side, 0.95); else if (hand === 'fist') { for (const i of [1, 2, 3, 4]) curl(a, side, i, [1.3, 1.5, 0.8]); tipTo(a, side, 0, bw(`${side}_Finger22`), ['1', ''], 6, 0.9); } else if (hand === 'point') pointing(a, side); else if (hand === 'cup') for (const i of [1, 2, 3, 4]) curl(a, side, i, [0.5, 0.65, 0.35]); else for (const i of [1, 2, 3, 4]) curl(a, side, i, [0.2, 0.3, 0.2]); return M; },
    // put the palm on a spot; o: fwd, palm, pole in body space
    touch(side, p, { fwd, palm, pole = [side === 'R' ? -0.6 : 0.6, -1, -0.2], hand = 'open', along = 0.085, out = 0.028, tip = false } = {}) { M.fingers(side, hand); place(a, side, p, { fwd: M.dir(...fwd), palm: M.dir(...palm), pole: M.dir(...pole), point: tip ? () => tipOf(a, side, 1) : () => palmPoint(a, side, along, out) }); return M; },
    relax(side) { for (const i of [1, 2, 3, 4]) curl(a, side, i, [0.25, 0.35, 0.2]); return M; },
    nod(x, y = 0, z = 0) { for (const [ax, v] of [[V(1, 0, 0), x], [V(0, 1, 0), y], [V(0, 0, 1), z]]) if (v) { const d = turn(ax); nudge(a, 'Bip01_Neck', d, v * 0.4); nudge(a, 'Bip01_Head', d, v * 0.6); } return M; },
    lean(x, y = 0, z = 0) { for (const [ax, v] of [[V(1, 0, 0), x], [V(0, 1, 0), y], [V(0, 0, 1), z]]) if (v) { const d = turn(ax); for (const b of ['Spine', 'Spine1', 'Spine2']) nudge(a, 'Bip01_' + b, d, v / 3); } return M; },
    jaw(k) { const j = a.bones.Bip01_MJaw; if (j) nudge(a, 'Bip01_MJaw', turn(V(1, 0, 0)), 0.42 * k); return M; }, // 0 shut .. 1 wide open
    // a leg by directions: t = hip to knee, c = knee to ankle (body space)
    leg(side, t, c, foot = [0, -0.15, 1]) { const th = a.bones[`Bip01_${side}_Thigh`], ca = a.bones[`Bip01_${side}_Calf`], ft = a.bones[`Bip01_${side}_Foot`]; const q = new THREE.Quaternion(), w = new THREE.Quaternion(), p = new THREE.Quaternion();
      const aim = (b, child, d) => { a.group.updateMatrixWorld(true); const o = b.getWorldPosition(V(0, 0, 0)), e = child.getWorldPosition(V(0, 0, 0)).sub(o).normalize(); q.setFromUnitVectors(e, turn(V(...d).normalize())); b.getWorldQuaternion(w); b.parent.getWorldQuaternion(p); w.premultiply(q); b.quaternion.copy(p.invert().multiply(w)); b.updateMatrixWorld(true); };
      aim(th, ca, t); aim(ca, ft, c); const toe = a.bones[`Bip01_${side}_Toe0`]; if (toe) aim(ft, toe, foot); return M; },
    puff(k) { U.uPuff.value = k; return M; }, // thick clothes: pushes the body surface out (unit: cm in the avatar's own space)
    lids(k) { for (const s of ['L', 'R']) { const up = a.bones[`Bip01_${s}EyeBlinkTop`]; if (up) { const d = turn(V(0, -1, 0)).multiplyScalar(0.0128 * k), w = up.getWorldPosition(V(0, 0, 0)).add(d); up.position.copy(up.parent.worldToLocal(w)); } } return M; },
    // where the face looks and which way is up, after any pose
    faceDir() { a.group.updateMatrixWorld(true); const q = a.bones.Bip01_Head.getWorldQuaternion(new THREE.Quaternion()).multiply(headRest); return { f: V(0, 0, 1).applyQuaternion(q), up: V(0, 1, 0).applyQuaternion(q) }; },
    head() { return bw('Head').add(M.dir(0, 0.09, 0.02)); }, mouth() { const j = a.bones.Bip01_MJaw; return j ? bw('MJaw').add(M.dir(0, -0.028, 0.095)) : bw('Head').add(M.dir(0, 0.02, 0.11)); }, hand: (s) => palmPoint(a, s), tip: (s) => tipOf(a, s, 1),
  };
  return M;
}
