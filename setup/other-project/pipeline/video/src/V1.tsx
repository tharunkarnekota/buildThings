import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import timing from "../public/v1/timing.json";
import recordings from "../public/v1/recordings.json";
import { C, mono, sans } from "./brand";
import { Captions, Card, Counter, Line, LogoMeter, Pop, ScreenSlot, Title } from "./components";

// Real numbers: videos/v1-token-tracker/token-report.md (session snapshot, end 2026-12-06 16:44 IST).
const N = { first: 2_740_691, total: 30_307_703, cachePct: 95.9, main: 27_657_661, sub: 2_650_042, dupes: 238, tests: 14 };

const lines = timing.lines as Line[];
const rec = recordings as Record<string, string>;
const scene = (id: string) => id.split("-")[0];
const sceneIds = Array.from(new Set(lines.map((l) => scene(l.id))));
/** start time (s) of a line, relative to its scene start */
const rel = (lineId: string) => {
  const l = lines.find((x) => x.id === lineId)!;
  const first = lines.find((x) => scene(x.id) === scene(lineId))!;
  return l.start - first.start;
};

const Center: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 32 }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap, padding: "80px 120px 150px" }}>{children}</AbsoluteFill>
);

const S1: React.FC = () => (
  <Center>
    <div style={{ fontFamily: mono, fontSize: 32, color: C.muted, letterSpacing: 3 }}>ONE DAY · ONE CONVERSATION · TOKENS PROCESSED</div>
    <Counter from={0} to={N.total} start={0.3} dur={3.2} size={170} />
    <Pop at={rel("s1-2")}><Title size={96}>Where did they <span style={{ color: C.primary }}>go?</span></Title></Pop>
  </Center>
);

const S2: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <Center gap={26}>
      <LogoMeter fill={interpolate(f, [0, fps * 1.2], [0, 1], { extrapolateRight: "clamp" })} scale={1.5} />
      <Title size={72}>Y 2 Waste Leftover <span style={{ color: C.primary }}>AI</span> Tokens</Title>
      <div style={{ fontFamily: sans, fontSize: 38, color: C.text }}>Real projects · real recordings · real numbers</div>
      <Pop at={rel("s2-2")}><div style={{ fontFamily: sans, fontSize: 24, color: C.muted }}>AI narration · real projects · not affiliated with Anthropic</div></Pop>
    </Center>
  );
};

const LimitBar: React.FC<{ label: string; period: number }> = ({ label, period }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = ((f / fps) % period) / period;
  return (
    <div style={{ width: 1300, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ fontFamily: mono, fontSize: 32, color: C.text }}>{label}</div>
      <div style={{ height: 40, borderRadius: 20, background: C.line, overflow: "hidden" }}>
        <div style={{ width: `${(1 - p) * 100}%`, height: "100%", background: C.primary }} />
      </div>
    </div>
  );
};

const S3: React.FC = () => (
  <Center gap={44}>
    <LimitBar label="5-hour session limit" period={4} />
    <LimitBar label="Weekly limit" period={9} />
    <Pop at={rel("s3-3")} style={{ display: "flex", gap: 24 }}>
      {["Planning?", "Debugging?", "Big files?"].map((q) => (
        <Card key={q} style={{ fontFamily: mono, fontSize: 40, color: C.blue }}>{q}</Card>
      ))}
    </Pop>
  </Center>
);

const S4: React.FC = () => (
  <Center gap={24}>
    <ScreenSlot src={rec.s4} label=".claude/projects folder → one JSONL line with the usage block highlighted (blur your username)" />
    <Pop at={rel("s4-2")} style={{ position: "absolute", bottom: 150, display: "flex", gap: 16 }}>
      {["input", "output", "cache creation", "cache read"].map((k) => (
        <Card key={k} style={{ padding: "14px 22px", fontFamily: mono, fontSize: 28, color: k === "cache read" ? C.primary : C.text }}>{k}</Card>
      ))}
    </Pop>
  </Center>
);

const S5: React.FC = () => (
  <Center>
    <ScreenSlot src={rec.s5} label="Claude Code: the prompt describing tokens.py, then Claude creating tokens.py and test_tokens.py" />
  </Center>
);

const S6: React.FC = () => (
  <Center>
    <ScreenSlot src={rec.s6} label="Terminal: the duplicate check, then the 'Duplicate records skipped' line in the report" />
    <Pop at={rel("s6-3")} style={{ position: "absolute", bottom: 160 }}>
      <Card style={{ fontFamily: mono, fontWeight: 800, fontSize: 52, color: C.primary }}>{N.dupes} duplicates removed</Card>
    </Pop>
  </Center>
);

