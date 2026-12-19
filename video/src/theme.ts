import { loadFont as loadSans } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadMono } from "@remotion/google-fonts/IBMPlexMono";

export const WIDTH = 1920;
export const HEIGHT = 1080;
export const FPS = 30;

export const SANS = loadSans("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
export const MONO = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;

export const C = {
  bg: "#000000",
  surface: "#101012",
  raised: "#1b1b1f",
  text: "#f5f5f7",
  muted: "#a1a1a6",
  line: "rgba(255, 255, 255, 0.12)",
  gold: "#f5b942",
  goldInk: "#1b1303",
  blue: "#5aa9ff",
  sdg: "#c5192d",
};

export const CHROME = "linear-gradient(180deg, #ffffff 25%, #a4a4ae)";
export const gold = (alpha: number) => `rgba(245, 185, 66, ${alpha})`;
