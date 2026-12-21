# Hutian Design

通用视觉与聊天组件的唯一实现规范。产品导航、成员配置、权限和原生事件映射由消费应用定义。

界面改动从 [Penpot 设计稿目录](docs/design/README.md) 进入。先在原稿上比较状态和讨论调整，Owner 确认后再同步实现与相应规范。

## 默认只读相关部分

| 任务 | 读取 | 修改 |
| --- | --- | --- |
| 颜色、字体、密度 | docs/foundations.md | src/styles/index.css |
| 工作台导航方案评审 | [Penpot 工作台导航稿](docs/design/workbench/README.md) | 在同一份稿上讨论并确认交互 |
| 目录、搜索、工具栏、列表与空状态 | [工作台页面](docs/components.md#工作台页面) 和 [Penpot 第 09 页](docs/design/README.md) | src/ui/workbench-page.tsx 与 src/styles/workbench-page.css |
| 组织画布、成员卡和节点操作 | [Penpot 第 17 页](docs/design/README.md#17-成员画布与节点模板) | src/ui/member-canvas.tsx 与 src/styles/member-canvas.css |
| 沟通与成员目录、搜索和列表行 | [第 20 页](docs/design/README.md#20-共享侧栏与会话列表) 和 docs/foundations.md 工作台布局 | src/ui/directory-sidebar.tsx 与 src/styles/directory-sidebar.css |
| 工作台页面、侧栏和顶栏对齐 | docs/foundations.md 「工作台布局」 | src/ui/workbench.tsx 与 src/styles/workbench.css |
| 按钮、表单、弹窗、列表 | docs/components.md 对应章节 | src/ui/<component>.tsx |
| 页面层级、面包屑、返回与地址恢复 | docs/components.md §6.9；消费应用的导航规范 | src/ui/breadcrumb.tsx；业务路由留在消费应用 |
| 消息、输入、附件、滚动 | docs/chat.md | src/assistant-ui/ |
| 思考、工具、执行过程、审批呈现 | docs/chat.md | src/chat/、src/beautiful-ui/ |
| 查看与演示 | apps/docs/src/docs/app.tsx（文档站）、catalog/（单页定义）、ui-demos.tsx / chat-demos.tsx（示例） | 对应场景文件 |
| Matrix / Dock 事件、API、权限 | 回到 Hutian 应用 | 不在本项目实现 |

## 共同约束

- 当前聊天界面以 [VoltOps 控制台](https://console.voltagent.dev/demo) 与 [Penpot 组件稿](docs/design/README.md) 为视觉基线。私聊和群聊共用[连续对话](docs/chat.md)和输入框。目录、点名与讨论参考 Discord / Slack。正文、输入和执行操作参考 Codex / ZCode。本人消息靠右，成员回答直接排在头像与名称下方。下文旧尺寸、颜色与当前稿冲突时优先采用聊天主题及其布局映射。

- 延续 VoltAgent/VoltOps 固定基线 `44b4c8e4998ce56095b2f0e4eaf1a988f5e6d0de`：深色沿用近黑画布。品牌色取自 Hutian Logo（`#03CE97`）。聊天主题的浅色主按钮为深绿底白字，深色主按钮使用品牌绿。浅色参考 Nuxt UI 官方 Dashboard 和 Chat 模板，采用白色阅读面、近白导航、浅灰底与加重文字的导航选中态与清晰的输入焦点。两种外观共用薄边线、密度和布局；具体色值见 docs/foundations.md。
- 颜色与主题变量集中在 `src/styles/index.css`；禁止业务页另造基础控件或第二套主题。
- shadcn/Radix 提供基础交互；assistant-ui 提供消息、Composer 与滚动；Beautiful UI 提供已适配的 ThinkingState、ToolChips、ContextCards。
- 界面状态来自 props / assistant-ui context；UI 不创建业务消息账本、不发起执行、不猜测授权或终态。
- 过程入口 13px，图标 16px，间距 8px。聊天正文 15px，行高 1.68，正文与输入共享最大 54rem 阅读列。
- 运行时按顺序展开；“工作中”置于内容尾部；完成且有答案才默认收起过程，身份与答案始终保留。失败、停止、未知保留过程；手动展开优先。
- 无公开思考摘要不显示空展开；无原生思考事件不补造思考；不存储或展示原始思维流。
- 所有状态有文字，图标操作有可访问名称，Dialog 有标题，键盘可操作，遵守 reduced motion。
- `apps/docs` 的数据明确标为演示；演示不会连接 Hutian API 或伪装真实执行结果。生产组件不包含演示计时器或示例数据。

详细规范按上表定向读取，不要求每次加载整个产品仓库或所有设计文档。
