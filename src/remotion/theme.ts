import { loadFont as loadSans } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadDisplay } from "@remotion/google-fonts/Archivo";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

// One font loader shared by the website and Remotion Studio, so both render identically.
export const SANS = loadSans("normal", { weights: ["400", "500", "700"], subsets: ["latin"] }).fontFamily;
export const DISPLAY = loadDisplay("normal", { weights: ["800", "900"], subsets: ["latin"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#171616",
  bgDeep: "#0e0e0e",
  ink: "#f2f1f0",
  grey: "#8d8a88",
  greyDim: "#5b5857",
  line: "#2c2a2a",
  card: "#201f1f",
  paper: "#fbfbfa",
  crowdName: "#ebeaea",
} as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
