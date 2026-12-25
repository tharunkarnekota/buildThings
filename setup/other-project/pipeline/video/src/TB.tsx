import React, { useMemo } from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig, Easing,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { loadFont as loadAnek } from "@remotion/google-fonts/AnekTelugu";
import timing from "../public/tb/timing.json";
import india from "../public/tb/india.json";

const TE = loadAnek("normal", { weights: ["700", "800"], subsets: ["telugu", "latin"] }).fontFamily;
const GOLD = "#F5C542", RED = "#E2412F", CREAM = "#F7F1E3", INK = "#0E0B08";
type Line = { id: number; text: string; start: number; end: number };
const lines = timing.lines as Line[];
const byId = (id: number) => lines.find((l) => l.id === id)!;

// ------------------------------------------------------------ shared pieces

/** Full-bleed image: blurred colour backdrop + sharp image with Ken Burns push (2.5D feel). */
const Shot: React.FC<{ src: string; dur: number; from?: number; to?: number; fx?: number; fy?: number; dir?: number }> = ({ src, dur, from = 1.05, to = 1.22, fx = 0.5, fy = 0.45, dir = 1 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = Math.min(1, f / (dur * fps));
  const s = interpolate(p, [0, 1], [from, to], { easing: Easing.out(Easing.quad) });
  const pan = interpolate(p, [0, 1], [-30 * dir, 30 * dir]);
  const img = staticFile(`tb/img/${src}.jpg`);
  return (
    <AbsoluteFill>
      <Img src={img} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(40px) brightness(0.45) saturate(1.3)", transform: "scale(1.2)" }} />
      <AbsoluteFill style={{ transform: `translateX(${pan}px) scale(${s})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>
        <Img src={img} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "contrast(1.12) saturate(1.25)" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Big Telugu headline that slams in. */
const Head: React.FC<{ text: string; at?: number; size?: number; color?: string; bar?: string; y?: number; x?: number }> = ({ text, at = 0, size = 120, color = CREAM, bar, y = 0.78, x = 0.5 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f - Math.round(at * fps), fps, config: { damping: 11, stiffness: 160 } });
  if (s <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: `${x * 100}%`, top: `${y * 100}%`, transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * s})`, opacity: Math.min(1, s * 1.4) }}>
      <div style={{ fontFamily: TE, fontWeight: 800, fontSize: size, lineHeight: 1.25, color: bar ? INK : color, background: bar, padding: bar ? "6px 34px 0" : 0,
        whiteSpace: "nowrap", textShadow: bar ? "none" : "0 6px 30px rgba(0,0,0,.85), 0 0 2px #000" }}>{text}</div>
    </div>
  );
};

/** Dust particles + vignette + grain over everything. */
const Atmos: React.FC = () => {
  const f = useCurrentFrame();
  const dots = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: random(`x${i}`), y: random(`y${i}`), s: 1 + random(`s${i}`) * 3, v: 0.2 + random(`v${i}`) })), []);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {dots.map((d, i) => (
        <div key={i} style={{ position: "absolute", left: `${((d.x + f * 0.0006 * d.v) % 1) * 100}%`, top: `${((d.y - f * 0.001 * d.v + 1) % 1) * 100}%`,
          width: d.s * 2, height: d.s * 2, borderRadius: "50%", background: "rgba(255,226,170,0.55)", filter: "blur(1px)" }} />
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Whip-flash at the start of every cut. */
const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 5], [0.55, 0], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "#fff", opacity: o, mixBlendMode: "overlay" }} />;
};

// ------------------------------------------------------------ special scenes

