import { ui, prop } from "../../model";

export default {
  ...ui(
    "radio-group",
    "RadioGroup 单选组",
    "平铺少量互斥选项，适合需要同时阅读选项说明的表单。",
    "RadioGroup, RadioGroupItem",
    '<RadioGroup aria-label="布局" defaultValue="list">\n  <label><RadioGroupItem value="list" />列表</label>\n  <label><RadioGroupItem value="grid" />网格</label>\n</RadioGroup>',
    [
      prop(
        "value / onValueChange",
        "string / callback",
        "当前选择及变更回调。",
      ),
      prop("disabled", "boolean", "禁用整组或单个选项。"),
    ],
    [
      "选「网格」可查看每场活动的时段，选「列表」可集中查看日期和负责人。",
      "按 Tab 进入单选组，用方向键切换布局。禁用的「看板」会被跳过。",
    ],
  ),
  order: 7.5,
};
