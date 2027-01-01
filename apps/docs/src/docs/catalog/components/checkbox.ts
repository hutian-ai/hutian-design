import { ui, prop } from "../../model";

export default {
  ...ui(
    "checkbox",
    "Checkbox 复选框",
    "表达可组合的独立选择。支持未选、已选和不确定态。",
    "Checkbox",
    '<Checkbox id="agree" defaultChecked />',
    [
      prop("checked", "boolean | indeterminate", "受控选中状态。"),
      prop("onCheckedChange", "(checked) => void", "接收用户选择。"),
    ],
    [
      "勾选一项检查任务，标题里的完成数会更新。只完成部分任务时，「全部完成」显示短横线。",
      "点「全部完成」勾选三项，再点一次全部取消。「发布预约页」由馆方确认，始终不参与计数。",
    ],
  ),
  order: 7,
};
