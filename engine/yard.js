// The village yard used as a base world. House at the back, hut to the right, trees, palms, grass and some old things.
import { THREE, rng } from '/lib3d/studio/lib.js';
import { V, stage, put, ground, rbox } from '/lib3d/studio/look.js';
import { pbr, model } from '/lib3d/studio/load.js';
import { trees, palms, tufts, thatchHut, villageHouse, haystack } from '/lib3d/studio/village.js';
export const YARD = { light: ['studio_small_09'], sky: ['kloofendal_48d_partly_cloudy_puresky'], tex: ['brown_mud_dry', 'brown_leather', 'white_plaster_02', 'concrete_floor_02', 'weathered_planks', 'rusty_painted_metal', 'excavated_soil_wall', 'red_brick_03'], models: ['wooden_crate_01', 'old_tyre', 'brass_pot_01'] };
export function yard({ keep = () => false, house = [-3.4, 0, -7.6, 0.18], hut = [5.4, 0, -8.8, -0.25], to = [-0.7, 0.8, 0.2], size = 4.2, from = [2.4, 7.2, 8.6], props = true } = {}) {
  const sc = stage({ sky: 'kloofendal_48d_partly_cloudy_puresky', turn: 1.2, env: 1.25, sun: 3.0, col: 0xffeacb, from, to, size, far: 40, fill: 1.5, rim: 0.9, ao: 0.3, aoK: 0.5, exposure: 1.2 }); sc.fog = new THREE.Fog(0xcfdce4, 26, 120);
  const so = pbr('brown_mud_dry', [34, 34]); so.color.set(0xffeed8); so.normalScale.set(0.5, 0.5); so.roughnessMap = null; so.envMapIntensity = 0.5; ground(sc, so, { r: 60, fade: 0.55 });
  const H = house && put(villageHouse({ w: 6.4, wall: 0xf6e6c4, door: 0x2f7fb0 }), ...house); if (H) sc.add(H); if (hut) sc.add(put(thatchHut({ wall: 0xffe2bc }), ...hut)); sc.add(put(villageHouse({ w: 5.4, wall: 0xbfe0d6, door: 0x8a4422 }), -11.5, 0, 0.5, 1.35));
  sc.add(trees([[1.4, 0, -11, 6.6], [9.2, 0, -6.4, 6], [-9.6, 0, -6.2, 6.8], [11.5, 0, -11, 8], [-14, 0, -7, 8], [-10.4, 0, 5.4, 6.4], ...Array.from({ length: 26 }, (_, i) => [-30 + i * 2.5, 0, -19 - 4 * ((i * 7) % 5) / 5, 5.5 + ((i * 5) % 7) * 0.5]), ...Array.from({ length: 12 }, (_, i) => [17 + 3 * ((i * 3) % 4), 0, -16 + i * 2.6, 6 + (i % 3)])]), palms([[-7.8, 0, -11.5, 10.5], [3.4, 0, -13, 11.5], [-10.2, 0, -11, 10], [-15, 0, -1, 11], [12, 0, -7.5, 9.5], [-13.5, 0, 6.5, 10]]));
  sc.add(tufts(5600, (q) => { const x = -20 + q() * 40, z = -19 + q() * 32; if (x > -4.4 && x < 4.4 && z > -5.2 && z < 6) return null; if (keep(x, z)) return null; if (x > -8.5 && x < 8.6 && z > -11 && z < -5 && q() < 0.7) return null; return [x, 0, z, 0.16 + 0.22 * q()]; }, { color: 0x6f9a34, tip: 0xc8c868 }));
  sc.add(tufts(260, (q) => { const x = -4.4 + q() * 8.8, z = -5 + q() * 9.5; if (keep(x, z) || (Math.abs(x + 0.6) < 2.3 && z > -1.0 && z < 2.4)) return null; return [x, 0, z, 0.07 + 0.1 * q()]; }, { color: 0x7a9a3c, tip: 0xd0c878, seed: 8 }));
  if (props) for (const [n, x, z, h, r] of [['wooden_crate_01', -3.9, -3.6, 0.36, 0.3], ['old_tyre', -3.2, -3.3, 0.2, 0], ['brass_pot_01', -4.4, -3.2, 0.34, 0.5]]) sc.add(put(model(n, { height: h }), x, 0, z, r));
  // soft light that follows the face
  const key = new THREE.PointLight(0xffe6c8, 0, 7, 1.6); sc.add(key); sc.userData.house = H;
  sc.userData.faceLight = (cam, head, k = 2.4) => { key.intensity = k; key.position.copy(cam.position).sub(head).setLength(1.3).add(head); key.position.y += 0.15; };
  return sc;
}
