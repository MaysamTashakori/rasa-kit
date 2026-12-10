// Rasa Kit · theme.js — one global colour engine: seed, accent, surface, contrast, mode, motion. MIT.
// Applies to every page that imports layout.js (the shell/site) or superAdmin; saved on the device.
//
//   import { applyTheme, setTheme, themeCss, resetTheme, THEME_PRESETS } from "./theme.js";
//   setTheme({ seed:"#0b6f76", accent:"#e7c66a", surface:34, contrast:"high", mode:"auto" });
//
// The engine writes one <style id="rk-theme"> with light and dark token blocks, so a custom theme
// wins over the palette files without editing them. Any palette can still be chosen in the dock;
// choosing a palette clears the custom seed.

const KEY = "rkThemeCfg";
const STYLE_ID = "rk-theme";
const html = document.documentElement;

export const THEME_PRESETS = [
  ["فیروزه", "#0b6f76", "#e7c66a"], ["زعفران", "#9c5f0c", "#1f4fbf"], ["انار", "#a51c34", "#e7c66a"],
  ["پسته", "#5c7a24", "#b8324b"], ["لاجورد", "#1c3c96", "#c9a24c"], ["سپه", "#f5821f", "#fbbf24"],
  ["شب و زر", "#8a6a2a", "#e3c37a"], ["یزد", "#9c4f22", "#1c9a9a"], ["گل", "#b23a68", "#e7c66a"],
];
export const ACCENT_PRESETS = ["#d8b25a", "#e7a33e", "#1fb5b0", "#b8324b", "#1f4fbf", "#7d9b34"];

export const THEME_DEFAULTS = {
  custom: false, seed: "#0b6f76", accent: "#e7c66a", surface: 34, contrast: "normal",
  mode: "", motion: "full", read: 70, radius: "", density: "", font: "",
};

/* ---------- colour math (sRGB) ---------- */
const clamp = (n, a = 0, b = 255) => Math.max(a, Math.min(b, n));
const hex = (h) => {
  let s = String(h || "").trim().replace("#", "");
  if (s.length === 3) s = [...s].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(s)) return null;
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
};
const toHex = (rgb) => "#" + rgb.map((n) => clamp(Math.round(n)).toString(16).padStart(2, "0")).join("");
const mix = (a, b, t) => {
  const A = hex(a) || [0, 0, 0], B = hex(b) || [255, 255, 255];
  return toHex(A.map((n, i) => n + (B[i] - n) * t));
};
const lum = (h) => {
  const [r, g, b] = (hex(h) || [0, 0, 0]).map((n) => {
    n /= 255;
    return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
/** black or white ink, whichever reads better on the colour */
export const inkOn = (c) => (ratio(c, "#0b0b0b") >= ratio(c, "#ffffff") ? "#0b0b0b" : "#ffffff");
/** darken a fill until it carries 4.5:1 against paper, keeping its hue */
const textOnPaper = (c, paper = "#ffffff") => {
  let x = c, i = 0;
  while (ratio(x, paper) < 4.5 && i < 12) { x = mix(x, "#000000", 0.09); i++; }
  return x;
};

/** the exact CSS for a theme config */
export function themeCss(cfg = THEME_DEFAULTS) {
  const c = { ...THEME_DEFAULTS, ...cfg };
  if (!c.custom) return "";
  const seed = hex(c.seed) ? c.seed : "#0b6f76";
  const accent = hex(c.accent) ? c.accent : "#e7c66a";
  const s = c.surface / 100;
  const ink = "#0c0d0d";
  const light = {
    bg: mix("#f6f6f3", seed, s * 0.16), bg2: mix("#efefeb", seed, s * 0.24), card: mix("#ffffff", seed, s * 0.1),
    line: mix("#e5e5e1", seed, 0.18 + s * 0.18), mute: mix("#5b5f63", seed, 0.14 + s * 0.08),
    pri: textOnPaper(seed, "#ffffff"), pri2: mix(seed, "#ffffff", 0.26),
  };
  const dark = {
    bg: "#000000", bg2: mix("#0a0a0a", seed, s * 0.3), card: mix("#0e0e0e", seed, s * 0.34),
    line: mix("#1c1c1c", seed, 0.3 + s * 0.12), mute: mix("#8e9391", seed, 0.24),
    pri: lightenForBlack(seed), pri2: lightenForBlack(mix(seed, "#ffffff", 0.18)),
  };
  const lightInk = c.contrast === "high" ? mix(light.mute, ink, 0.5) : light.mute;
  const darkInk = c.contrast === "high" ? mix(dark.mute, "#eef1ef", 0.5) : dark.mute;
  const common = `
  --pri:${light.pri};--pri-2:${light.pri2};--pri-ink:${inkOn(light.pri)};
  --live-1:${mix(seed, accent, 0.35)};--live-2:${light.pri};--live-3:${mix(seed, "#000000", 0.22)};
  --accent:${accent};--accent-ink:${inkOn(accent)};
  --motif-1:${accent};--motif-2:${mix(seed, "#ffffff", 0.35)};--motif-3:#f4ead5;
  --night-0:${mix(seed, "#000000", 0.86)};--night-1:${mix(seed, "#000000", 0.6)};--night-2:${mix(seed, "#000000", 0.25)};
  --bg:${light.bg};--bg-2:${light.bg2};--card:${light.card};--line:${light.line};--ink:${mix(ink, seed, 0.12)};--mute:${lightInk};
  --on-live:${ikOnLive(light.pri)};--grad-text:linear-gradient(100deg,${light.pri2},${light.pri});
  --grad-live:linear-gradient(100deg,${mix(seed, accent, 0.4)},${light.pri} 55%,${mix(seed, "#000000", 0.2)});
  --glow:${mix(seed, "#ffffff", 0.55)}66;`;
  const darkCss = `
  --pri:${dark.pri};--pri-2:${dark.pri2};--pri-ink:${inkOn(dark.pri)};
  --live-1:${mix(seed, "#ffffff", 0.55)};--live-2:${dark.pri};--live-3:${mix(seed, "#ffffff", 0.15)};
  --accent:${mix(accent, "#ffffff", 0.14)};--accent-ink:${inkOn(mix(accent, "#ffffff", 0.14))};
  --motif-1:${mix(accent, "#ffffff", 0.14)};--motif-2:${mix(seed, "#ffffff", 0.45)};--motif-3:#f4ead5;
  --night-0:#000;--night-1:${mix(seed, "#000000", 0.55)};--night-2:${mix(seed, "#000000", 0.2)};
  --bg:${dark.bg};--bg-2:${dark.bg2};--card:${dark.card};--line:${dark.line};--ink:#eef1ef;--mute:${darkInk};
  --on-live:${ikOnLive(dark.pri)};--grad-text:linear-gradient(100deg,${mix(seed, "#ffffff", 0.55)},${dark.pri});
  --glow:${mix(seed, "#ffffff", 0.35)}55;`;
  return `html[data-theme=light][data-rk-theme],html:not([data-theme])[data-rk-theme]{${common}}
html[data-theme=dark][data-rk-theme]{${darkCss}}`;
}

/** white ink unless the fill is too light */
function ikOnLive(c) { return ratio(c, "#ffffff") >= 3 ? "#ffffff" : "#0b0b0b"; }
/** lift a colour until it reads on black */
function lightenForBlack(c) {
  let x = c, i = 0;
  while (ratio(x, "#000000") < 7 && i < 14) { x = mix(x, "#ffffff", 0.1); i++; }
  return x;
}

/** the saved theme */
export function themeCfg() {
  try { return { ...THEME_DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) || "{}")) }; }
  catch { return { ...THEME_DEFAULTS }; }
}

