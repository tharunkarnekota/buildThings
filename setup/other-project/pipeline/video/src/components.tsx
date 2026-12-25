import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, mono, sans } from "./brand";

export type Caption = { text: string; start: number; end: number };
export type Line = { id: string; text: string; start: number; end: number; captions: Caption[] };

export const Captions: React.FC<{ lines: Line[] }> = ({ lines }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cap = lines.flatMap((l) => l.captions).find((c) => t >= c.start && t < c.end);
  if (!cap) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 60 }}>
      <div style={{ background: "rgba(11,15,20,0.88)", border: `2px solid ${C.line}`, borderRadius: 14,
        padding: "12px 26px", fontFamily: sans, fontWeight: 700, fontSize: 42, color: C.text }}>{cap.text}</div>
    </AbsoluteFill>
  );
};

export const LogoMeter: React.FC<{ fill: number; scale?: number }> = ({ fill, scale = 1 }) => (
  <svg width={220 * scale} height={140 * scale} viewBox="0 0 220 140" aria-hidden="true">
    <rect x="10" y="20" width="180" height="100" rx="18" fill="none" stroke={C.text} strokeWidth="8" />
    <rect x="194" y="52" width="16" height="36" rx="5" fill={C.text} />
    <rect x="26" y="36" width={44 * fill} height="68" rx="8" fill={C.primary} />
    <text x="130" y="86" textAnchor="middle" fontFamily={mono} fontWeight={800} fontSize="40" fill={C.text}>Y2W</text>
  </svg>
);

export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - Math.round(at * fps), fps, config: { damping: 15 } });
  return <div style={{ opacity: s, transform: `translateY(${(1 - s) * 30}px)`, ...style }}>{children}</div>;
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.surface, border: `2px solid ${C.line}`, borderRadius: 20, padding: "28px 36px", ...style }}>{children}</div>
);

export const Counter: React.FC<{ from: number; to: number; start: number; dur: number; size?: number }> = ({ from, to, start, dur, size = 150 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = interpolate(frame, [start * fps, (start + dur) * fps], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <span style={{ fontFamily: mono, fontWeight: 800, fontSize: size, color: C.primary }}>{Math.round(v).toLocaleString("en-US")}</span>;
};

export const Title: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 64 }) => (
  <div style={{ fontFamily: mono, fontWeight: 800, fontSize: size, color: C.text, lineHeight: 1.15 }}>{children}</div>
);

/** Real screen recording if provided in recordings.json, otherwise a labelled placeholder. */
export const ScreenSlot: React.FC<{ src?: string; label: string }> = ({ src, label }) => (
  <div style={{ width: 1500, height: 844, borderRadius: 18, overflow: "hidden", border: `2px solid ${C.line}`, background: C.surface,
    display: "flex", alignItems: "center", justifyContent: "center" }}>
    {src ? (
      <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "contain" }} />
    ) : (
      <div style={{ textAlign: "center", padding: 60, border: `3px dashed ${C.blue}`, borderRadius: 14, margin: 40 }}>
        <div style={{ fontFamily: mono, fontSize: 30, color: C.blue, marginBottom: 16 }}>SCREEN RECORDING GOES HERE</div>
        <div style={{ fontFamily: sans, fontSize: 34, color: C.text }}>{label}</div>
      </div>
    )}
  </div>
);
