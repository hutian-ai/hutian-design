import { prop, ui } from "../../model";

export default {
  ...ui(
    "workbench",
    "Workbench 工作台",
    "整页工作台的主导航、顶栏与阅读列。预览中的三个栏目可切换，右上角可切换外观。",
    "Workbench, WorkbenchPage",
    '<Workbench brand="hutian" navigationLabel="主导航" navigation={<a href="/">首页</a>} location={<nav aria-label="当前位置">工作台</nav>}>\n  <WorkbenchPage><h1>工作台</h1></WorkbenchPage>\n</Workbench>',
    [
      prop(
        "brand / navigation / footer",
        "ReactNode",
        "侧栏的品牌、可滚动导航与可选底部内容。",
      ),
      prop("location / actions", "ReactNode", "顶栏位置和可选的全局操作。"),
      prop("defaultOpen", "boolean", "载入工作台时的侧栏状态。", "true"),
      prop(
        "persistPreference",
        "boolean",
        "保存桌面手动收展偏好，独立演示可关闭。",
        "true",
      ),
    ],
    [
      "桌面展开时在品牌右侧收起，收起时在图标列顶端展开。图标可直接导航，悬停或键盘聚焦显示名称。",
      "普通页面将正文放入 WorkbenchPage。顶栏与正文使用同一个最大宽度和边距。分栏页面通过 --workbench-heading-start 指定下方标题或首个页签的文字起点。",
      "手机在顶栏打开导航抽屉，关闭后焦点返回开关。",
    ],
  ),
  order: 23.5,
};
