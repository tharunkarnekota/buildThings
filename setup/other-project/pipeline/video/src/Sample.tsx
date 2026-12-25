import React from "react";
import {
  AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import timing from "../public/sample/timing.json";
import { C, mono, sans } from "./brand";

type Line = (typeof timing.lines)[number];
const byId = (id: string) => timing.lines.find((l) => l.id === id) as Line;

// ---------- reusable pieces ----------

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cap = timing.lines.flatMap((l) => l.captions).find((c) => t >= c.start && t < c.end);
  if (!cap) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 70 }}>
      <div style={{ background: "rgba(11,15,20,0.85)", border: `2px solid ${C.line}`, borderRadius: 14,
        padding: "14px 28px", fontFamily: sans, fontWeight: 700, fontSize: 44, color: C.text }}>
        {cap.text}
      </div>
    </AbsoluteFill>
  );
};

const LogoMeter: React.FC<{ fill: number; scale?: number }> = ({ fill, scale = 1 }) => (
  <svg width={220 * scale} height={140 * scale} viewBox="0 0 220 140" aria-hidden="true">
    <rect x="10" y="20" width="180" height="100" rx="18" fill="none" stroke={C.text} strokeWidth="8" />
    <rect x="194" y="52" width="16" height="36" rx="5" fill={C.text} />
    <rect x="26" y="36" width={44 * fill} height="68" rx="8" fill={C.primary} />
    <text x="130" y="86" textAnchor="middle" fontFamily={mono} fontWeight={800} fontSize="40" fill={C.text}>Y2W</text>
  </svg>
);

const useLocal = (line: Line) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { frame, fps, sec: frame / fps, len: line.end - line.start };
};

// ---------- scenes ----------

const MeterScene: React.FC = () => {
  const { frame, fps, len } = useLocal(byId("meter"));
  const pct = interpolate(frame, [0, len * fps * 0.8], [37, 12], { extrapolateRight: "clamp" });
  const secsLeft = Math.max(0, 7200 - Math.floor(frame / fps) * 60);
  const hh = String(Math.floor(secsLeft / 3600)).padStart(2, "0");
  const mm = String(Math.floor((secsLeft % 3600) / 60)).padStart(2, "0");
  return (
    <AbsoluteFill style={{ padding: 140, justifyContent: "center", gap: 36 }}>
      <div style={{ fontFamily: mono, fontSize: 34, color: C.muted, letterSpacing: 3 }}>WEEKLY USAGE · LEFT BEFORE RESET</div>
      <div style={{ height: 64, borderRadius: 32, background: C.line, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: C.primary }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: mono, fontWeight: 800 }}>
        <span style={{ fontSize: 140, color: C.primary }}>{Math.round(pct)}%</span>
        <span style={{ fontSize: 96, color: C.text, alignSelf: "flex-end" }}>{hh}:{mm} <span style={{ fontSize: 40, color: C.muted }}>to reset</span></span>
      </div>
    </AbsoluteFill>
  );
};

const QuestionScene: React.FC = () => {
  const { frame, fps } = useLocal(byId("question"));
  const s = spring({ frame: frame - fps * 1.6, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: 120 }}>
      <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 120, lineHeight: 1.1, color: C.text, textAlign: "center",
        transform: `scale(${0.85 + 0.15 * s})`, opacity: s }}>
        Where did my <span style={{ color: C.primary }}>tokens</span> go?
      </div>
    </AbsoluteFill>
  );
};

// Real output of tokens.py on 6 Dec 2026 (re-run before the final video).
const TERMINAL = [
  "$ python tokens.py --project-dir \"d:\\Youtube channel\"",
  "Total input processed: 2,695,371",
  "Output tokens:          45,320",
  "Total tokens:        2,740,691",
  "Cache read:          2,497,488  (91%)",
];

const ResultScene: React.FC = () => {
  const { frame, fps } = useLocal(byId("result"));
  const shown = Math.min(TERMINAL.length, Math.floor(frame / (fps * 0.45)) + 1);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 1400, background: C.surface, border: `2px solid ${C.line}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 12, padding: "18px 24px", borderBottom: `2px solid ${C.line}` }}>
          {[C.line, C.line, C.line].map((c, i) => <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
          <span style={{ marginLeft: 16, fontFamily: mono, fontSize: 22, color: C.muted }}>real output · tokens.py</span>
        </div>
        <div style={{ padding: "32px 40px", display: "flex", flexDirection: "column", gap: 14 }}>
          {TERMINAL.slice(0, shown).map((l, i) => (
            <div key={i} style={{ fontFamily: mono, fontWeight: i >= 3 ? 800 : 500, fontSize: i >= 3 ? 50 : 38,
              color: i === 0 ? C.muted : i >= 3 ? C.primary : C.text, whiteSpace: "pre" }}>{l}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const BrandScene: React.FC = () => {
  const { frame, fps } = useLocal(byId("brand"));
  const fill = interpolate(frame, [0, fps * 1.2], [0, 1], { extrapolateRight: "clamp" });
  const appear = spring({ frame, fps, config: { damping: 16 } });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 28, opacity: appear }}>
      <LogoMeter fill={fill} scale={1.6} />
      <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 76, color: C.text }}>
        Y 2 Waste Leftover <span style={{ color: C.primary }}>AI</span> Tokens
      </div>
      <div style={{ fontFamily: sans, fontSize: 40, color: C.text }}>Don't let them expire. Build something useful.</div>
      <div style={{ fontFamily: sans, fontSize: 24, color: C.muted, marginTop: 20 }}>
        AI narration · real projects · not affiliated with Anthropic
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = {
  meter: MeterScene, question: QuestionScene, result: ResultScene, brand: BrandScene,
};

export const Sample: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("sample/narration.wav")} />
      {timing.lines.map((l, i) => {
        const from = Math.round(l.start * fps);
        const next = timing.lines[i + 1];
        const to = next ? Math.round(next.start * fps) : durationInFrames;
        const Scene = SCENES[l.id];
        return (
          <Sequence key={l.id} from={from} durationInFrames={to - from}>
            <Scene />
          </Sequence>
        );
      })}
      <Captions />
    </AbsoluteFill>
  );
};
