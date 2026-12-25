// Loads free assets from assets/cc (get them with: python tools/cc_assets.py). load() first, then everything else is instant.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { PROPS, prop } from '/lib3d/props.js';

const CC = '/assets/cc/', TEX = {}, ENVS = {}, SKY = {}, gl = new GLTFLoader(), tl = new THREE.TextureLoader();
export async function load(renderer, { models = [], organs = [], tex = [], light = [], sky = [] } = {}) {
  const pm = new THREE.PMREMGenerator(renderer);
  await Promise.all([
    ...models.map(async (n) => { PROPS[n] = (await gl.loadAsync(`${CC}models/${n}/${n}.gltf`)).scene; PROPS[n].traverse((o) => { if (o.isMesh) for (const k of ['map', 'normalMap']) if (o.material[k]) o.material[k].anisotropy = 8; }); }),
    ...organs.map(async (n) => { PROPS[n] = (await gl.loadAsync(`${CC}organs/${n}.glb`)).scene; }),
    ...tex.flatMap((n) => [['col', true], ['nor', false], ['rgh', false]].map(async ([k, srgb]) => { const t = await tl.loadAsync(`${CC}tex/${n}_${k}.jpg`); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; TEX[`${n}_${k}`] = t; })),
    ...[...new Set([...light, ...sky])].map(async (n) => { const h = await new RGBELoader().loadAsync(`${CC}hdri/${n}.hdr`); ENVS[n] = pm.fromEquirectangular(h).texture; }),
    ...sky.map(async (n) => { const t = await tl.loadAsync(`${CC}hdri/${n}.jpg`); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; SKY[n] = t; }),
  ]);
}
export const env = (n) => ENVS[n], sky = (n) => SKY[n], model = (n, o) => prop(n, o), source = (n) => PROPS[n];
// a real photographed material; rep = [x, y] repeats
export function pbr(n, rep = [1, 1], o = {}) {
  const t = (k) => { const x = TEX[`${n}_${k}`].clone(); x.repeat.set(...rep); x.needsUpdate = true; return x; };
  return new THREE.MeshStandardMaterial({ map: t('col'), normalMap: t('nor'), roughnessMap: t('rgh'), roughness: 1, ...o });
}
// only the relief of a texture, in one clean colour
export function matte(n, rep = [1, 1], color = 0xffffff, o = {}) { const m = pbr(n, rep, o); m.map = null; m.color.set(color); return m; }
// pick one named part out of a set model, centred on the floor
export function part(n, re, { height = null, len = null } = {}) {
  const src = PROPS[n], g = new THREE.Group(), got = []; src.updateMatrixWorld(true); src.traverse((o) => { if (o.isMesh && (re.test(o.name) || re.test(o.parent?.name || ''))) got.push(o); });
  for (const o of got) { const m = new THREE.Mesh(o.geometry, o.material); o.matrixWorld.decompose(m.position, m.quaternion, m.scale); m.castShadow = m.receiveShadow = true; g.add(m); }
  const b = new THREE.Box3().setFromObject(g), sz = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()), s = height ? height / sz.y : len ? len / Math.max(sz.x, sz.z) : 1, out = new THREE.Group();
  g.scale.setScalar(s); g.position.set(-c.x * s, -b.min.y * s, -c.z * s); out.add(g); out.userData.size = sz.multiplyScalar(s); return out;
}
export const names = (n) => { const r = []; PROPS[n].updateMatrixWorld(true); PROPS[n].traverse((o) => { if (o.isMesh) { const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3()); r.push(`${o.name}|${[s.x, s.y, s.z, c.x, c.y, c.z].map((v) => v.toFixed(3)).join(' ')}|${o.geometry.attributes.position.count}`); } }); return r; };