const S7: React.FC = () => (
  <Center>
    <ScreenSlot src={rec.s7} label="Build log with PHASE marker lines, then: python -m unittest → Ran 14 tests … OK" />
    <Pop at={rel("s7-2") + 4} style={{ position: "absolute", bottom: 160 }}>
      <Card style={{ fontFamily: mono, fontWeight: 800, fontSize: 52, color: C.primary }}>Ran {N.tests} tests · OK</Card>
    </Pop>
  </Center>
);

const S8: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const ringT = interpolate(f, [rel("s8-2") * fps + 30, rel("s8-2") * fps + 75], [0, N.cachePct / 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const r = 120, circ = 2 * Math.PI * r;
  return (
    <Center gap={40}>
      <div style={{ display: "flex", gap: 80, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontFamily: mono, fontSize: 30, color: C.muted }}>TOKENS PROCESSED</div>
          <Counter from={N.first} to={N.total} start={rel("s8-2")} dur={2.5} size={120} />
          <div style={{ fontFamily: sans, fontSize: 30, color: C.muted }}>first run: {N.first.toLocaleString("en-US")}</div>
        </div>
        <svg width="300" height="300" viewBox="0 0 300 300" role="img" aria-label="Share of cache reads">
          <circle cx="150" cy="150" r={r} fill="none" stroke={C.line} strokeWidth="34" />
          <circle cx="150" cy="150" r={r} fill="none" stroke={C.primary} strokeWidth="34" strokeLinecap="round"
            strokeDasharray={`${circ * ringT} ${circ}`} transform="rotate(-90 150 150)" />
          <text x="150" y="150" textAnchor="middle" fontFamily={mono} fontWeight={800} fontSize="56" fill={C.text}>{(ringT * 100).toFixed(1)}%</text>
          <text x="150" y="192" textAnchor="middle" fontFamily={sans} fontSize="24" fill={C.muted}>cache reads</text>
        </svg>
      </div>
      <Pop at={rel("s8-4")} style={{ width: 1300 }}>
        <div style={{ display: "flex", height: 54, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ flex: N.main, background: C.blue, display: "flex", alignItems: "center", paddingLeft: 20, fontFamily: mono, fontSize: 26, color: C.bg }}>main conversation {N.main.toLocaleString("en-US")}</div>
          <div style={{ flex: N.sub * 3, background: C.primary, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontSize: 24, color: C.bg }}>helpers {N.sub.toLocaleString("en-US")}</div>
        </div>
        <div style={{ fontFamily: sans, fontSize: 20, color: C.muted, marginTop: 8 }}>Helper segment widened for readability; numbers are exact.</div>
      </Pop>
    </Center>
  );
};

const S9: React.FC = () => (
  <Center gap={28}>
    {[["1", "Type /clear when you switch tasks", "s9-1"], ["2", "Keep CLAUDE.md short", "s9-2"], ["3", "Use subagents on purpose", "s9-2"]].map(([n, t, at], i) => (
      <Pop key={n} at={rel(at) + (i === 2 ? 4 : 1)}>
        <Card style={{ width: 1200, display: "flex", gap: 32, alignItems: "center" }}>
          <span style={{ fontFamily: mono, fontWeight: 800, fontSize: 64, color: C.primary }}>{n}</span>
          <span style={{ fontFamily: sans, fontWeight: 700, fontSize: 46, color: C.text }}>{t}</span>
        </Card>
      </Pop>
    ))}
    <Pop at={rel("s9-3")}><div style={{ fontFamily: sans, fontSize: 26, color: C.muted }}>Savings not measured yet — coming in a future video.</div></Pop>
  </Center>
);

const S10: React.FC = () => (
  <Center gap={30}>
    <LogoMeter fill={1} scale={1.2} />
    <Title size={60}>What should I build next?</Title>
    <div style={{ fontFamily: sans, fontSize: 36, color: C.text }}>Tell me in the comments · Subscribe for the next build</div>
    <Pop at={rel("s10-2")}><div style={{ fontFamily: sans, fontSize: 40, color: C.primary }}>Don't let them expire. Build something useful.</div></Pop>
  </Center>
);

const SCENES: Record<string, React.FC> = { s1: S1, s2: S2, s3: S3, s4: S4, s5: S5, s6: S6, s7: S7, s8: S8, s9: S9, s10: S10 };

export const V1: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("v1/narration.wav")} />
      {sceneIds.map((sid, i) => {
        const from = Math.round(lines.find((l) => scene(l.id) === sid)!.start * fps);
        const nextId = sceneIds[i + 1];
        const to = nextId ? Math.round(lines.find((l) => scene(l.id) === nextId)!.start * fps) : durationInFrames;
        const Scene = SCENES[sid];
        return <Sequence key={sid} from={from} durationInFrames={to - from}><Scene /></Sequence>;
      })}
      <Captions lines={lines} />
    </AbsoluteFill>
  );
};
