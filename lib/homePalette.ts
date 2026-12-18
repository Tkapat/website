/**
 * Per-section palette for the home page. The global WebGL backdrop reads
 * `chrome`/`glow`, while the HUD text reads the ink colours through CSS
 * variables so everything shifts together when the pager moves.
 */
export type HomePalette = {
  /** LiquidChrome tint. */
  chrome: string;
  /** Soft radial bloom behind the title. */
  glow: string;
  accent: string;
  /** Main display text. */
  ink: string;
  /** Secondary / body text. */
  soft: string;
  /** Chip + button outlines. */
  chip: string;
  /** Inactive pager dots. */
  dot: string;
  speed: number;
  amplitude: number;
  exposure: number;
  silver?: boolean;
};

export const HOME_PALETTES: HomePalette[] = [
  {
    // Computer Science — warm amber chrome.
    chrome: "#FFAE0B",
    glow: "#FFAE0B",
    accent: "#FFAE0B",
    ink: "#FFF7E6",
    soft: "rgba(255, 247, 230, 0.66)",
    chip: "rgba(255, 247, 230, 0.72)",
    dot: "rgba(255, 247, 230, 0.3)",
    speed: 0.17,
    amplitude: 0.32,
    exposure: 1.05,
  },
  {
    // Space Science — deep royal blue chrome.
    chrome: "#2C4CA8",
    glow: "#5B7CFF",
    accent: "#7FA8FF",
    ink: "#E7EEFF",
    soft: "rgba(231, 238, 255, 0.66)",
    chip: "rgba(231, 238, 255, 0.72)",
    dot: "rgba(231, 238, 255, 0.3)",
    speed: 0.15,
    amplitude: 0.34,
    exposure: 1.12,
  },
  {
    // Sketch / Painting — dark silver chrome with light ink.
    chrome: "#B4BAC5",
    glow: "#D6DBE4",
    accent: "#C7CDD8",
    ink: "#F1F4F9",
    soft: "rgba(241, 244, 249, 0.7)",
    chip: "rgba(241, 244, 249, 0.66)",
    dot: "rgba(241, 244, 249, 0.3)",
    speed: 0.14,
    amplitude: 0.28,
    exposure: 1.55,
    silver: true,
  },
];
