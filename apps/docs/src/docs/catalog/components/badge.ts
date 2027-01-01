import { ui, prop } from "../../model";

export default {
  ...ui(
    "badge",
    "Badge 标记",
    "表达短状态和分类，状态不能只靠颜色传达。",
    "Badge",
    '<Badge variant="warning">等待确认</Badge>',
    [
      prop(
        "variant",
        "positive | warning | danger | outline | default | secondary | destructive | ghost | link",
        "标记的语义与视觉层级。",
        "default",
      ),
    ],
    [
      "点「只看待处理」保留「等待确认」和「执行失败」两类任务，再点恢复全部任务。",
    ],
  ),
  order: 28,
};
