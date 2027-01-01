import { ui, basic } from "../../model";

export default {
  ...ui(
    "skeleton",
    "Skeleton 加载骨架",
    "在首次加载时保持内容的空间结构。",
    "Skeleton",
    '<div className="space-y-3">\n  <Skeleton className="h-4 w-48" />\n  <Skeleton className="h-4 w-72" />\n</div>',
    basic,
    [
      "点「显示内容」，占位块会换成导览图标、标题和版本信息。点「重新演示」可对照加载前后的位置。",
    ],
  ),
  order: 31,
};
