import React from "react";
import {
  AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import timing from "../public/mt/timing.json";
import clipsData from "../public/money-tracker/clips/clips.json";
import { C, mono, sans } from "./brand";
import { Captions, Card, Line, LogoMeter, Pop } from "./components";

const lines = timing.lines as Line[];
type Clip = { file: string; marks: Record<string, number>; dur: number };
const clips = clipsData.clips as Record<string, Clip>;
const PROMPT = clipsData.prompt as string;
import buildData from "../public/money-tracker/build.json";
const BUILD = buildData as { model: string | null; tools: { tool: string; file: string; lines: number | null }[]; result: { duration_s: number; turns: number; ok: boolean }; file_lines: number; file_kb: number; code: string[] };

const L = (id: string) => lines.find((l) => l.id === id)!;
const group = (id: string) => id.split("-")[0];
const groups = Array.from(new Set(lines.map((l) => group(l.id))));
const gStart = (g: string) => lines.find((l) => group(l.id) === g)!.start;
const rel = (id: string) => L(id).start - gStart(group(id));

// ---------- building blocks ----------

const Label: React.FC<{ children: React.ReactNode; at?: number }> = ({ children, at = 0 }) => (
  <Pop at={at} style={{ position: "absolute", top: 48, left: 80 }}>
    <div style={{ background: C.primary, color: C.bg, fontFamily: mono, fontWeight: 800, fontSize: 30, padding: "10px 22px", borderRadius: 10 }}>{children}</div>
  </Pop>
);

/** A recorded app clip from mark `from`, fitted to `dur` seconds (gentle speed change, never extreme). */
const AppClip: React.FC<{ name: string; from: string; to?: string; dur: number; w?: number; zoom?: boolean }> = ({ name, from, to, dur, w = 1440, zoom }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const c = clips[name];
  const start = c.marks[from] ?? 0;
  const end = to ? c.marks[to] ?? c.dur : c.dur;
  const rate = Math.min(2.2, Math.max(0.6, (end - start) / dur));
  const s = zoom ? interpolate(f, [0, dur * fps], [1, 1.06]) : 1;
  return (
    <div style={{ width: w, height: (w * 9) / 16, borderRadius: 18, overflow: "hidden", border: `3px solid ${C.line}`, boxShadow: "0 30px 80px -30px rgba(0,0,0,.8)", background: "#fff" }}>
      <OffthreadVideo src={staticFile(c.file)} startFrom={Math.round(start * fps)} playbackRate={rate} muted
        style={{ width: "100%", height: "100%", transform: `scale(${s})` }} />
    </div>
  );
};

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 70 }}>{children}</AbsoluteFill>
);

