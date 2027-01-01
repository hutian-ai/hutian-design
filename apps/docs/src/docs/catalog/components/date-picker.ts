import { ui, prop } from "../../model";

export default {
  ...ui(
    "date-picker",
    "DatePicker 日期输入",
    "在任务旁点日期就能改期。选一个常用日期，或在月历里指定某一天。",
    "DatePicker",
    '<DatePicker inline clearable name="deadline" aria-label="截止日期" placeholder="添加日期" />',
    [
      prop(
        "inline",
        "boolean",
        "以行内日期显示，打开的浮层与日期右端对齐。",
        "false",
      ),
      prop(
        "shortcuts",
        "boolean",
        "在日历上方提供今天、明天和下周一，自动合并相同的日期。",
        "inline",
      ),
      prop("defaultOpen", "boolean", "首次显示时是否展开日期浮层。", "false"),
      prop(
        "value / defaultValue",
        "string",
        "受控日期或初始日期，格式为 YYYY-MM-DD。",
      ),
      prop(
        "onValueChange",
        "(value: string) => void",
        "接收日期，清除时收到空字符串。",
      ),
      prop("clearable", "boolean", "允许清除已有值。"),
      prop("max", "string", "可选的最晚日期，包含当天。"),
    ],
    [
      "普通表单可省略 inline。显示格式随场景调整，提交值始终是本地日期 YYYY-MM-DD。",
      "用方向键移动日期，按 Enter 选定，按 Esc 放弃并回到原位置。快捷日期和月历共用最晚日期限制。",
      "此处的任务仅供演示。点标题可以改名，点圆圈可以完成任务，修改后可从提示中撤销。",
    ],
  ),
  order: 11.5,
};
