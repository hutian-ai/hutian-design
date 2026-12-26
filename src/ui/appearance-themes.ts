// Core palette values adapted from Cindy v0.1.206, renderer/themes/builtin
// (Copyright 2026 XD Inc., Apache-2.0). Mapped to Hutian's semantic tokens.
export type DisplayMode = "light" | "dark";
export type Palette = {
  canvas: string;
  panel: string;
  text: string;
  accent: string;
};
export type ThemeFamily = {
  id: string;
  name: string;
  light?: Palette;
  dark?: Palette;
};

const palette = (
  canvas: string,
  panel: string,
  text: string,
  accent: string,
): Palette => ({ canvas, panel, text, accent });

export const defaultFamily = {
  id: "hutian",
  name: "hutianOS",
  light: palette("#ffffff", "#f2f3f5", "#313338", "#007254"),
  dark: palette("#222222", "#2b2d2f", "#dedfe1", "#03ce97"),
};
export const themeFamilies: ThemeFamily[] = [
  defaultFamily,
  {
    id: "cindy",
    name: "Cindy",
    light: palette("#f2f2ed", "#fdfdf8", "#1d1d1c", "#3c3f43"),
    dark: palette("#181818", "#1f1f1f", "#d5d5d5", "#eeeeee"),
  },
  {
    id: "classic",
    name: "Classic",
    light: palette("#f8f8f6", "#ffffff", "#262626", "#262626"),
    dark: palette("#1f1f1e", "#2c2c2a", "#d4d4d4", "#ffffff"),
  },
  {
    id: "atom-one",
    name: "Atom One",
    light: palette("#fafafa", "#ffffff", "#383a42", "#4078f2"),
    dark: palette("#282c34", "#21252b", "#abb2bf", "#61afef"),
  },
  {
    id: "solarized-light",
    name: "Solarized Light",
    light: palette("#fdf6e3", "#eee8d5", "#516770", "#859900"),
  },
  {
    id: "eclipse",
    name: "Eclipse",
    dark: palette("#0d1117", "#161b22", "#e6e6e6", "#0cd2a5"),
  },
  {
    id: "monokai-pro",
    name: "Monokai Pro",
    dark: palette("#2d2a2e", "#221f22", "#fcfcfa", "#ffd866"),
  },
  {
    id: "github",
    name: "GitHub",
    dark: palette("#0d1117", "#161b22", "#e6edf3", "#2f81f7"),
  },
  {
    id: "material-ocean-hc",
    name: "Material Ocean High Contrast",
    dark: palette("#0f111a", "#090b10", "#eeffff", "#80cbc4"),
  },
];

export function fixedMode(family: ThemeFamily): DisplayMode | undefined {
  if (!family.light) return "dark";
  if (!family.dark) return "light";
}