const Chips: React.FC<{ items: string[]; at: number; step?: number }> = ({ items, at, step = 0.35 }) => (
  <div style={{ display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" }}>
    {items.map((t, i) => (
      <Pop key={t} at={at + i * step}><Card style={{ padding: "12px 22px", fontFamily: mono, fontSize: 28, color: C.primary }}>{t}</Card></Pop>
    ))}
  </div>
);

// ---------- scenes ----------

const Hook: React.FC = () => {
  const dur = L("hook-2").end - gStart("hook") + 0.4;
  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", gap: 60, padding: "0 80px 70px" }}>
      <div style={{ width: 640, display: "flex", flexDirection: "column", gap: 22 }}>
        <Pop at={0.2}><div style={{ fontFamily: mono, fontSize: 26, color: C.muted, letterSpacing: 3 }}>LEFTOVER AI USAGE → USEFUL APP</div></Pop>
        <Pop at={0.5}><div style={{ fontFamily: mono, fontWeight: 800, fontSize: 84, lineHeight: 1.05, color: C.text }}>I built a<br /><span style={{ color: C.primary }}>Money Tracker</span></div></Pop>
        <Pop at={rel("hook-2") + 2.2}><div style={{ fontFamily: sans, fontSize: 34, color: C.text }}>Full prompt at the end. Build it yourself.</div></Pop>
      </div>
      <Pop at={0.8}><AppClip name="features" from="summary" to="search" dur={dur} w={1040} /></Pop>
    </AbsoluteFill>
  );
};

const TypeScene: React.FC = () => {
  const dur = L("type-2").end - gStart("type") + 0.3;
  return (
    <Stage>
      <Label>1 · TYPE &amp; CONFIRM</Label>
      <AppClip name="type" from="start" dur={dur} zoom />
      <div style={{ position: "absolute", top: 40, right: 80 }}>
        <Chips items={["₹ Amount", "Item", "Category", "Payment app"]} at={rel("type-2") + 1.2} />
      </div>
    </Stage>
  );
};

/** Illustration of the two mic modes (the mic works inside the browser/Claude, not in automated recordings). */
const Phone: React.FC<{ mode: "confirm" | "auto" }> = ({ mode }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const said = mode === "confirm" ? "auto 80 cash" : "groceries 640 from PhonePe";
  const typed = said.slice(0, Math.max(0, Math.floor((t - 1.2) * 14)));
  const listening = t > 0.8 && t < 1.4 + said.length / 14;
  const done = t > 1.6 + said.length / 14;
  const card = spring({ frame: f - Math.round((1.8 + said.length / 14) * fps), fps, config: { damping: 15 } });
  return (
    <div style={{ width: 420, height: 800, borderRadius: 56, background: "#111", padding: 14, boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)" }}>
      <div style={{ width: "100%", height: "100%", borderRadius: 44, background: "#fff", overflow: "hidden", position: "relative", fontFamily: sans }}>
        <div style={{ background: "#0a5cff", color: "#fff", padding: "34px 24px 26px" }}>
          <div style={{ fontWeight: 800, fontSize: 22 }}>Money Tracker</div>
          <div style={{ fontWeight: 800, fontSize: 46, marginTop: 10 }}>{mode === "auto" && done ? "₹2,130" : "₹1,490"}</div>
          <div style={{ fontSize: 16, opacity: 0.85 }}>spent this month</div>
        </div>
        <div style={{ margin: 18, border: "2px solid #e4e7ec", borderRadius: 16, padding: 16, minHeight: 70, fontSize: 22, color: typed ? "#11141a" : "#9aa3b2" }}>
          {typed || "Say a spend…"}{listening && <span style={{ color: "#ffb400" }}> ▍</span>}
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 8, height: 60, alignItems: "center" }}>
          {listening && Array.from({ length: 9 }).map((_, i) => (
            <div key={i} style={{ width: 8, borderRadius: 4, background: "#ffb400", height: 14 + Math.abs(Math.sin(t * 9 + i)) * 40 }} />
          ))}
        </div>
        <div style={{ position: "absolute", bottom: 26, left: 18, right: 18, display: "flex", gap: 10 }}>
          <div style={{ flex: 1, background: mode === "confirm" ? "#ffb400" : "#f3f5f9", borderRadius: 18, padding: "18px 0", textAlign: "center", fontWeight: 700, fontSize: 18,
            outline: mode === "confirm" && listening ? "4px solid #B6FF3B" : "none" }}>Speak a spend</div>
          <div style={{ flex: 1, background: mode === "auto" ? "#ffb400" : "#f3f5f9", borderRadius: 18, padding: "18px 0", textAlign: "center", fontWeight: 700, fontSize: 18,
            outline: mode === "auto" && listening ? "4px solid #B6FF3B" : "none" }}>Save a spend</div>
        </div>
        {mode === "confirm" && (
          <div style={{ position: "absolute", left: 18, right: 18, top: 300, transform: `translateY(${(1 - card) * 60}px)`, opacity: card,
            border: "2px solid #0a5cff", borderRadius: 18, padding: 18, background: "#fff" }}>
            <div style={{ fontWeight: 700, fontSize: 18 }}>Check before saving</div>
            <div style={{ fontWeight: 800, fontSize: 44, margin: "6px 0" }}>₹80</div>
            <div style={{ fontSize: 18, color: "#5d6573" }}>Auto · Travel · Cash</div>
            <div style={{ marginTop: 14, background: "#00a05a", color: "#fff", borderRadius: 12, padding: "12px 0", textAlign: "center", fontWeight: 700 }}>Save spend</div>
          </div>
        )}
        {mode === "auto" && (
          <div style={{ position: "absolute", left: 18, right: 18, bottom: 110, transform: `translateY(${(1 - card) * 40}px)`, opacity: card,
            background: "#11141a", color: "#fff", borderRadius: 14, padding: "14px 16px", display: "flex", justifyContent: "space-between", fontSize: 17 }}>
            <span>Saved ₹640 · Groceries · PhonePe</span><b style={{ color: "#B6FF3B" }}>Edit</b>
          </div>
        )}
      </div>
    </div>
  );
};

