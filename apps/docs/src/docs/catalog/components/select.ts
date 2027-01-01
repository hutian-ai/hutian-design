import { ui, prop } from "../../model";

export default {
  ...ui(
    "select",
    "Select 单选",
    "从有限集合中选择一个值，保留当前项和键盘导航。",
    "OptionSelect, Select, SelectTrigger, SelectValue, SelectContent, SelectItem",
    '<Select>\n  <SelectTrigger aria-label="视图"><SelectValue placeholder="选择视图" /></SelectTrigger>\n  <SelectContent><SelectItem value="list">列表</SelectItem></SelectContent>\n</Select>',
    [
      prop(
        "value / onValueChange",
        "string / (value: string) => void",
        "受控选择及变更事件。",
      ),
      prop("disabled", "boolean", "冻结当前选择。"),
      prop(
        "OptionSelect 的 options",
        "{ value: string, label: string, disabled?: boolean }[]",
        "用于受控单选，空字符串也能代表可选项。未匹配时显示 placeholder。",
      ),
    ],
    [
      "在「开放日安排」中切到「紧凑列表」会隐藏时段，切到「日历」可按日期查看时段和负责人。",
      "展开后用方向键移动，按回车确认或按 Esc 放弃本次选择。禁用的「时间线」会被跳过。",
      "远程搜索或长列表可用 Popover 搭配 Command。",
    ],
  ),
  order: 6,
};
