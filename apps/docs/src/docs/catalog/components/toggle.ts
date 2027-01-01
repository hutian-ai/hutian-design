import { ui, prop } from "../../model";

export default {
  ...ui(
    "toggle",
    "Toggle 切换按钮",
    "单个按钮表达开启与关闭的局部选择。",
    "Toggle",
    '<Toggle aria-label="加粗">B</Toggle>',
    [
      prop(
        "pressed / onPressedChange",
        "boolean / (pressed: boolean) => void",
        "按钮的选择状态。",
      ),
      prop("variant", "default | outline", "切换按钮的边界样式。", "default"),
    ],
    [
      "依次点「加粗」和「斜体」，两种格式会同时应用到整段参观须知。",
      "再点一次「加粗」只会取消粗体，斜体仍保留。「下划线」暂不可用。",
    ],
  ),
  order: 9,
};