const MicScene: React.FC<{ mode: "confirm" | "auto" }> = ({ mode }) => (
  <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 110, paddingBottom: 60 }}>
    <Label>{mode === "confirm" ? "2 · SPEAK & CONFIRM" : "3 · SPEAK & AUTO-SAVE"}</Label>
    <Phone mode={mode} />
    <div style={{ width: 700, display: "flex", flexDirection: "column", gap: 22 }}>
      {(mode === "confirm"
        ? ["Tap “Speak a spend”", "Say it: “auto 80 cash”", "Check the card, then Save"]
        : ["Tap “Save a spend”", "Say it: “groceries 640 from PhonePe”", "Saved instantly. Tap Edit if needed"]
      ).map((t, i) => (
        <Pop key={t} at={0.6 + i * 1.3}><Card style={{ fontFamily: sans, fontWeight: 700, fontSize: 36, color: C.text, display: "flex", gap: 18 }}>
          <span style={{ color: C.primary, fontFamily: mono }}>{i + 1}</span>{t}</Card></Pop>
      ))}
      {mode === "auto" && (
        <Pop at={rel("mic2-2")} style={{ display: "flex", gap: 16 }}>
          <Card style={{ flex: 1, fontFamily: sans, fontSize: 26, color: C.text }}><b style={{ color: C.blue }}>Check card</b><br />when details matter</Card>
          <Card style={{ flex: 1, fontFamily: sans, fontSize: 26, color: C.text }}><b style={{ color: C.primary }}>Auto-save</b><br />for quick daily spends</Card>
        </Pop>
      )}
      <div style={{ fontFamily: sans, fontSize: 18, color: C.muted }}>Illustration of the voice feature</div>
    </div>
  </AbsoluteFill>
);