const IndiaMap: React.FC<{ mode: "gold" | "spread"; dur: number }> = ({ mode, dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const draw = interpolate(t, [0, 1.4], [0, 1], { extrapolateRight: "clamp" });
  const spread = interpolate(t, [0.4, dur * 0.85], [0, 1300], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const year = Math.round(interpolate(t, [0.4, dur * 0.85], [1757, 1857], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const [cx, cy] = india.places.Plassey as number[];
  const glow = 0.6 + 0.4 * Math.sin(t * 3);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2a1d10 0%, #0b0806 75%)", alignItems: "center", justifyContent: "center" }}>
      <svg viewBox={`-60 -60 ${india.w + 120} ${india.h + 120}`} style={{ height: "92%", transform: `scale(${1 + t * 0.02})` }}>
        <defs>
          <clipPath id="spread"><circle cx={cx} cy={cy} r={spread} /></clipPath>
          <filter id="glow"><feGaussianBlur stdDeviation="10" /></filter>
        </defs>
        <path d={india.d} fill={mode === "gold" ? GOLD : "#C9A23A"} opacity={mode === "gold" ? draw * (0.75 + 0.25 * glow) : 0.85} />
        <path d={india.d} fill="none" stroke={CREAM} strokeWidth={4} strokeDasharray={6000} strokeDashoffset={6000 * (1 - draw)} />
        {mode === "gold" && <path d={india.d} fill={GOLD} filter="url(#glow)" opacity={0.35 * glow} />}
        {mode === "spread" && <path d={india.d} fill={RED} clipPath="url(#spread)" opacity={0.9} />}
        {mode === "spread" && <circle cx={cx} cy={cy} r={14} fill={CREAM} />}
      </svg>
      {mode === "spread" && (
        <div style={{ position: "absolute", right: 120, top: 120, textAlign: "right" }}>
          <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 150, color: RED, textShadow: "0 4px 24px #000" }}>{year}</div>
          <div style={{ fontFamily: TE, fontSize: 30, color: "rgba(247,241,227,.7)" }}>బ్రిటిష్ ఆధిపత్య విస్తరణ (ఇలస్ట్రేషన్)</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const Globe: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const pts = useMemo(() => {
    const a: number[] = [];
    for (let i = 0; i < 6000; i++) { const y = 1 - (i / 5999) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; a.push(Math.cos(th) * r * 2, y * 2, Math.sin(th) * r * 2); }
    return new Float32Array(a);
  }, []);
  const ll = (lat: number, lon: number): [number, number, number] => {
    const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180;
    return [Math.cos(la) * Math.sin(lo) * 2.02, Math.sin(la) * 2.02, Math.cos(la) * Math.cos(lo) * 2.02];
  };
  const london = ll(51.5, -0.1), indiaPt = ll(21.2, 72.8);
  const route = useMemo(() => {
    const a = new THREE.Vector3(...london), b = new THREE.Vector3(...indiaPt);
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(2.9);
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  }, []);
  const prog = interpolate(t, [0.6, dur * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const ship = route.getPoint(prog);
  const tube = useMemo(() => new THREE.TubeGeometry(route, 80, 0.018, 8, false), [route]);
  const rotY = interpolate(t, [0, dur], [0.9, -0.55]);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle, #17202c 0%, #05070a 70%)" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 40, position: [0, 0.4, 5.4] }}>
        <ambientLight intensity={0.6} />
        <group rotation={[0.35, rotY, 0]}>
          <points><bufferGeometry><bufferAttribute attach="attributes-position" args={[pts, 3]} /></bufferGeometry>
            <pointsMaterial size={0.035} color="#9cc3ee" transparent opacity={0.9} /></points>
          <mesh geometry={tube}><meshBasicMaterial color={GOLD} transparent opacity={0.25 + 0.75 * Math.min(1, prog * 3)} /></mesh>
          <mesh position={london}><sphereGeometry args={[0.07, 16, 16]} /><meshBasicMaterial color={CREAM} /></mesh>
          <mesh position={indiaPt}><sphereGeometry args={[0.09, 16, 16]} /><meshBasicMaterial color={GOLD} /></mesh>
          <mesh position={[ship.x, ship.y, ship.z]}><sphereGeometry args={[0.11, 16, 16]} /><meshBasicMaterial color={RED} /></mesh>
        </group>
      </ThreeCanvas>
      <Head text="లండన్ → భారతదేశం" at={0.3} size={84} y={0.12} />
    </AbsoluteFill>
  );
};

const Coins: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { width, height, fps } = useVideoConfig();
  const t = f / fps;
  const coins = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ x: (random(`cx${i}`) - 0.5) * 9, d: random(`cd${i}`) * dur * 0.7, sp: 2 + random(`cs${i}`) * 2.5, r: random(`cr${i}`) * 6, z: -random(`cz${i}`) * 4 })), [dur]);
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 45, position: [0, 0, 9] }} style={{ position: "absolute" }}>
      <ambientLight intensity={1.2} />
      <pointLight position={[3, 4, 6]} intensity={160} color="#fff3d6" />
      <directionalLight position={[-3, 5, 4]} intensity={2.2} />
      {coins.map((c, i) => {
        const tt = t - c.d; if (tt < 0) return null;
        const y = 5.5 - tt * c.sp - 0.6 * tt * tt;
        return (
          <mesh key={i} position={[c.x, y, c.z]} rotation={[tt * 3 + c.r, tt * 2, c.r]}>
            <cylinderGeometry args={[0.42, 0.42, 0.07, 40]} />
            <meshStandardMaterial color="#FFD54A" metalness={0.55} roughness={0.3} emissive="#9a6a00" emissiveIntensity={0.75} />
          </mesh>
        );
      })}
    </ThreeCanvas>
  );
};