/** apply a config (custom CSS, mode, motion, reading width, corners) */
export function applyTheme(cfg = themeCfg()) {
  const c = { ...THEME_DEFAULTS, ...cfg };
  const mode = c.mode || "";
  if (mode === "auto") html.dataset.theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  else if (mode === "light" || mode === "dark") html.dataset.theme = mode;
  if (c.motion === "calm") html.dataset.motion = "calm"; else delete html.dataset.motion;
  html.style.setProperty("--rk-read", (c.read || 70) + "ch");

  let st = document.getElementById(STYLE_ID);
  if (!c.custom) { st?.remove(); html.removeAttribute("data-rk-theme"); document.dispatchEvent(new CustomEvent("rk:theme", { detail: c })); return c; }
  html.removeAttribute("data-palette");
  html.dataset.rkTheme = "1";
  if (!st) { st = document.createElement("style"); st.id = STYLE_ID; document.head.append(st); }
  st.textContent = themeCss(c);
  document.dispatchEvent(new CustomEvent("rk:theme", { detail: c }));
  return c;
}

/** merge, save and apply */
export function setTheme(patch) {
  const next = { ...themeCfg(), ...patch };
  localStorage.setItem(KEY, JSON.stringify(next));
  applyTheme(next);
  return next;
}

/** back to the palette files */
export function resetTheme() {
  localStorage.removeItem(KEY);
  document.getElementById(STYLE_ID)?.remove();
  html.style.removeProperty("--rk-read");
  delete html.dataset.motion; delete html.dataset.radius; delete html.dataset.rkTheme;
  document.dispatchEvent(new CustomEvent("rk:theme", { detail: THEME_DEFAULTS }));
}

/** download the theme as a standalone stylesheet */
export function downloadThemeCss(name = "rasa-theme.css") {
  const css = `/* Rasa Kit custom theme · ${new Date().toISOString().slice(0, 10)} */\n${themeCss(themeCfg())}\n${themeCfg().motion === "calm" ? "html[data-motion=calm] *,html[data-motion=calm] *::before,html[data-motion=calm] *::after{animation-duration:.001s!important;transition-duration:.001s!important}" : ""}`;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([css], { type: "text/css" }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}

/** follow the OS when mode is auto */
if (matchMedia("(prefers-color-scheme: dark)")) {
  matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
    if (themeCfg().mode === "auto") applyTheme();
  });
}

// apply once on import: every page that loads the kit gets the saved theme
if (typeof document !== "undefined") applyTheme();
