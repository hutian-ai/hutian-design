import { ui, prop } from "../../model";

export default {
  ...ui(
    "button",
    "Button 按钮",
    "添加、选择和移除成员。主动作随进度变化，次要操作留在对应成员旁边。",
    "Button",
    '<Button size="sm">添加成员</Button>',
    [
      prop(
        "variant",
        "default | subtle | destructive | outline | secondary | ghost | link",
        "操作的视觉层级。",
        "default",
      ),
      prop(
        "size",
        "default | xs | sm | lg | icon | icon-xs | icon-sm | icon-lg",
        "文字与图标控件的尺寸。",
        "default",
      ),
      prop("asChild", "boolean", "将行为和样式合并到单个子元素。", "false"),
      prop("disabled", "boolean", "阻止当前不可用或重复提交的动作。"),
    ],
    [
      "点「添加成员」后选人，确认时显示人数。移除单个成员后可在短提示里撤销。",
      "每个操作区保留一个主动作。取消用 ghost，放在确认左侧。异步提交时禁用重复点击，收到回执后再提示结果。",
      "图标按钮必须提供 aria-label，Tooltip 不能代替错误提示。",
    ],
  ),
  order: 0,
};
