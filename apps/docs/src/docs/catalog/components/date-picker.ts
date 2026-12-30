import { ui, prop } from "../../model";

export default {
  ...ui(
    "date-picker",
    "DatePicker 日期输入",
    "在浮层日历中选择单日，保留本地日期，支持可选字段和表单提交。",
    "DatePicker",
    '<DatePicker aria-label="截止日期" name="deadline" clearable />',
    [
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
  ),
  order: 11.5,
};
