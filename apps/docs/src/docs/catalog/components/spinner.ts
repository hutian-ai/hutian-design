import { ui, basic } from "../../model";

export default {
  ...ui(
    "spinner",
    "Spinner 活动指示",
    "保存期间在文件旁显示活动指示器，不打断阅读。",
    "Spinner",
    '<span data-slot="save-status" role="status">\n  <Spinner aria-hidden="true" />\n  <span className="sr-only">正在保存入口导览图</span>\n</span>',
    basic,
    [
      "导览图右侧的指示器会在模拟保存完成后变为「已保存」。点「重新演示」可再次查看。此示例只在组件站模拟等待。",
    ],
  ),
  order: 32,
};
