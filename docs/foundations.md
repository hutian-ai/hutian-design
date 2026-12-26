# 主题与布局基础

## 1. 设计定位

hutianOS 沟通区采用 VoltOps 控制台风格。桌面导航 48px，顶栏 56px，会话目录 226px。深色导航和顶栏用 #0F1011，画布 #222222，会话目录 #191A1B，输入框 #2B2D2F，细边线 #444648。绿色 #03CE97 标识焦点、可执行操作和已确认状态，状态另有文字或图标。其余工作区复用导航与主题，保留列表、阅读器和日历。布局和颜色分别见[布局配置](design/chat/layout.json)与[主题令牌](design/chat/tokens.json)。

## 2. 核心原则

### 2.1 秩序优先

层级通过稳定网格、间距、字号、明度和 1px 边线建立，默认不依赖阴影。World、成员、工作、会话、世界线
和诊断必须有可预测的阅读结构。

### 2.2 品牌色与交互色

`--button-primary` 和桌面当前入口使用主题绿色。交互文字采用 `--primary-text`，状态同时显示文字。Logo 保留青绿色。

不得把强调色用于大段正文、大面积背景、无意义描边或装饰性光晕。

### 2.2.1 品牌图形

正式图形标识使用 `apps/web/public/brand/hutian-mark.png`。桌面图标栏保留可访问名称，移动导航显示 hutianOS 字标。

### 2.3 深浅表面分层

Canvas、Surface 和 Surface Raised 依靠轻微明度差分层。普通面板使用 `Surface + Line`；嵌套区域优先使用
背景差或单侧分隔线，避免每层都套完整卡片。

不使用大面积毛玻璃、重阴影、霓虹泛光、多色渐变或浮起位移动画。

### 2.4 管理语义优先

用户可见业务内容、状态、错误和操作使用自然中文。以下内容可以保留英文：

- 产品名和技术品牌：hutian、Next.js、DBOS、Centrifugo、AG-UI；
- 协议与缩写：API、CAS、SSR；
- 领域证据与机器标识：ActorRevision、WorldEvent、cursor、ID。

`Actor` 在界面统一显示为“成员”，但路由、Contract、Schema、事件与代码标识仍使用 Actor。

### 2.5 权威状态优先

界面状态来自 API 或可重建 Projection。客户端临时状态只能改善输入体验；服务端拒绝后必须显示可恢复的
中文反馈。版本冲突不得静默覆盖，外部副作用不得用动画或 toast 冒充完成。

### 2.6 交互架构与技术权威分离

同一份权威事实不等于只能放在同一个页面。Web 必须按用户任务组织工作区，再从 Core API 或可重建 Projection 读取同一份事实：

- “世界线”负责按发生顺序观察、筛选和追溯世界事件；
- “沟通”负责选择会话、阅读消息和持续发送，不得被降级为世界线中的一个筛选 Tab；
- 世界线中的沟通事件可以跳转到沟通工作区，但不得在历史页内嵌完整聊天工作台；
- 独立工作区只改变导航与交互结构，不得因此建立第二套 Conversation、Message、cursor 或客户端业务账本。

## 3. 颜色与边线

可选配色由 [appearance-themes.ts](../src/ui/appearance-themes.ts) 定义，通过 [appearance.css](../src/styles/appearance.css) 映射到工作台、目录和消息的语义色。单色主题使用 AppearanceProvider 的 forcedTheme，保留用户选择的原显示模式。聊天正文和输入框共用 `--chat-reading-width`，默认 54rem。字体与字号调整见 [typography.css](../src/styles/typography.css)。主题文件和壁纸的管理与存储由消费端负责。

工作台和组件文档首次打开均跟随系统，外观偏好按浏览器站点保存。下表是初始值，当前值以组件站为准。

| 角色 | 深色 | 浅色 | 用途 |
| --- | --- | --- | --- |
| Canvas | `#222222` | `#ffffff` | 主阅读区 |
| Rail | `#0f1011` | `#e3e5e8` | 全局导航 |
| Surface | `#2b2d2f` | `#f2f3f5` | 目录与卡片 |
| Surface Raised | `#2b2d2f` | `#f2f3f5` | 输入区与次级操作 |
| Surface Active | `#343537` | `#e5e9e9` | 悬停和列表选中 |
| Line | `#444648` | `#dcdfe4` | 分隔线 |
| Text | `#dedfe1` | `#313338` | 正文 |
| Heading | `#f1f2f3` | `#17181c` | 标题 |
| Text Muted | `#a6a9af` | `#565d69` | 说明 |
| Primary Button | `#03ce97` | `#007254` | 实心按钮底色 |
| Primary Text | `#30d9a9` | `#006a51` | 交互文字与焦点 |
| Warning | `#f2c94c` | `#865809` | 排队、等待与冲突 |
| Danger | `#ef6b67` | `#b33530` | 失败、阻塞与危险动作 |

边线规则：

