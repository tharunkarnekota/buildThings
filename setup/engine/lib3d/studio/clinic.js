// A clean clinic: a patient and a doctor in a white coat (Female_Adult_05 with doctorF), poster, plant.
import { THREE, std, mesh } from './lib.js';
import { V, stage, put, rbox, physical, plane } from './look.js';
import { model } from './load.js';
import { canvasTex } from './kit.js';
import { human } from './human.js';
import { stethoscope } from './cast.js';
// needs models: potted_plant_02, light kiara_interior, anims m_idle_breathe_01, f_idle_neutral_01
export function clinic(dir, dress, dressD, { title = 'ఆరోగ్యం', art = null, wall = 0x4f9ca2 } = {}) {
  const sc = stage({ light: 'kiara_interior', env: 0.85, sun: 1.9, fill: 0.8, from: [0.5, 1.2, 3.2], to: [0, 1, 0], size: 2.6, rim: 1.4, ao: 0.25, bg: 0x3a7478 }); sc.add(put(plane(12, 4.6, std(wall, { roughness: 0.9 })), 0, 2.3, -1.2), put(rbox(12, 0.9, 0.03, 0.005, std(0xb8d4d2, { roughness: 0.8 })), 0, 0.45, -1.18)); const fl = plane(12, 9, physical(0xb9c9c8, { roughness: 0.35 })); fl.rotation.x = -Math.PI / 2; fl.position.z = 2; sc.add(fl);
  const ch = canvasTex(500, 700, (c, w, h) => { c.fillStyle = '#dfe9e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f7f86'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = 'bold 56px "Nirmala UI",sans-serif'; c.textAlign = 'center'; c.fillText(title, w / 2, 64); if (art) art(c, w, h); else { c.fillStyle = '#d8382c'; c.fillRect(w / 2 - 38, 190, 76, 230); c.fillRect(w / 2 - 115, 267, 230, 76); } c.fillStyle = '#9ab6b8'; for (let i = 0; i < 5; i++) c.fillRect(70, 500 + i * 34, 360 - (i % 3) * 60, 12); });
  sc.add(put(rbox(0.62, 0.84, 0.02, 0.005, std(0xffffff)), 0.02, 1.95, -1.17), put(mesh(new THREE.PlaneGeometry(0.58, 0.8), std(0xffffff, { map: ch, roughness: 0.7 }), { cast: false }), 0.02, 1.95, -1.155)); const pl = model('potted_plant_02', { height: 0.9 }); pl.position.set(-1.15, 0, -0.75); sc.add(pl);
  const M = human(dir, dress).into(sc), D = human('Female_Adult_05', dressD, { idle: 'f_idle_neutral_01' }).into(sc); D.stand(0.36, 0, 0.1, -0.35).pose('f_idle_neutral_01', 0); const sth = stethoscope(D); D.g.updateMatrixWorld(true); D.a.bones.Bip01_Neck.attach(sth);
  return { scene: sc, M, D, set(t, { care = 0 } = {}) { M.stand(-0.3, 0, 0, 0.25).pose('m_idle_breathe_01', t); D.stand(0.36, 0, 0.1, -0.35).pose('f_idle_neutral_01', t); D.nod(0.03, -0.1); if (care) D.touch('R', M.bw('L_UpperArm').add(V(0.0, 0.055, 0.04)), { fwd: [-0.7, 0.1, 0.5], palm: [0, -1, 0], pole: [-0.4, -1, 0.2] }); M.tint(1.25, 1.2, 1.18); D.tint(1.12, 1.1, 1.1); } };
}
