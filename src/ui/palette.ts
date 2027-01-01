import {
  blueGlassFamily,
  type ThemeFamily,
  type DisplayMode,
} from "./appearance-themes.js";

// Contrast helpers adapted from Cindy v0.1.206 userBubbleAppearance.ts.
// Copyright 2026 XD Inc., Apache-2.0.
export function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
function luminance(hex: string): number {
  const [r, g, b] = rgb(hex)
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
export function contrastRatio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Map the active family to CSS. Family selection, storage and system
 * appearance listeners belong to the application that owns the document. */
export function applyPalette(
  root: HTMLElement,
  family: ThemeFamily,
  mode: DisplayMode,
) {
  const colors = family[mode];
  const glass = family.glass?.[mode];
  if (glass) root.dataset.glassPalette = family.id;
  else delete root.dataset.glassPalette;
  for (const key of ["start", "end", "glow", "link", "bubble"] as const)
    root.style.setProperty("--glass-" + key, glass?.[key] ?? "");
  root.style.setProperty("--glass-action", glass ? (colors?.accent ?? "") : "");
  // Message fills can be much lighter than the primary button.
  const bubbleInk =
    glass && colors && contrastRatio(glass.bubble, "#ffffff") < 4.5
      ? colors.text
      : "#ffffff";
  root.style.setProperty("--glass-bubble-ink", glass ? bubbleInk : "");
  // Keep the legacy light reader unchanged outside the opt-in design.
  // All surfaces in the new design, including portals, use the preset's palette.
  const useBaseColors =
    family.id === blueGlassFamily.id &&
    mode === "light" &&
    root.dataset.design !== "desktop";
  if (colors && !useBaseColors) {
    root.dataset.palette = family.id;
    for (const [name, value] of Object.entries(colors))
      root.style.setProperty("--palette-" + name, value);
    const { accent, canvas, panel, text } = colors;
    const onAccent =
      contrastRatio(accent, "#ffffff") >= 4.5 ? "#ffffff" : "#000000";
    const link =
      Math.min(contrastRatio(accent, canvas), contrastRatio(accent, panel)) >=
      4.5
        ? accent
        : text;
    root.style.setProperty("--palette-on-accent", onAccent);
    root.style.setProperty(
      "--palette-press",
      onAccent === "#ffffff" ? "#000000" : "#ffffff",
    );
    root.style.setProperty("--palette-link", glass?.link ?? link);
  } else {
    delete root.dataset.palette;
    for (const key of [
      "canvas",
      "panel",
      "text",
      "accent",
      "on-accent",
      "press",
      "link",
    ])
      root.style.removeProperty("--palette-" + key);
  }
}
