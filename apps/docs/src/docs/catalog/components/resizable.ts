import { ui, prop } from "../../model";

export default {
  ...ui(
    "resizable",
    "Resizable 可调分栏",
    "通过拖动或键盘调整连续工作面的阅读比例。",
    "ResizablePanelGroup, ResizablePanel, ResizableHandle",
    '<ResizablePanelGroup orientation="horizontal">\n  <ResizablePanel defaultSize="35%">目录</ResizablePanel>\n  <ResizableHandle withHandle />\n  <ResizablePanel>正文</ResizablePanel>\n</ResizablePanelGroup>',
    [
      prop(
        "orientation",
        "horizontal | vertical",
        "ResizablePanelGroup 的排列方向。",
      ),
      prop("defaultSize", "number | string", "ResizablePanel 初始尺寸。"),
      prop("withHandle", "boolean", "ResizableHandle 显示可见拖动柄。"),
    ],
    [
      "在目录中打开「讲解安排」，拖动中间的分隔线调整正文宽度。也可以用 Tab 聚焦分隔线，再按左右方向键调整。",
    ],
  ),
  order: 38,
};
