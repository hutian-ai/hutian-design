// A fixed vocabulary of live components. Design layers cannot supply code, labels or URLs.
const rows = ["identity", "soul", "job", "runtime", "memory", "knowledge"];
const tools = ["chat", "menu", "collapse"];

function requireValue(ok, field) {
  if (!ok) throw Error("成员卡图层或数值不支持：" + field);
}
function number(field, value, min, max) {
  requireValue(Number.isFinite(value) && value >= min && value <= max, field);
  return value;
}
function color(field, value) {
  requireValue(
    typeof value === "string" && /^#[\da-f]{6}$/i.test(value),
    field,
  );
  return value.toUpperCase();
}
function ordered(group, keys, axis) {
  requireValue(group && Object.keys(group).length === keys.length, axis);
  for (const key of keys) {
    requireValue(group[key]?.valid, key);
    number(key, group[key][axis], 0, 640);
  }
  const order = [...keys].sort((a, b) => group[a][axis] - group[b][axis]);
  for (let i = 1; i < order.length; i++)
    requireValue(group[order[i]][axis] !== group[order[i - 1]][axis], order[i]);
  return order;
}
export function readMember(raw) {
  requireValue(raw?.valid, "成员与接口");
  const rowOrder = ordered(raw.rows, rows, "y");
  const actions = ordered(raw.actions, tools, "x");
  const card = {
    width: number("width", raw.width, 300, 440),
    radius: number("radius", raw.radius, 0, 24),
    background: color("background", raw.background),
    border: color("border", raw.border),
    avatar: number("avatar", raw.avatar, 32, 64),
    header: number("header", raw.header, 80, 140),
    shelf: number("shelf", raw.shelf, 240, 480),
    rows: rowOrder.map((key) => {
      const row = raw.rows[key];
      requireValue(typeof row.icon === "boolean", key);
      return {
        key,
        height: number(key, row.height, 40, 72),
        icon: row.icon,
        symbol: number(key, row.symbol, 20, 32),
        socket: number(key, row.socket, 8, 16),
        tone: color(key, row.tone),
        font: number(key, row.font, 10, 16),
        ink: color(key, row.ink),
        labelLeft: number(key, row.labelLeft, 46, 80),
        labelWidth: number(key, row.labelWidth, 48, 80),
      };
    }),
    actions: actions.map((key) => {
      const a = raw.actions[key];
      return {
        key,
        size: number(key, a.size, 24, 32),
        radius: number(key, a.radius, 0, 16),
        fill: color(key, a.fill),
        opacity: number(key, a.opacity, 0, 1),
      };
    }),
  };
  return card;
}
export function memberCss(card) {
  // Validate the checked-in snapshot through the same allowlist as the live feed.
  const byOrder = (items, axis) =>
    Object.fromEntries(
      items.map((item, i) => [item.key, { ...item, valid: true, [axis]: i }]),
    );
  const c = readMember({
    ...card,
    valid: true,
    rows: byOrder(card.rows, "y"),
    actions: byOrder(card.actions, "x"),
  });
  const height = c.header + 14 + c.rows.reduce((n, r) => n + r.height, 0);
  const names = (items) => items.map((r) => r.key).join(" ");
  return [
    ":root {",
    `  --os-member-rows-slots: ${names(c.rows)};`,
    `  --os-member-actions-slots: ${names(c.actions)};`,
    `  --mc-geometry: ${c.width} ${height} ${c.header} ${c.rows.map((r) => r.height).join(" ")} ${names(c.rows)};`,
    `  --mc-background: ${c.background};`,
    `  --mc-border: ${c.border};`,
    ...["radius", "header", "avatar", "shelf"].map(
      (k) => `  --mc-${k}: ${c[k]}px;`,
    ),
    ...c.rows.map((r) => `  --mc-${r.key}: ${r.tone};`),
    "}",
    ...c.rows.flatMap((r) => [
      `.member-canvas .slot.${r.key} {`,
      `  --row-height: ${r.height}px; --row-symbol: ${r.symbol}px; --row-socket: ${r.socket + 2}px;`,
      `  --row-label-left: ${r.labelLeft}px; --row-label-width: ${r.labelWidth}px;`,
      `  --row-icon: ${r.icon ? "visible" : "hidden"}; --row-font: ${r.font}px; --row-ink: ${r.ink};`,
      "}",
    ]),
    ...c.actions.map(
      (a) =>
        `.member-canvas [data-mc-action="${a.key}"] { --action-size: ${a.size}px; --action-radius: ${a.radius}px; --action-fill: ${a.fill}${Math.round(
          a.opacity * 255,
        )
          .toString(16)
          .padStart(2, "0")}; }`,
    ),
  ];
}
