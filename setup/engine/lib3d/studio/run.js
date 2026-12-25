// Starts a film: renderer, light maps, glow and colour finish, and the window.* functions tools/render.mjs needs.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { W, H, setEnv, sstep } from './lib.js';
import { watermark } from './hud.js';
import { title, frame } from '/lib3d/thumb.js';
import { load } from './load.js';

const GRADE = { uniforms: { tDiffuse: { value: null }, vig: { value: 0.28 }, sat: { value: 1.08 }, con: { value: 1.05 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vig, sat, con; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat); c = (c - 0.5) * con + 0.5;
      vec2 q = (vUv - 0.5) * vec2(0.8, 1.0); c *= 1.0 - vig * smoothstep(0.25, 0.78, length(q)); c += (h(gl_FragCoord.xy) - 0.5) / 255.0; gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` };

// a single broken pixel would grow into a black box in the glow pass: clean it first
const CLEAN = { uniforms: { tDiffuse: { value: null } }, vertexShader: GRADE.vertexShader, fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); gl_FragColor = vec4(min(max(c.rgb, vec3(0.0)), vec3(60.0)), 1.0); }' };
// real: true is the realistic look for every film made from 24 Dec 2026 (films made before it leave it off and look as they did):
//   Neutral tone mapping (AgX and ACES, via tone: 'agx' | 'aces', looked washed out in the 23 Dec test), exposure 0.95, soft glow 0.15, a richer colour finish, shadow maps of at least 2048,
//   and depth of field on any scene that sets scene.userData.dof = { focus: metres to the subject, aperture, maxblur }.
// ssaa: 2 renders at twice the size and scales down for cleaner edges; it costs 2 to 4 times the render time, so it is off unless asked for.
export async function run({ assets = {}, film: build, cover, zoom = 1, down = 0, bloom, ao = true, finish = {}, real = false, ssaa = 1, tone }) {
  bloom ??= real ? 0.15 : 0.35; const EXP = real ? 0.95 : 1, S = ssaa > 1 ? 2 : 1, SW = W * S, SH = H * S;
  if (real) finish = { sat: 1.14, con: 1.06, vig: 0.22, ...finish };
  const gl = document.getElementById('gl'), out = document.getElementById('out'), ctx = out.getContext('2d');
  const r = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setPixelRatio(1); r.setSize(SW, SH, false); r.toneMapping = { aces: THREE.ACESFilmicToneMapping, agx: THREE.AgXToneMapping }[tone] ?? THREE.NeutralToneMapping; r.toneMappingExposure = EXP; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  setEnv(new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture);
  await load(r, assets);
  const [beats, words] = await Promise.all(['beats', 'words'].map((n) => fetch(`./${n}.json`).then((x) => x.json())));
  const film = await build(beats, words, r);

  const comp = new EffectComposer(r, new THREE.WebGLRenderTarget(SW, SH, { type: THREE.HalfFloatType, samples: 4 })); comp.setPixelRatio(1);
  const s0 = new THREE.Scene(), c0 = new THREE.PerspectiveCamera(), rp = new RenderPass(s0, c0), gp = new GTAOPass(s0, c0, SW, SH), bp = new UnrealBloomPass(new THREE.Vector2(SW / 2, SH / 2), bloom, 0.5, 1.25), fp = new ShaderPass(GRADE);
  const dp = new BokehPass(s0, c0, { focus: 10, aperture: 0.003, maxblur: 0.008 }); dp.enabled = false;
  // realistic look: sharper, softer-edged shadows; done once per scene, the first time it is drawn
  const sharpened = new WeakSet(), sharpen = (scene) => { if (!real || sharpened.has(scene)) return; sharpened.add(scene);
    scene.traverse((o) => { const sh = o.isLight && o.castShadow && o.shadow; if (!sh) return; const want = o.isDirectionalLight ? 4096 : 2048;
      if (sh.mapSize.x < want) { sh.mapSize.set(want, want); sh.map?.dispose(); sh.map = null; } if (!sh.bias && !sh.normalBias) sh.normalBias = 0.02; }); };
  gp.updateGtaoMaterial({ radius: 0.25, distanceExponent: 1, thickness: 1, scale: 1, samples: 8 }); Object.entries(finish).forEach(([k, v]) => { fp.uniforms[k].value = v; });
  // the backdrop, glows and glass are not solid things: keep them out of the contact-shading pass
  const gr = gp.render.bind(gp); gp.render = (...a) => { const b = gp.scene.background, hid = []; gp.scene.background = null; gp.scene.traverseVisible((o) => { if (o.isSprite || o.isPoints || o.isLine || (o.isMesh && !Array.isArray(o.material) && (o.material.depthWrite === false || o.material.depthTest === false))) hid.push(o); }); for (const o of hid) o.layers.disableAll(); gr(...a); for (const o of hid) o.layers.enable(0); gp.scene.background = b; };
  comp.addPass(rp); comp.addPass(gp); comp.addPass(new ShaderPass(CLEAN)); comp.addPass(dp); comp.addPass(bp); comp.addPass(new OutputPass()); comp.addPass(fp);
  const draw = ({ scene, cam, look = {} }) => {
    rp.scene = gp.scene = scene; rp.camera = gp.camera = cam; sharpen(scene);
    const dof = real && scene.userData.dof; dp.enabled = !!dof;
    if (dof) { dp.scene = scene; dp.camera = cam; dp.uniforms.focus.value = dof.focus ?? 10; dp.uniforms.aperture.value = dof.aperture ?? 0.003; dp.uniforms.maxblur.value = dof.maxblur ?? 0.008; } gp.enabled = ao && look.ao !== false && scene.userData.ao !== 0; if (gp.enabled) { gp.gtaoMaterial.uniforms.cameraNear.value = cam.near; gp.gtaoMaterial.uniforms.cameraFar.value = cam.far; gp.updateGtaoMaterial({ radius: scene.userData.ao || 0.25 }); gp.blendIntensity = scene.userData.aoK ?? 0.8; }
    bp.strength = scene.userData.bloom ?? bloom; r.toneMappingExposure = scene.userData.exposure ?? EXP; comp.render(); ctx.globalAlpha = 1; ctx.drawImage(gl, 0, 0, W, H);
  };
  window.renderAt = (t) => {
    draw(film.update(t)); film.hud(ctx, t); watermark(ctx);
    const k = Math.max(1 - sstep(-0.12, 0.12, t), sstep(film.END - 0.45, film.END, t)); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, W, H); }
  };
  window.END = film.END; window.film = film;
  window.glInfo = () => { const g = r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'unknown'; };
  window.thumbAt = () => { const v = film.thumb(); frame(v.cam, zoom, down); draw(v); v.over?.(ctx); title(ctx, cover); return out.toDataURL('image/jpeg', 0.95); };
  window.ready = true;
}
