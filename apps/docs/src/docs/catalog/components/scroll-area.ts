import { ui, basic } from "../../model";

export default {
  ...ui(
    "scroll-area",
    "Scroll Area 滚动区",
    "让长列表和技术输出在自身容器内滚动。",
    "ScrollArea",
    '<ScrollArea className="h-48">\n  <div className="p-4">较长的内容…</div>\n</ScrollArea>',
    basic,
    [
      "在「最近更新」中向下滚动，可查看更早的记录，标题和总数留在原位。",
      "由调用方限定滚动区高度。长内容在区域内滚动，避免撑宽整个页面。",
    ],
  ),
  order: 37,
};
