import { ui, prop } from "../../model";

export default {
  ...ui(
    "popover",
    "Popover 轻量浮层",
    "锚定到触发器的局部编辑、日期和上下文信息。",
    "Popover, PopoverTrigger, PopoverContent",
    '<Popover>\n  <PopoverTrigger asChild><Button variant="outline">显示选项</Button></PopoverTrigger>\n  <PopoverContent>按需展开的补充信息。</PopoverContent>\n</Popover>',
    [
      prop("open / onOpenChange", "boolean / callback", "浮层显示状态。"),
      prop(
        "align / side",
        "start | center | end / side",
        "PopoverContent 对齐与方向。",
      ),
    ],
    [
      "点「调整显示」，拖动字号滑块或开启「紧凑模式」，正文会即时更新。",
      "按 Esc 收起浮层后仍保留当前显示偏好。重新打开并点「还原」，字号回到 15，紧凑模式关闭。",
    ],
  ),
  order: 17,
};
