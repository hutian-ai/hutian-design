import { ui, prop } from "../../model";

export default {
  ...ui(
    "sonner",
    "Toast 短反馈",
    "短暂显示操作结果或提醒，支持直接撤销。",
    "Toaster",
    '// 在应用根部挂载一次\n<Toaster />\n\n// 动作确认完成后调用\ntoast.success("已复制链接");',
    [
      prop("position", 'ToasterProps["position"]', "通知出现的位置。"),
      prop("duration", "number", "通知保留时间，毫秒。"),
    ],
    [
      "点「置顶」，再点提示中的「撤销」，指南会恢复到原来的状态。",
      "「检查更新」给出普通提示，「检查发布条件」提醒核对开放时间。「同步副本」模拟失败，短提示消失后本页仍保留错误说明。",
      "从 sonner 导入 toast。错误、冲突和结果未知可用字段提示或 Alert 持续显示。",
    ],
  ),
  order: 30,
};