const Questions: React.FC = () => {
  const qs = [["ఐక్యత లేకపోవడమా?", 0.1], ["సైనిక వ్యూహాలా?", 0.4], ["రాజకీయ పరిస్థితులా?", 0.7]] as const;
  const { fps } = useVideoConfig(); const L = byId(10); const d = L.end - L.start;
  return (
    <AbsoluteFill>
      <Shot src="P10" dur={d} from={1.25} to={1.35} />
      <AbsoluteFill style={{ background: "rgba(8,6,4,0.62)" }} />
      {qs.map(([q, f], i) => <Head key={q} text={q} at={d * f} size={96} y={0.25 + i * 0.25} bar={i === 2 ? GOLD : undefined} color={i === 1 ? RED : CREAM} />)}
    </AbsoluteFill>
  );
};

const Counter200: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const v = Math.round(interpolate(f / fps, [0.2, 1.6], [0, 200], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle, #3a1a10 0%, #0b0806 75%)", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 360, color: GOLD, lineHeight: 1, textShadow: "0 10px 50px #000" }}>{v}</div>
      <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 92, color: CREAM }}>సంవత్సరాలు</div>
    </AbsoluteFill>
  );
};

const Reveal1947: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f - 8, fps, config: { damping: 9 } });
  return (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 420, color: CREAM, transform: `scale(${0.4 + 0.6 * s})`, opacity: s, letterSpacing: 8, textShadow: `0 0 ${60 * s}px rgba(245,197,66,.6)` }}>1947</div>
      <Head text="ఆగస్టు 15" at={0.9} size={110} y={0.82} bar={GOLD} />
    </AbsoluteFill>
  );
};

const Tricolor: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 20], [0, 0.32], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "linear-gradient(180deg,#FF9933 0%,#FF993300 33%,#ffffff00 50%,#13880800 67%,#138808 100%)", opacity: o, mixBlendMode: "screen" }} />;
};

// ------------------------------------------------------------ the edit: (line id, sub-cuts as fractions)