- 普通面板与表单控件只使用 1px `Line`；
- hover 最多提升为 `Line Strong` 或改变背景，不改成白色；
- 所有 shadcn/ui、Radix UI 与 assistant-ui primitive 的边框必须继承 `--border`/`--color-border`；
- 不允许 `border-color: currentColor` 回落，因为正文色会产生亮白框；
- 表格使用外层单一边界和行分隔线，不给每个单元格画完整方框；
- 焦点使用 Accent outline/ring，不能靠增粗白边表达。

## 4. 字体与信息层级

界面使用 Inter 与系统无衬线回退。中文使用系统字体，普通正文不用等宽字体。模型名、版本、cursor、运行编号
和不可变 ID 才使用 Mono。

- 工作台页面标题桌面 20px，窄屏 18px，目录标题 16px。标题使用半粗字重。
- 区块标题：14–16px，半粗；
- 列表和表单正文采用 13–14px，行高至少 1.5。
- 对话正文采用 15px，行高 1.68。成员名 14px，过程入口 13px，时间 11px。气泡默认取选中面底色，圆角 14px。点阵降低对比度，回答区保持透明。
- 目录和表格的辅助信息使用 12px 和次要文字色。
- 详情上方分类提示使用 12px，不强制英文全大写。

长 ID 默认压缩，完整值只在诊断、复制或详情场景提供。技术枚举通过统一映射展示中文。

### 5.2 信息密度

这是操作型产品，采用中等偏紧凑密度：

- 普通列表行高约 64px，长内容按需换行。
- 面板标题区 56–68px；
- 面板内容内边距 14–18px；
- 工作台搜索框高 34px，窄屏高 38px。焦点和选中使用同一强调色。
- 同类卡片间距 10–12px。

受众由工作面决定：World 工作区面向拥有者和成员，页面首先回答“现在能做什么、谁在工作、是否正常、下一步是什么”；
平台工程工作区面向开发、运行、部署和排障人员，日志、Trace、Runtime、Deployment、Agent Server、Tunnel、MCP、成本和
告警可以把 Driver、Adapter、placement、Grant、协议、Endpoint、内部 ID、JSON 与原始错误作为一等信息展示。
两类工作面都不得用假统计、假图表或工程 TODO 填空；权威数据不存在时省略模块或展示与受众匹配的空态。

头像或字母标记只辅助识别，不作为视觉主角。成员通用设置使用现有 Input 编辑可选 HTTPS 头像地址或本站静态头像路径；目录、协作树和详情复用 AvatarImage + AvatarFallback，以 object-cover 展示并禁发 Referer，留空或加载失败显示姓名占位。成员页先让用户扫描状态、职业、职业说明摘要与版本，再进入配置。

## 7. 响应式规则

hutian Web 的默认设计与真实浏览器基线是 PC 工作站。探索期先用源码、静态检查和受影响测试获得反馈；只有页面布局或
关键交互发生变化时，才在当前最短真实路径中做一次桌面浏览器 smoke，检查主要路径、视觉层级、交互、console 与页面级
溢出。固定截图、axe 与跨页面矩阵留到视觉专项或里程碑稳定化；除非 Owner 明确提出，后续不要求为每次改动重复执行手机或
窄屏真实浏览器验收。
以下窄屏规则仍是实现约束，不能因为默认不做移动端验收而主动破坏基本响应式布局。

### 桌面：`> 820px`

- 展示图标导航栏和工作台顶栏。
- 成员目录使用横向表格；
- 搜索和状态筛选位于同一行；
- 多组配置使用双列表单。

### 平板与手机：`≤ 820px`

- 桌面侧边栏隐藏，顶部保留 Toggle sidebar；完整导航使用覆盖式 Drawer，不重组为拥挤横向导航；
- 内容横向留白降至 16px；
- 工具带重组为纵向；
- 多组配置重组为单列；
- 宽表格只能在自身容器内横向滚动，不能让整个页面横向滚动；
- 所有关键触控目标至少 42px，图标不能是唯一状态表达。

Drawer 打开时锁住背景滚动，支持遮罩和 `Escape` 关闭，关闭后焦点回触发器。hover 才出现的关键动作必须在触控设备上
提供常驻入口。Graph、Table、Code 与 Diff 各自在自身容器内滚动或缩放，`body` 不得横向溢出。

## 8. 动效

动效只解释状态变化：

- 控件 hover/focus：120–160ms；
- 面板或编辑区出现：160–220ms；
- 实时连接、cursor 更新可用低幅状态变化；
- 遵守 `prefers-reduced-motion`。

不使用弹跳、漂浮、持续脉冲、打字机装饰或大面积背景动画。

## 9. 可访问性

- 正文与背景达到 WCAG AA；
- 所有交互支持键盘访问和可见焦点；
- 图标按钮有 accessible name；
- 状态同时使用文字；
- 表单错误与相关输入建立语义关联；
- Dialog、Sheet、Menu、Popover 使用正确 role、标题、焦点圈和关闭后焦点恢复；
- 展开/收起控件暴露 `aria-expanded`；动态结果按紧急程度进入 `role=status` 或 `role=alert`；
- 图表、Diff 和拓扑选择提供非颜色表达与可读摘要；
- 桌面和移动端保持合理点击区域；
- 表格在窄屏有明确滚动容器，不截断操作列且不污染页面宽度。

