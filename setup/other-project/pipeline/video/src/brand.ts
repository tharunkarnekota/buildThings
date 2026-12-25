import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

export const mono = loadMono("normal", { weights: ["500", "800"], subsets: ["latin"] }).fontFamily;
export const sans = loadInter("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;

// Palette A — Terminal Lime (approved 6 Dec 2026)
export const C = {
  bg: "#0B0F14",
  surface: "#151B23",
  line: "#263040",
  primary: "#B6FF3B",
  blue: "#3BA4FF",
  text: "#F5F7FA",
  muted: "#8B96A5",
};