type Cut = { at: number; el: (d: number) => React.ReactNode; sfx?: string; vol?: number };
const cutsFor: Record<number, Cut[]> = {
  9: [
    { at: 0, el: (d) => <><Shot src="P04" dur={d} from={1.3} to={1.55} fx={0.45} fy={0.35} /><Head text="ఒక చిన్న కంపెనీ…" at={0.2} size={130} /></>, sfx: "riser", vol: 0.6 },
    { at: 0.5, el: (d) => <><Shot src="P05" dur={d} from={1.1} to={1.4} /><Head text="ఇంత పెద్ద దేశాన్ని ఎలా పాలించింది?" at={0.1} size={92} bar={GOLD} /></>, sfx: "whoosh" },
  ],
  1: [{ at: 0, el: (d) => <><IndiaMap mode="gold" dur={d} /><Head text="సంపన్న భారతదేశం" at={1.2} size={120} y={0.86} /></>, sfx: "boom" }],
  2: [
    { at: 0, el: (d) => <><Shot src="P01" dur={d} /><Head text="వజ్రాలు" at={0.1} size={130} bar={GOLD} y={0.2} /></>, sfx: "whoosh" },
    { at: 0.33, el: (d) => <><Shot src="P09" dur={d} from={1.15} to={1.35} /><Head text="బంగారం" at={0.05} size={130} y={0.2} color={GOLD} /></>, sfx: "whoosh2" },
    { at: 0.62, el: (d) => <><Shot src="P10" dur={d} dir={-1} /><Coins dur={d} /><Head text="అపార సంపద" at={0.3} size={130} y={0.82} /></>, sfx: "coins", vol: 0.8 },
  ],
  3: [
    { at: 0, el: (d) => <Globe dur={d} />, sfx: "ship", vol: 0.5 },
    { at: 0.6, el: (d) => <><Shot src="P02" dur={d} from={1.1} to={1.3} /><Head text="వ్యాపారం పేరుతో…" at={0.1} size={110} /></>, sfx: "whoosh" },
  ],
  4: [{ at: 0, el: (d) => <><Shot src="P03" dur={d} /><Head text="ఈస్ట్ ఇండియా కంపెనీ" at={0.25} size={110} bar={GOLD} /></>, sfx: "stamp" }],
  5: [{ at: 0, el: (d) => <><Shot src="P02" dur={d} from={1.4} to={1.6} fx={0.6} /><Head text="కేవలం వ్యాపారం" at={0.2} size={130} /></>, sfx: "whoosh2" }],
  6: [
    { at: 0, el: () => <><AbsoluteFill style={{ background: INK }} /><Head text="వ్యాపారం" at={0.05} size={150} y={0.3} color={CREAM} /></>, sfx: "drum" },
    { at: 0.38, el: () => <><AbsoluteFill style={{ background: INK }} /><Head text="వ్యాపారం" at={0} size={110} y={0.22} color="rgba(247,241,227,.5)" /><Head text="అధికారం" at={0.05} size={160} y={0.5} color={GOLD} /></>, sfx: "drum" },
    { at: 0.72, el: () => <><AbsoluteFill style={{ background: "#160604" }} /><Head text="అధికారం" at={0} size={110} y={0.25} color="rgba(245,197,66,.5)" /><Head text="పాలన" at={0.05} size={200} y={0.58} color={RED} /></>, sfx: "boom" },
  ],
  7: [
    { at: 0, el: (d) => <><Shot src="P04" dur={d} from={1.2} to={1.6} fx={0.6} fy={0.4} /></>, sfx: "whoosh" },
    { at: 0.55, el: (d) => <><Shot src="P13" dur={d} from={1.1} to={1.3} /><Head text="విభజించి పాలించు" at={0.15} size={130} bar={RED} color={CREAM} /></>, sfx: "stamp" },
  ],
  8: [
    { at: 0, el: (d) => <IndiaMap mode="spread" dur={d * 0.62} />, sfx: "riser", vol: 0.5 },
    { at: 0.62, el: (d) => <><Shot src="P05" dur={d} from={1.2} to={1.4} /><Coins dur={d} /><Head text="సంపద → బ్రిటన్" at={0.1} size={120} bar={GOLD} /></>, sfx: "coins", vol: 0.8 },
  ],
  10: [{ at: 0, el: () => <Questions />, sfx: "tick" }],
  11: [
    { at: 0, el: (d) => <Counter200 dur={d} />, sfx: "drum" },
    { at: 0.36, el: (d) => <><Shot src="P06" dur={d} from={1.1} to={1.35} /><Head text="ఎన్నో పోరాటాలు" at={0.1} size={120} /></>, sfx: "whoosh" },
    { at: 0.68, el: (d) => <Shot src="P14" dur={d} from={1.15} to={1.4} />, sfx: "whoosh2" },
  ],
  12: [
    { at: 0, el: (d) => <><Shot src="P15" dur={d} /><Head text="స్వాతంత్ర్య పోరాటం" at={0.3} size={120} /></>, sfx: "whoosh" },
    { at: 0.45, el: (d) => <><Shot src="P07" dur={d} from={1.1} to={1.35} /><Head text="సామ్రాజ్యం తలవంచింది" at={0.3} size={110} bar={GOLD} /></>, sfx: "drum" },
  ],
  13: [{ at: 0, el: () => <Reveal1947 />, sfx: "boom" }],
  14: [{ at: 0, el: (d) => <><Shot src="P08" dur={d} from={1.05} to={1.25} /><Tricolor /><Head text="స్వాతంత్ర్యం!" at={0.3} size={140} /></>, sfx: "crowd", vol: 0.7 }],
  15: [
    { at: 0, el: (d) => <><Shot src="P01" dur={d + 2} from={1.3} to={1.0} /><AbsoluteFill style={{ background: "rgba(0,0,0,.45)" }} /><Head text="అసలు చరిత్ర మనకు తెలుసా?" at={0.5} size={104} bar={GOLD} y={0.5} /></>, sfx: "riser", vol: 0.4 },
  ],
};

export const TB: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  const t = f / fps;
  const speaking = lines.some((l) => t >= l.start - 0.1 && t <= l.end + 0.1);
  const order = lines.map((l) => l.id);
  const seqs: { from: number; to: number; cut: Cut }[] = [];
  order.forEach((id, k) => {
    const L = byId(id); const next = order[k + 1] ? byId(order[k + 1]).start : durationInFrames / fps;
    const span = next - L.start;
    cutsFor[id].forEach((c, j) => {
      const s = L.start + c.at * (L.end - L.start);
      const e = cutsFor[id][j + 1] ? L.start + cutsFor[id][j + 1].at * (L.end - L.start) : L.start + span;
      seqs.push({ from: k === 0 && j === 0 ? 0 : s, to: e, cut: c });
    });
  });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {seqs.map((q, i) => {
        const from = Math.round(q.from * fps), dur = Math.max(1, Math.round((q.to - q.from) * fps));
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            {q.cut.el(q.to - q.from)}
            <Flash />
            {q.cut.sfx && <Audio src={staticFile(`tb/sfx/${q.cut.sfx}.wav`)} volume={q.cut.vol ?? 0.55} />}
          </Sequence>
        );
      })}
      <Atmos />
      <Audio src={staticFile("tb/narration.wav")} />
      <Audio src={staticFile("tb/music/ambient-india.mp3")} startFrom={10 * fps}
        volume={(fr) => interpolate(fr, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) * (speaking ? 0.16 : 0.34)} />
    </AbsoluteFill>
  );
};
