import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { C, mono } from "./brand";

// Reusable 3D scene: floating "token" coins in a glowing particle field, slow cinematic camera.
const Particles: React.FC<{ count: number }> = ({ count }) => {
  const frame = useCurrentFrame();
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) { a[i * 3] = (rnd() - 0.5) * 30; a[i * 3 + 1] = (rnd() - 0.5) * 18; a[i * 3 + 2] = -rnd() * 30; }
    return a;
  }, [count]);
  return (
    <points rotation={[0, frame * 0.0015, 0]}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.06} color={C.primary} transparent opacity={0.8} blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
};

const Token: React.FC<{ x: number; y: number; z: number; phase: number; scale?: number }> = ({ x, y, z, phase, scale = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <group position={[x, y + Math.sin(frame / 30 + phase) * 0.25, z]} rotation={[Math.PI / 2, 0, frame * 0.02 + phase]} scale={scale}>
      <mesh>
        <cylinderGeometry args={[1, 1, 0.16, 64]} />
        <meshStandardMaterial color={C.primary} emissive={C.primary} emissiveIntensity={0.35} metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <torusGeometry args={[0.7, 0.05, 16, 64]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const z = interpolate(frame, [0, durationInFrames], [12, 7.5]);
  const x = interpolate(frame, [0, durationInFrames], [-1.5, 1.2]);
  return <perspectiveCamera position={[x, 0.4, z]} />;
};

export const Intro3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const title = interpolate(frame, [fps * 1.5, fps * 2.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, #121a24 0%, ${C.bg} 70%)` }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 45, position: [0, 0.4, 12] }}>
        <CameraRig />
        <ambientLight intensity={0.25} />
        <pointLight position={[4, 4, 6]} intensity={60} color="#ffffff" />
        <pointLight position={[-5, -2, 2]} intensity={30} color={C.blue} />
        <Particles count={1800} />
        <Token x={0} y={0.3} z={0} phase={0} scale={1.3} />
        <Token x={-3.2} y={-0.8} z={-3} phase={1.7} scale={0.7} />
        <Token x={3.4} y={1.1} z={-4} phase={3.1} scale={0.6} />
      </ThreeCanvas>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 140, opacity: title }}>
        <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 72, color: C.text, textShadow: `0 0 30px ${C.primary}66` }}>
          Y 2 Waste Leftover <span style={{ color: C.primary }}>AI</span> Tokens
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