const PartsScene: React.FC = () => {
  const dur = L("parts-1").end - gStart("parts") + 0.3;
  const parts = ["Amount", "Item", "Category", "Payment app", "Date"];
  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", gap: 50, padding: "0 70px 70px" }}>
      <Label>ONE SENTENCE → ALL DETAILS</Label>
      <AppClip name="yday" from="start" dur={dur} w={1180} />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {parts.map((p, i) => (
          <Pop key={p} at={1.4 + i * 0.9}><Card style={{ width: 460, fontFamily: mono, fontSize: 34, color: i === 4 ? C.primary : C.text }}>✓ {p}{i === 4 ? " (yesterday)" : ""}</Card></Pop>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const GangScene: React.FC = () => {
  const dur = L("gang-2").end - gStart("gang") + 0.3;
  return (
    <Stage>
      <Label>YOUR GANG · AUTO SPLIT</Label>
      <AppClip name="gang" from="start" dur={dur} />
      <Pop at={rel("gang-2") + 4.5} style={{ position: "absolute", bottom: 175 }}>
        <Card style={{ fontFamily: mono, fontWeight: 800, fontSize: 52, color: C.primary }}>₹450 ÷ 3 = ₹150 each</Card>
      </Pop>
    </Stage>
  );
};

const FEATURES: { name: string; mark: string; next: string; line: string; part: number; of: number }[] = [
  { name: "Monthly summary", mark: "summary", next: "cat", line: "feat-1", part: 0, of: 1 },
  { name: "Category chart", mark: "cat", next: "app", line: "feat-2", part: 0, of: 3 },
  { name: "Payment app chart", mark: "app", next: "ppl", line: "feat-2", part: 1, of: 3 },
  { name: "Friends' share", mark: "ppl", next: "search", line: "feat-2", part: 2, of: 3 },
  { name: "Search", mark: "search", next: "edit", line: "feat-3", part: 0, of: 3 },
  { name: "Edit", mark: "edit", next: "delete", line: "feat-3", part: 1, of: 3 },
  { name: "Delete + undo", mark: "delete", next: "csv", line: "feat-3", part: 2, of: 3 },
  { name: "Copy as CSV", mark: "csv", next: "end", line: "feat-4", part: 0, of: 1 },
  { name: "Nothing to install", mark: "summary", next: "cat", line: "feat-5", part: 0, of: 1 },
];

const FeatureScene: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const span = (x: (typeof FEATURES)[number]) => {
    const l = L(x.line); const a = l.start - gStart("feat"); const d = (l.end - l.start + 0.35) / x.of;
    return [a + d * x.part, a + d * (x.part + 1)] as const;
  };
  const active = FEATURES.findIndex((x) => { const [a, b] = span(x); return t >= a && t < b; });
  return (
    <AbsoluteFill style={{ flexDirection: "row", alignItems: "center", gap: 50, padding: "0 70px 70px" }}>
      <Label>EVERYTHING IT CAN DO</Label>
      <div style={{ width: 420, display: "flex", flexDirection: "column", gap: 12 }}>
        {FEATURES.map((x, i) => (
          <Pop key={x.name} at={0.1 + i * 0.12}>
            <div style={{ fontFamily: mono, fontSize: 30, padding: "12px 18px", borderRadius: 12,
              background: i === active ? C.primary : C.surface, color: i === active ? C.bg : i < active ? C.muted : C.text,
              border: `2px solid ${i === active ? C.primary : C.line}` }}>{i < active ? "✓ " : ""}{x.name}</div>
          </Pop>
        ))}
      </div>
      <div style={{ width: 1300, height: 731, position: "relative" }}>
        {FEATURES.map((x) => {
          const [a, b] = span(x);
          return (
            <Sequence key={x.name} from={Math.round(a * fps)} durationInFrames={Math.max(1, Math.round((b - a) * fps))} layout="none">
              <div style={{ position: "absolute", inset: 0 }}><AppClip name="features" from={x.mark} to={x.next} dur={b - a} w={1300} /></div>
            </Sequence>
          );
        })}
        {active < 0 && t < 2 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: mono, fontWeight: 800, fontSize: 64, color: C.text }}>
            Everything, <span style={{ color: C.primary, marginLeft: 18 }}>in one app</span>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Replay of the REAL headless Claude Code build (prompt in, file written, real duration). */
const BuildReplay: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const promptLines = PROMPT.split("\n").filter(Boolean);
  const shownPrompt = Math.min(promptLines.length, Math.floor(t * 9));
  const codeStart = 2.6, codeEnd = dur - 1.8;
  const codeShown = Math.max(0, Math.floor(interpolate(t, [codeStart, codeEnd], [0, BUILD.code.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const done = t > codeEnd;
  const w = BUILD.tools.find((x) => x.tool === "Write");
  return (
    <div style={{ width: 1440, height: 810, borderRadius: 18, background: "#0d1117", border: `3px solid ${C.line}`, overflow: "hidden", fontFamily: mono, fontSize: 21, color: C.text }}>
      <div style={{ padding: "12px 20px", borderBottom: `2px solid ${C.line}`, color: C.muted, fontSize: 18 }}>Terminal · fresh Claude Code session · replay of the real build log</div>
      <div style={{ padding: "16px 24px", display: "flex", flexDirection: "column", gap: 6, height: 740, overflow: "hidden" }}>
        <div style={{ color: C.blue }}>{"> "}{promptLines.slice(0, Math.min(shownPrompt, 3)).join(" ").slice(0, 150)}…</div>
        <div style={{ color: C.muted }}>  (pasted prompt · {PROMPT.length.toLocaleString("en-US")} characters)</div>
        {t > 1.6 && <div style={{ color: C.primary, marginTop: 8 }}>● Write({w?.file || "index.html"})</div>}
        <div style={{ color: "#9aa3b2", fontSize: 17, lineHeight: 1.35, whiteSpace: "pre", overflow: "hidden", height: 520,
          display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          {BUILD.code.slice(Math.max(0, codeShown - 26), codeShown).map((l, i) => <div key={i}>{l.slice(0, 120) || " "}</div>)}
        </div>
        {done && (
          <div style={{ color: C.primary, fontSize: 26, marginTop: 8 }}>
            ✓ index.html · {BUILD.file_lines.toLocaleString("en-US")} lines · {BUILD.file_kb} KB · built in {Math.floor(BUILD.result.duration_s / 60)}m {BUILD.result.duration_s % 60}s
          </div>
        )}
      </div>
    </div>
  );
};

const PromptScene: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p2 = rel("prompt-2");
  const total = L("prompt-2").end - gStart("prompt") + 0.3;
  const scroll = interpolate(f, [p2 * fps, total * fps], [0, -1500], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <Stage>
      <Label>ONE PROMPT → THE WHOLE APP</Label>
      {f < p2 * fps ? (
        <BuildReplay dur={p2} />
      ) : (
        <div style={{ width: 1400, height: 760, borderRadius: 18, background: C.surface, border: `3px solid ${C.line}`, overflow: "hidden", position: "relative" }}>
          <div style={{ position: "relative", zIndex: 1, background: C.surface, padding: "16px 24px", borderBottom: `2px solid ${C.line}`, fontFamily: mono, fontSize: 22, color: C.primary }}>build-prompt.txt · full text in the description ↓</div>
          <div style={{ height: 700, overflow: "hidden" }}>
            <div style={{ padding: "24px 36px", transform: `translateY(${scroll}px)`, fontFamily: mono, fontSize: 24, lineHeight: 1.5, color: C.text, whiteSpace: "pre-wrap" }}>{PROMPT}</div>
          </div>
        </div>
      )}
    </Stage>
  );
};

const EndScene: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 26, paddingBottom: 80 }}>
      <LogoMeter fill={interpolate(f, [0, fps], [0, 1], { extrapolateRight: "clamp" })} scale={1.4} />
      <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 70, color: C.text }}>Y 2 Waste Leftover <span style={{ color: C.primary }}>AI</span> Tokens</div>
      <div style={{ fontFamily: sans, fontSize: 40, color: C.text }}>Don't let them expire. Build something useful.</div>
      <Pop at={0.8}><div style={{ fontFamily: mono, fontSize: 30, color: C.bg, background: C.primary, padding: "12px 26px", borderRadius: 10 }}>SUBSCRIBE · NEW BUILD EVERY SATURDAY</div></Pop>
      <div style={{ fontFamily: sans, fontSize: 20, color: C.muted }}>AI narration · real app · not affiliated with Anthropic</div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC> = {
  hook: Hook, type: TypeScene, mic1: () => <MicScene mode="confirm" />, mic2: () => <MicScene mode="auto" />,
  parts: PartsScene, gang: GangScene, feat: FeatureScene, prompt: PromptScene, end: EndScene,
};

export const MT: React.FC = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Audio src={staticFile("mt/narration.wav")} />
      {groups.map((g, i) => {
        const from = Math.round(gStart(g) * fps);
        const to = groups[i + 1] ? Math.round(gStart(groups[i + 1]) * fps) : durationInFrames;
        const Scene = SCENES[g];
        return <Sequence key={g} from={from} durationInFrames={to - from}><Scene /></Sequence>;
      })}
      <Captions lines={lines} />
    </AbsoluteFill>
  );
};
