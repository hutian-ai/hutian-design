# Chat UI

## 选段与注释

从 `@hutian-ai/design/chat/selection` 引入 `ChatSelectionTools`、`SelectionList`、`useChatSelections`。每个输入区使用独立的 `{ room, thread }`。消息通过 `metadata.custom.sourceEventId` 提供稳定标识，用 `data-conversation-selectable` 标注正文区域。控制按钮和引用预览放在正文区域之外。

`onAskInSideChat` 交由消费应用打开独立的侧边聊天。省略此回调时只显示添加到对话和添加注释。跨会话带入时可以在选段上设置 `sourceLabel`，只用于预览。整条消息的讨论入口由消息操作单独处理。

`SelectionList` 在主输入框和侧聊使用同一个紧凑标签。单条显示一行原文，多条显示数量。悬停预览，点击固定，Esc 收起。展开后可以逐条编辑注释或移除，也可全部移除。移除后 6 秒内可撤销。刷新同一标签页可恢复未发引用。发送时先解析点名，再拼接引用和评论。应用确认消息保存后调用 `confirm()`，只清理这次提交的引用。选区、文字定位与编号适配自 [ZCode](../THIRD_PARTY_NOTICES.md#zcode-conversation-selections)。

## 连续对话 · Penpot 第 07 页，版本 08

`ChatMessageRoot` 标明消息角色。本人消息用 `UserMessageContent` 包裹引用、附件和正文，按内容宽度靠右，最多占阅读区的 80%，窄屏为 90%。重试、核对与讨论入口独立保留。成员消息用 `AssistantMessageBody`，头像和姓名之后直接排版正文、过程和文件。审批与文件有各自的操作区域。普通回复省去通栏背景、连线与完成标签。

`ChatMessageActions` 复用 assistant-ui 的复制与反馈。时间和操作放在正文下方。最后一条成员回复的操作可直接使用。桌面端其余操作在悬停或聚焦时出现，触屏常显。引用目标由应用记录，输入框的 `ChatReplyPreview` 允许取消。输入法和点名菜单优先处理按键，Esc 先取消引用。引用和文件访问的权限由应用校验。

文档站地址加 `?preview=chat` 可单独打开聊天演示，切换完成、运行、审批、提问、失败、停止等状态。示例只保留在当前页面。

## Chat UI 03

外层添加 `chat-surface` 启用新版消息流和输入框。hutianOS 各页面共用 `Workbench compactRail`。导航、会话分组、顶栏操作和成员资料的排列见[工作台布局](design/README.md)。头像用 `ChatFace`，未提供图片时取名称首字。消息通过 `AssistantMessageBody` 的 `portrait` 和 `showTime` 显示身份和时间。

`ChatSendButton` 支持 `showLabel`。私聊输入内容后由应用区分排下一轮与补充当前。群聊在具体运行上提供 `ChatExecution.onSteer`，应用按运行标识提交，同一次重试复用操作标识。审批结果仍由执行端确认。

[可编辑的 Penpot 组件稿](design/chat/components.penpot)与组件站的 Chat UI 示例可对照查看。站内审批、发送和停止使用示例数据。

## 右侧面板

`OutputWorkspaceProvider` 在当前会话范围内管理资料、成员列表、摘要、文件、侧聊和讨论标签。摘要使用 `files`、`members` 和 `sources`，由应用传入已经授权的内容。可选 `imagePreview` 用于预览已授权的图片。切换会话或讨论时更换 Provider 的 key，避免跨会话带入资料。应用控制分享权限、响应式分栏和资料入口。新标签页显示搜索框和可用工具。输入时搜索本次对话中已加载的成果和附件，明确网址和本地端口可在浏览器新标签页打开。域名与文件名有歧义时，优先使用匹配文件。

`OutputPreviewPanel` 通过 `toolbar` 插槽把标签栏放进桌面顶栏，窄屏保留在面板内。通过 `tools` 接收成员、可访问的侧聊和文件引用操作。标签按种类与资源标识复用。关闭当前标签时优先选右邻，末项关闭后收起面板。重新展开空面板时才创建新标签页。收起面板保留原标签。侧聊创建完成时仅更新对应的等待标签。桌面头像可用 `MemberHoverCard` 预览，按下后立即收起。

标签总览按标题、文件名和类型过滤已打开与最近关闭的标签。最近关闭最多 8 项，排除新标签页及侧聊。摘要保留可访问的侧聊。允许水平拖动、Alt 加左右键排序、中键关闭、右键关闭当前或其他标签。桌面标签从 156px 等宽收缩到 60px 后横向滚动。

`OutputWorkspaceMemory` 放在工作台外壳内。应用按工作区、用户、通信连接、房间和讨论传入 `scope`，通过 `WorkspaceStorage` 保存打开的标签、顺序、选中项、侧栏视图、各标签的阅读位置与文本字号。恢复时用当前文件列表重新绑定读取函数，通过 `resolveTitle` 核对其他资源。应用可通过 `recovery` 提供等待核对的文件和讨论标识及加载、重试内容。组件保留对应标签，授权数据返回后在原位置恢复。只有当前可用文件列表可以提供预览和下载入口。最近关闭项只留在内存中，内存最多记录 32 个会话范围。全视图借助 `FloatingControls` 移动已有主对话并保留唯一输入实例。见 [ZCode 改编说明](../THIRD_PARTY_NOTICES.md#zcode-side-pane)。

## 责任与入口

- `src/assistant-ui/thread.aui.tsx`：消息流、组件 slots、输入框、发送/停止入口、底部锚点与滚动跟随。
- `src/assistant-ui/thread-list.aui.tsx`：会话列表；列表数据与创建/归档动作由 assistant-ui adapter 提供。
- `src/assistant-ui/markdown-text.tsx`：MarkdownText（消息上下文）与 ActivityMarkdown（独立正文），代码块、复制、链接。
- `src/assistant-ui/elements/attachment.aui.tsx`：附件上传呈现与移除；文件接入由附件 adapter 负责。
- `src/beautiful-ui/`：思考摘要、工具步骤、引用卡片；上游来源和 MIT 声明随源码保留。
- `src/chat/message.tsx`：消息外框、成员身份、用户正文与空等待；消费方通过 children 注入内容和业务动作。
- `src/chat/mention.tsx`：输入框与已发送消息共用的成员标签外观；点名身份与正文解析仍由消费应用提供。

- `src/chat/send-button.tsx`：assistant-ui 输入上下文中的发送/停止按钮；目标执行与停止回调由应用提供。
- `src/chat/execution.tsx`：执行过程布局、折叠、问答/审批、结果提示、成果预览。只收呈现模型和回调。
- `src/chat/output-workspace.tsx` 提供可并排的成果标签、选择页、阅读位置及关闭后的焦点恢复。应用传入当前会话已获授权的文件、原件链接与读取函数，并决定桌面分栏或窄屏单面布局。在独立展示执行组件时，文件按钮继续使用组件自带的预览弹窗。
- `src/chat/types.ts`：ExecutionView、ExecutionProjection、ExecutionControl 等 UI 接口；不导入 Hutian 业务契约。

## 消费契约

成员资料入口由应用提供回调：`ChatMention.onActivate` 用于已发送标签，`AssistantMessageBody.onOpenMember` 用于消息头像和姓名。没有回调时维持原有静态呈现，输入框内的标签不打开资料。通用组件只负责按钮外观与键盘语义，成员读取、详情侧栏、私聊和管理跳转归消费应用。

消费方负责提供真实消息和 assistant-ui runtime；通过 Thread components/composer slots 注入成员身份、引用、回复对象和业务操作。不要重新实现消息容器、输入框和滚动器。

ChatExecution 接收：

- `activity`：执行状态、权威开始/结束时间、请求、命令回执、输出展示数据。
- `projection`：有顺序和稳定 id 的文本、工具、思考摘要、诊断与差异块。
- `runId`：展开偏好和 DOM 标识；调用方必须按运行隔离。
- `onControl`：带 operationId 的停止或审批回调。返回 ok 仅表示请求提交；组件继续等待 activity 的权威回执。
- `onRetrieveOutputs`：补取原成果回调；普通成功输出不显示恢复动作。
- `outputs[].href/loadPreview`：调用方授权后的下载地址与按需正文读取；UI 不拼业务 URL。
- `renderBody/children`：成员身份与答案插槽；只折叠过程，保留身份和答案。

Hutian 当前在自己的 `chat-execution-projection.tsx` 中解释 Dock/Matrix 事件，在 `chat-execution.tsx` 中提供 API 回调。调整服务协议只改应用；调整外观和通用阅读交互只改本项目。

## 阅读与交互规则

- 输入、等待、公开说明、工具与答案可以在同一轮自然推进。公开文本即时呈现，不通过演示定时器制造流式效果。
- 运行中不加外层“处理中”标题；唯一“工作中”状态在内容末尾。尚无内容时不预挂空头像；多人等待可带目标成员名称。
- 只有 completed 且有答案才默认收起过程。失败、停止、unknown、无答案时保留过程。用户手动偏好优先，按运行保存。
- 结束标题与细分隔位于身份之前；停止显示“已停止”，不把停止提交回执当作已经停止。
- 工具图标常驻、短命令默认可见；详情箭头在末尾。成功状态不常驻，失败和未知明确显示。连续工具按稳定调用 ID 聚合，按动作类型计数，详情独立展开；普通文字、思考和系统提示保持原顺序并分隔工具片段。
- 思考默认收起；运行中在同一行预览最新非空公开摘要，长行跟随最新文字，展开复用 ActivityMarkdown 渲染段落、加粗和列表（正文 14px/20px）。图标固定，文字 shimmer 尊重减少动态效果。结束自动收起，手动展开/收起优先；正文最多 240px，用户上滚时停止跟随。空摘要运行中隐藏，历史无摘要仅显示结束状态。完成秒数是成对生命周期事件的观察区间，向上取整且至少 1 秒，不是模型内部计算耗时；缺失时间不补造。保留原文和原语言。
- 工具展开以结果或错误为主，所有工具均不显示二级“调用详情”或参数折叠；不重复展示完整原始记录。输出限制高度、允许滚动，不能挤走正式正文。
- 审批绑定真实请求，选项保留 optionId 与原语义，等待和结果未知分别显示。普通发送不充当批准。
- 历史分页由 runtime 提供 `hasEarlier` / `onLoadEarlier`；Thread 接近顶部时调用原生 `loadEarlier`，并使用 assistant-ui 的插入位置保护。应用通过 `historyError` 提供失败提示，失败后暂停自动读取，原位 `LoadEarlier` 按钮重试；不会预取整个会话。
- 最新位置使用 assistant-ui 跟随；上滚时尊重阅读位置；展开过程使用同一滚动保护，不叠加第二套滚动器。
- Markdown 不执行 HTML；外链安全打开。消息不可变，不对成功回复提供编辑、重生成或答案分支。
- 附件、引用、检索材料与原生权限分别由消费方授权；不把候选资料伪装成回答引用。

## 演示与真实验收

`pnpm dev` 打开文档站。场景位于 `apps/docs/src/chat-showcase.tsx`，与生产源码分开。手动选择等待、流式内容、审批、提问、完成、失败、停止与未知状态；输入消息、附加文件、展开工具和思考、查看成果。展示的数据不是模型实际执行。

文档预览验证组件独立可用；Hutian 中另行验证旧消息、发送、执行回执与真实审批，构建或展示页通过不能替代真实链路。

2026-11-17：ToolStep 增加 neutral 展示状态，用于用户取消等仍需提示的中性状态；使用中性色文字，不附加失败图标、不计入组失败提示。正常空结果、比较差异与条件不成立和普通完成一样使用 complete，工具行不常驻结果标签，说明放在展开详情。命令含义与退出码解释留在消费方，组件不解析命令或改写原始回执。

2026-11-17 终端与 MCP 展开层级校正：终端行收起显示命令摘要，展开隐藏该摘要并直接显示完整命令与输出，不显示“调用详情”、正常退出码或正常结果标签。按 Owner 最新要求，MCP 同样移除参数二级展开，只显示结果或错误。仅原错误缺乏正文时才以退出码作错误信息，不渲染原始工具信封。

2026-11-17 同类交互复核：消费方对搜索/网页读取提供摘要；无正文工具以 `detail: null` 表示，只显示静态行，不提供空展开按钮。终端实际输出采用五行高的可滚动区域。审批直接显示请求目标、命令/原生说明、工作目录和原选项；移除整份请求 JSON 的二级折叠，不重复展示协议 ID、状态和选项定义。审批提交与权限语义不变。MCP 结果、真实错误、思考与整轮折叠继续遵守上述规则，不新增调试入口。

2026-11-18 消息对齐：AssistantMessageBody 使用两列网格，头像与名称共用首行并垂直居中，正文从第二列起始。消费方的复制/更多操作栏沿正文左边缘排布，带图标按钮须显式覆盖 has-[>svg] 水平内边距，不能只设置普通 px。真实聊天15条回复在1440px与390px视口核对：头像/名称中心、正文/操作栏及首图标左边缘差值均为0；设计包、文档站与Web构建通过，保留未提交。

2026-11-18 同类复查：成果文件按钮、审批区域停止按钮补齐 `has-[>svg]:px-0`，避免仅写px-0仍受Button图标规则影响。Hutian消息“更多”菜单的引用、保存结果、交接操作统一px-2。浏览器在真实聊天核对菜单操作左边缘一致，文档站使用真实ChatExecution组件核对成果及审批停止图标偏移均为0（仅查看演示，不操作真实运行）。私聊顶部、成员列表已有items-center，默认assistant-ui操作栏的负边距用于抵消图标按钮内边距，保留其既有布局。设计文档站/Web构建与Web类型检查通过，私有证据位于Hutian的message-similar-acceptance.json；未新增测试、提交或发布。

2026-11-18 公开摘要排版：ThinkingState 展开正文复用 ActivityMarkdown，加粗、段落和列表按 Markdown 阅读；保持原公开摘要字符串、折叠偏好和 240px 内部滚动。文档站真实组件核对 strong/list 渲染与 20px 段落行高，Hutian 历史会话展开核对 7 条已有摘要加粗正常。设计包/文档站构建、Web 类型检查和构建通过，已更新本机前端；未更改执行端摘要配置。检查发现 Dock 源码默认 model_reasoning_summary=concise，ACP 按分段累计公开 summary，Web 按快照更新；当前接口所查摘要为单行，尚未定位用户截图的特定记录，不据此断言该条上游数据。私有验收记录在 os/.local/thinking-20261118/。


2026-11-18 工具聚合与同类交互：ToolStep 增加可选 kind，由消费方依据原生 commandActions / ACP kind / 工具类型分类；搜索、文件、目录、命令、修改、网页、MCP 和技能使用对应图标。ToolChips 自动汇总连续片段，进行中/失败/未知默认展开，成功结束收起，手动选择优先；当前片段调用间隙由 inProgress 保持展开。长列表最多 288px，跟随新内容，用户上滚后停止跟随；收起再展开保留单项详情状态。失败、未知与取消不被聚合标题隐藏，窄屏摘要截断且保留完整 title。思考预览去除 Markdown 排版标记，展开继续按 Markdown 阅读。消费方补齐 stdout/stderr 和 ACP 文本块输出提取，避免有输出却显示无输出；压缩提示只识别执行端明确事件/旧版固定通知，不据 token 数猜测。

本轮验收：真实 Hutian 历史消息中的 15 个工具片段核对了搜索/网页/MCP/命令与失败提示；文档站真实组件核对完成、进行中、失败、未知、键盘展开、手动收起优先、详情状态保留及 390px 布局。详细摘要使用同一 Codex ACP Driver 做隔离只读试跑，请求 detailed，执行成功，公开摘要仍为 32 字符单行；未改默认摘要、模型、推理或权限。没有为本次验证触发真实长上下文压缩；该提示的实机触发仍未覆盖。源码未提交，证据在 os/.local/tool-groups-20261118/ 和 harness-dock/.local/detailed-summary-20261118/。

2026-11-18 图片附件：消费应用复用 ImageRoot/ImagePreview/ImageZoom 组合发送前与消息缩略图，上传状态和授权地址由应用提供。图片读取失败有文字提示，大图入口支持 Enter/Space，Esc 关闭；不引入标注编辑或独立上传服务。

2026-11-18 图片查看器：ImageZoom 接受可选 downloadHref，由消费方提供授权下载地址；仅打开预览时显示下载图标，不在缩略图下常驻下载文字。
