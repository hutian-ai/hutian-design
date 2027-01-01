import { ui, prop } from "../../model";

export default {
  ...ui(
    "toggle-group",
    "Toggle Group 分段选择",
    "单选或多选筛选控件，不代替内容导航 Tabs。",
    "ToggleGroup, ToggleGroupItem",
    '<ToggleGroup type="single" defaultValue="all">\n  <ToggleGroupItem value="all">全部</ToggleGroupItem>\n  <ToggleGroupItem value="active">进行中</ToggleGroupItem>\n</ToggleGroup>',
    [
      prop("type", "single | multiple", "单选或多选行为。"),
      prop(
        "value / onValueChange",
        "string | string[] / callback",
        "由选择模式决定的值。",
      ),
    ],
    [
      "选「进行中」只显示西展厅导览和策展人分享会，选「已完成」只显示东展厅导览。",
      "本例始终保留一个筛选条件。再次点选当前项会维持原状，点「全部」恢复三场活动。",
    ],
  ),
  order: 10,
};