## 10. 应做与禁止

应做：

- 先复用本文件的 token、间距和组件规则；
- 用排版、留白、明度和薄边线建立层级；
- 让主要动作明显且克制；
- 用真实 World、成员、工作、事件与执行结构塑造界面；
- 视觉规范变化时同步更新本文件与 Docs Hub 技术设计。

禁止：

- 不引入第二套主色；
- 不使用紫蓝 AI 渐变、玻璃拟态、环境色 blob；
- 不使用厚重阴影和亮白描边；
- 不把所有控件做成胶囊或超大圆角；
- 不把技术错误、原始枚举或英文业务状态直接交给用户；
- 不用大卡片网格替代需要快速扫描的目录列表；
- 不复制 Empire 的 Workspace、Member、Company 或 Employee 领域语义。


## 工作台布局（Workbench）

工作台二级目录使用 `@hutian-ai/design/ui/directory-sidebar`。由 `DirectorySidebar` 固定标题区，`DirectorySearch` 接受受控搜索值，`DirectoryList` 独立滚动。`DirectoryRow` 接收一个链接或按钮，行尾操作通过 `action` 单独传入。普通行高 54px，头像 32px，间距 11px。单行名称居中，双行显示名称和摘要。频道采用 36px 紧凑行。

普通两栏页用 `WorkbenchDirectory` 包装 `DirectorySidebar`，父级网格第一列用 auto 跟随实际宽度。窄屏由所在页面决定切换列表、折叠目录或选择归属。

桌面目录在栏头右侧收起，在工作台顶栏的面包屑前展开。两栏页的 `WorkbenchDirectory` 已包含开关。自定义布局调用 `useDirectoryCollapse(storageKey)`，把返回值传给 `DirectorySidebar` 的 `collapse` 属性。调宽和收起共用同一个键名作为前缀，分别存储。使用独立顶栏时，把展开按钮的挂载位置传给 `Workbench` 的 `directoryTarget`。窄屏改用抽屉或目录选择器时省略 `collapse`，保留桌面偏好。

沟通目录、成员画布的 `MemberShelf` 和关系画布通过 `useDirectoryResize` 分别记忆宽度。每页传入独立的 `storageKey`、布局令牌给出的 `defaultWidth`、最小宽度 `minWidth` 和随可用空间变化的 `maxWidth`。把返回值传给 `DirectorySidebar` 的 `resize` 属性，顶栏和内容区使用同一个 `resize.width`。窗口临时收窄时保留用户的宽度偏好。

拖动目录右边缘可调整宽度，双击恢复默认值。分隔线获得焦点后，用左右方向键每次调整 8px，按住 Shift 每次调整 32px，按 Home 复位。

VoltAgent 的公开设计稿提供近黑画布、单一绿色强调、细边线以及无衬线正文与等宽代码的搭配。VoltOps 桌面演示提供紧凑工作台的结构参考。hutian 保留自身品牌绿和浅色主题，两种主题共用布局尺寸。[VoltAgent 视觉规范](https://github.com/VoltAgent/voltagent/blob/44b4c8e4998ce56095b2f0e4eaf1a988f5e6d0de/DESIGN.md) · [VoltOps 演示](https://console.voltagent.dev/demo)

第 09 页统一非聊天页面。顶栏和导航使用同一底色，目录面、阅读面和工具栏按层次分开。共用控件的键盘、选中与空态规则见[工作台页面](components.md#工作台页面)。

新工作台从 `Workbench` 和 `WorkbenchPage` 开始。前者拥有桌面侧栏、手机抽屉、顶栏与开关位置；后者提供普通页面的阅读列。应用提供导航项、当前位置、操作和正文。颜色取自语义主题，尺寸和对齐公式由 `src/styles/workbench.css` 维护。

| 区域 | 约定 |
| --- | --- |
| 主导航 | hutianOS 使用 `compactRail`，默认 48px，按钮 36px。临时展开时以 208px 覆盖显示，固定后预留 208px。底部账号入口始终可见。 |
| 桌面导航控件 | `compactRail` 传入 `navigationControls` 时，顶栏左侧固定预留 208px 放置控件，主导航从顶栏下方开始。自定义顶栏使用 `margin-left: var(--workbench-header-offset, 0px)` 保持位置稳定。窄屏沿用抽屉。 |
| 顶栏与正文 | 桌面默认 56px，普通页面的面包屑与正文左边线一致。手机顶栏高 52px。 |
| 间距与布局 | 正文最大宽度 1680px，桌面左右留白 20–36px，手机 16px。内容分区优先用间距或 1px 分隔线，控制项沿用基础组件。 |
| 窄屏与键盘 | 820px 及以下通过顶栏按钮打开抽屉。关闭后焦点回到按钮。 |
