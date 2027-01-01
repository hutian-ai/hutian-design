import { chat, prop } from "../../model";

export default {
  ...chat(
    "execution",
    "Execution 执行过程",
    "点「播放演示」看两馆并行核对、逐条返回回执，再收起过程。点分支或执行详情会暂停播放，点「继续演示」接着看。完成后可点结论里的引文核对原文。",
    "src/chat/execution.tsx",
    'import { ActivityMarkdown } from "@hutian-ai/design/assistant-ui/markdown-text";\nimport { ChatExecution } from "@hutian-ai/design/chat/execution";\n\n<ChatExecution\n  runId={runId}\n  activity={view}\n  projection={projection}\n  onControl={control}\n  onRetrieveOutputs={retrieve}\n  hasAnswer={Boolean(answer)}\n>\n  <ActivityMarkdown text={answer} />\n</ChatExecution>',
    [
      prop("activity", "ExecutionView", "权威状态、时间、请求和成果。"),
      prop(
        "streamFade",
        "boolean",
        "仅对运行中追加的公开过程文字与正式回答渐显。已加载内容和重新挂载的片段直接显示。启用时遵循系统减少动效设置。",
      ),
      prop(
        "renderWorkingIndicator",
        "ChatExecutionProps['renderWorkingIndicator']",
        "可按 waiting、writing 或 working 自定义执行中的图标。状态文字、等待说明和操作保持原样。未传入时使用默认图标。",
      ),
      prop(
        "activity.outputProgress",
        "ExecutionView['outputProgress']",
        "显示取回准备、当前文件、已收字节及校验状态。补取期间保留原运行状态，隐藏重复补取入口。",
      ),
      prop(
        "failure",
        "{ reason, runtimeLabel? }",
        "失败时直接显示调用方提供的安全说明和执行环境，收起过程后仍可见。",
      ),
      prop(
        "projection",
        "ExecutionProjection",
        "按事件顺序提供过程块。at 用于排列补充回执。连续同类诊断可展开查看全部详情，progress 显示最新进度。",
      ),
      prop(
        "stopReceipt",
        "ChatExecutionProps['stopReceipt']",
        "renderDownloadCard 接收含 detail 的等待回执，传给 DownloadCard 的 waitLabel 后，回执显示在卡片标题行。下载状态随进度更新。没有卡片时，runDetails 提供独立的「运行详情」。",
      ),
      prop(
        "activity.outputs[].videoPreview",
        "string",
        "已授权的视频预览地址。聊天中点首帧播放，点文件名在工作区打开。无音轨时标记“无声”，有声视频提供音量控制。原件下载仍使用 href。",
      ),
      prop("runId", "string", "隔离展开偏好的运行标识。"),
      prop(
        "projection.blocks[].tool.auxiliary",
        "ToolStep['auxiliary']",
        "携带任务名、请求型号与实际回执。已完成且能对应回执标识时，回答里精确匹配的引文可点开核对。",
      ),
      prop(
        "reviews / onReview",
        "ChatExecutionProps",
        "应用按回执标识传入补查进度与回复入口。点击补查只预填追问，由用户确认发送。",
      ),
      prop(
        "onControl / onRetrieveOutputs",
        "async callback",
        "业务动作通过调用方接入。",
      ),
      prop(
        "renderBody",
        "(content: ReactNode, controls?: ReactNode) => ReactNode",
        "把 controls 放在成员名旁，显示收起和执行详情入口。成员身份与正式答案始终可见。",
      ),
    ],
    [
      "演示仅使用本地资料。中途点「停止」保留已返回的回执，未完成的分支不生成结果。点模型署名可回看完整过程。",
    ],
  ),
  order: 8,
};
