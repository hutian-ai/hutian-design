import { memberCss } from "./penpot-member.mjs";
import { readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (path) => fileURLToPath(new URL(path, import.meta.url));
export const input = here("../docs/design/chat/tokens.json");
export const memberFile = here("../docs/design/chat/member-card.json");
export const layoutFile = here("../docs/design/chat/layout.json");
export const parts = here("../docs/design/chat/parts.json");
export const output = here("../src/styles/chat-tokens.css");
export const preview = here("../dist/docs/chat-theme.css");

const colors = {
  side: "chat-panel",
  sky: "chat-rail",
  tint: "chat-selected",
  surface: "chat-composer",
  label: "chat-label",
  hill: "chat-member",
  accent: "chat-action",
  line: "chat-separator",
  canvas: "background",
  secondary: "foreground",
  ink: "heading",
  muted: "muted-foreground",
  hover: "button-primary-hover",
  on: "button-primary-foreground",
};
const slots = [
  "field",
  "surface",
  "selection",
  "graphMain",
  "graphNode",
  "graphDirectory",
  "graphEvents",
  "graphTools",
  "graphSelected",

  "bubble",
  "composer",
  "send",
  "file",
  "approval",
  "queue",
  "enqueue",
  "stop",
  "steer",
  "allow",
  "deny",
];

function color(value, key) {
  if (typeof value !== "string" || !/^#[\da-f]{6}$/i.test(value))
    throw new Error(`Invalid color for ${key}`);
  return value.toLowerCase();
}
const metrics = {
  rail: [48, 104],
  directory: [220, 360],
  profile: [220, 320],
  header: [52, 80],
  navGap: [4, 24],
  toolsGap: [0, 20],
  groupsGap: [0, 32],
};
const regions = {
  body: ["thread", "profile"],
  nav: [
    "inbox",
    "chat",
    "projects",
    "schedules",
    "members",
    "knowledge",
    "extensions",
  ],
  groups: ["channel", "group", "direct"],
  tools: ["search", "appearance"],
};

export function readLayout(source) {
  const layout = {};
  for (const key of Object.keys(metrics)) layout[key] = source[key];
  for (const [key, expected] of Object.entries(regions)) {
    const rows = source[key];
    if (
      !Array.isArray(rows) ||
      rows.length !== expected.length ||
      !expected.every((name) => rows.some((row) => row.slot === name))
    )
      throw Error("需要检查 Penpot 自动布局或新组件映射 " + key);
    layout[key] = rows.filter((row) => !row.hidden).map((row) => row.slot);
  }
  return layout;
}

function layoutCss(layout) {
  const lines = [];
  for (const [key, [min, max]] of Object.entries(metrics)) {
    const n = layout[key];
    if (!Number.isFinite(n) || n < min || n > max)
      throw Error(`Invalid ${key} (expected ${min}–${max}px)`);
    const name = key.replace(/Gap$/, "-gap");
    lines.push(`  --os-${name}: ${n}px;`);
  }
  for (const [key, expected] of Object.entries(regions)) {
    const names = layout[key];
    const required =
      key === "nav"
        ? ["inbox", "chat"]
        : key === "groups"
          ? expected
          : key === "body"
            ? ["thread"]
            : [];
    if (
      !Array.isArray(names) ||
      new Set(names).size !== names.length ||
      !names.every((name) => expected.includes(name)) ||
      !required.every((name) => names.includes(name))
    )
      throw Error("缺少必要入口或存在未知组件 " + key);
    lines.push(`  --os-${key}-slots: ${names.join(" ") || "none"};`);
  }
  return lines;
}

export function render(
  tokens,
  styles,
  layout,
  member = JSON.parse(read(memberFile)),
) {
  const dark = tokens["theme/dark"];
  const resolve = (key) => {
    const token = dark?.[key];
    if (token?.$type !== "color") throw new Error(`Missing color ${key}`);
    return color(token.$value, key);
  };
  const lines = Object.entries(colors).map(
    ([key, name]) => `  --${name}: ${resolve("ui-" + key)};`,
  );
  for (const slot of slots) {
    const cssName = slot.replace(
      /[A-Z]/g,
      (letter) => "-" + letter.toLowerCase(),
    );
    if (!styles[slot])
      throw new Error(
        `Missing Penpot layer for ${slot}. Check shapes in penpot-source.json.`,
      );
    const { radius, token, color: fill, opacity } = styles[slot];
    if (
      !Array.isArray(radius) ||
      radius.length !== 4 ||
      !radius.every((n) => Number.isFinite(n) && n >= 0 && n <= 1000) ||
      !Number.isFinite(opacity) ||
      opacity < 0 ||
      opacity > 1
    )
      throw new Error(`Invalid radius or opacity for ${slot}`);
    const corners = radius.every((n) => n === radius[0])
      ? radius.slice(0, 1)
      : radius;
    const background = token ? resolve(token) : color(fill, slot);
    const key = token?.startsWith("ui-") ? token.slice(3) : "";
    const mapped = Object.hasOwn(colors, key) ? colors[key] : null;
    const value =
      opacity === 1
        ? mapped
          ? `var(--${mapped})`
          : background
        : background +
          Math.round(opacity * 255)
            .toString(16)
            .padStart(2, "0");
    lines.push(
      `  --part-${cssName}-radius: ${corners.map((n) => n + "px").join(" ")};`,
      `  --part-${cssName}-fill: ${value};`,
    );
  }
  return [
    "/* Generated by pnpm penpot:sync from docs/design/chat/tokens.json, parts.json, layout.json and member-card.json. */",
    ":root {",
    ...layoutCss(layout),
    "}",
    ...memberCss(member),
    ".chat-surface {",
    ...lines,
    "}",
    "",
  ].join("\n");
}
export function read(path) {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
export function replace(path, text) {
  if (read(path) === text) return false;
  const temp = path + "." + process.pid + ".tmp";
  writeFileSync(temp, text);
  renameSync(temp, path);
  return true;
}
