import { chat, prop } from "../../model";

export default {
  ...chat(
    "execution",
    "Execution 执行过程",
    "按事件顺序展示公开说明与工具，完成后折叠过程并保留答案。",
    "src/chat/execution.tsx",
    'import { ActivityMarkdown } from "@hutian-ai/design/assistant-ui/markdown-text";\nimport { ChatExecution } from "@hutian-ai/design/chat/execution";\n\n<ChatExecution\n  runId={runId}\n  activity={view}\n  projection={projection}\n  onControl={control}\n  onRetrieveOutputs={retrieve}\n  hasAnswer={Boolean(answer)}\n>\n  <ActivityMarkdown text={answer} />\n</ChatExecution>',
    [
      prop("activity", "ExecutionView", "权威状态、时间、请求和成果。"),
      prop(
        "failure",
        "{ reason, runtimeLabel? }",
        "失败时直接显示调用方提供的安全说明和执行环境，收起过程后仍可见。",
      ),
      prop("projection", "ExecutionProjection", "已映射为 UI 的有序过程块。"),
      prop(
        "stopReceipt",
        "ChatExecutionProps['stopReceipt']",
        "renderDownloadCard 接收含 detail 的等待回执，传给 DownloadCard 的 waitLabel 后，回执显示在卡片标题行。下载状态随进度更新。没有卡片时，runDetails 提供独立的「运行详情」。",
      ),
      prop("runId", "string", "隔离展开偏好的运行标识。"),
      prop(
        "onControl / onRetrieveOutputs",
        "async callback",
        "业务动作通过调用方接入。",
      ),
      prop(
        "renderBody",
        "(content: ReactNode) => ReactNode",
        "插入成员身份；不折叠身份与正式答案。",
      ),
    ],
  ),
  order: 8,
};
