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
  /** Only built-in glass themes provide a backdrop. Local palette files
   * and imported themes use their existing wallpaper and decoration rules. */
  glass?: Record<
    DisplayMode,
    {
      start: string;
      end: string;
      glow: string;
      link: string;
      bubble: string;
    }
  >;
};

const palette = (
  canvas: string,
  panel: string,
  text: string,
  accent: string,
): Palette => ({ canvas, panel, text, accent });

export const hutianGreenFamily = {
  id: "hutian",
  name: "青玉玻璃",
  light: palette("#ffffff", "#f7faf9", "#19211f", "#007254"),
  dark: palette("#000000", "#161616", "#ededed", "#03ce97"),
  glass: {
    light: {
      start: "#aee4db",
      end: "#dbe5f9",
      glow: "#f8eae5",
      link: "#006b50",
      bubble: "#d3f5e9",
    },
    dark: {
      start: "#123e38",
      end: "#1d2938",
      glow: "#302933",
      link: "#03ce97",
      bubble: "#0b4335",
    },
  },
};

const blueGlassDark = palette("#000000", "#161616", "#f5f5f5", "#1268d3");

export const blueGlassFamily = {
  id: "blue-glass",
  name: "蓝紫玻璃",
  light: palette("#f6f8fc", "#ffffff", "#182035", "#086adb"),
  dark: blueGlassDark,
  glass: {
    light: {
      start: "#afcdfa",
      end: "#e6ddff",
      glow: "#ffdeda",
      link: "#095fbf",
      bubble: "#0b6fe0",
    },
    dark: {
      start: blueGlassDark.canvas,
      end: blueGlassDark.panel,
      glow: blueGlassDark.canvas,
      link: "#91c5ff",
      bubble: "#1367cd",
    },
  },
};
export const defaultFamily = blueGlassFamily;
export const themeFamilies: ThemeFamily[] = [
  blueGlassFamily,
  hutianGreenFamily,
  {
    id: "bamboo",
    name: "竹影",
    light: palette("#f2f8f6", "#fcfffd", "#153730", "#007865"),
    dark: palette("#102724", "#183731", "#e2f6ee", "#087764"),
    glass: {
      light: {
        start: "#aadbd0",
        end: "#deefc9",
        glow: "#aadbe2",
        link: "#006151",
        bubble: "#017663",
      },
      dark: {
        start: "#184a40",
        end: "#1a312a",
        glow: "#173e4c",
        link: "#85e4c2",
        bubble: "#057260",
      },
    },
  },
  {
    id: "sunset",
    name: "落霞",
    light: palette("#fcf6f1", "#fffefa", "#402822", "#b3442c"),
    dark: palette("#2b2023", "#39292b", "#fff0e6", "#b54a32"),
    glass: {
      light: {
        start: "#ffc7aa",
        end: "#ffe7b9",
        glow: "#f4c4cf",
        link: "#983520",
        bubble: "#b4482c",
      },
      dark: {
        start: "#583438",
        end: "#38252d",
        glow: "#56402a",
        link: "#ffb299",
        bubble: "#b0472d",
      },
    },
  },
  {
    id: "iris",
    name: "鸢尾",
    light: palette("#f7f5fe", "#fffeff", "#302349", "#7041be"),
    dark: palette("#201a34", "#2e2545", "#f0edff", "#7843c5"),
    glass: {
      light: {
        start: "#cabbf9",
        end: "#f4d7f2",
        glow: "#bdd1fc",
        link: "#6331a8",
        bubble: "#7441c2",
      },
      dark: {
        start: "#463367",
        end: "#2a2344",
        glow: "#563555",
        link: "#d7baff",
        bubble: "#7142b7",
      },
    },
  },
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
