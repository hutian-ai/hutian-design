import { prop, ui } from "../../model";

export default {
  ...ui(
    "workbench",
    "Workbench 工作台",
    "工作台的主导航、顶栏、搜索与列表。切换布局、颜色和排版可查看当前规范，输入关键词可筛选，右上角可切换外观。",
    "Workbench, WorkbenchAccount, WorkbenchPage",
    '<Workbench compactRail brand="hd" navigationLabel="主导航" navigation={<a href="/">首页</a>} location={<nav aria-label="当前位置">工作台</nav>}>\n  <WorkbenchPage><h1>工作台</h1></WorkbenchPage>\n</Workbench>',
    [
      prop(
        "brand / navigation / footer",
        "ReactNode",
        "侧栏的品牌、可滚动导航与可选底部内容。",
      ),
      prop("location / actions", "ReactNode", "顶栏位置和可选的全局操作。"),
      prop(
        "WorkbenchAccount",
        "name, src?, subtitle?, items, onMenuOpen?, onSelect",
        "放入 footer。头像上方打开菜单，副标题和图片可选。每项的 shortcut 可显示图标或传入带说明的计数，数字未知时传 null。",
      ),
      prop(
        "compactRail",
        "boolean",
        "启用紧凑导航。与 commandBar 配合使用时，桌面端主导航宽 61px，入口高 50px。",
        "false",
      ),
      prop(
        "commandBar",
        "{ search: ReactNode, end?: ReactNode }",
        "桌面端使用 45px 全宽命令栏。搜索放在中间，当前页面操作放在右侧。",
      ),
      prop(
        "navigationControls",
        "ReactNode",
        "桌面 compactRail 模式下替代侧栏品牌和固定按钮。控件位于顶栏左侧，可通过 useSidebar 切换固定状态。",
      ),
      prop("defaultOpen", "boolean", "载入工作台时的侧栏状态。", "true"),
      prop(
        "persistPreference",
        "boolean",
        "保存桌面手动收展偏好，独立演示可关闭。",
        "true",
      ),
    ],
    [
      "hutianOS 桌面使用 compactRail。图标可直接导航，悬停或键盘聚焦显示名称。布局预览列出当前生效的尺寸和组件顺序。",
      "目录互斥筛选使用 @hutian-ai/design/ui/directory-sidebar 的 DirectoryFilters 和 aria-pressed。勾选多个条目使用 SelectionBar 的 mode，并保留当前预览。",
      "普通页面将正文放入 WorkbenchPage。标题、工具栏、搜索和列表容器从 @hutian-ai/design/ui/workbench-page 导入。",
      "WorkbenchHeading 用 action 放页面操作。目录标题开启 compact，主区已有一级标题时使用 level={2}。",
      "WorkbenchToolbar 允许换行。WorkbenchSearch 接收 label、value 和 onValueChange。Esc 清空并保留焦点，中文选词时忽略快捷键。应用按需通过 onClear 重置已提交的查询。",
      "WorkbenchSurface 用 label 标识列表区域。表格、空状态与加载反馈由调用方提供。",
      "手机在顶栏打开导航抽屉，关闭后焦点返回开关。",
      "账号菜单与快捷按钮共用 onSelect。示例中的数字是布局规范条数，调色板直达颜色页。",
    ],
  ),
  order: 23.5,
};
