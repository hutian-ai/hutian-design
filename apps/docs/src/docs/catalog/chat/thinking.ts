import { chat, prop } from "../../model";

export default {
  ...chat(
    "thinking",
    "Thinking 思考摘要",
    "运行中单行预览最新公开摘要，展开按 Markdown 阅读；手动折叠偏好优先。",
    "src/beautiful-ui/thinking-state.tsx",
    'import ThinkingState from "@hutian-ai/design/beautiful-ui/thinking-state";\n\n<ThinkingState label="思考中" active={true} summary={publicSummary} />',
    [
      prop(
        "label",
        "ReactNode",
        "思考状态标签；调用方可传观察区间，不能称为模型内部计算耗时。",
      ),
      prop("active", "boolean", "当前是否有思考事件在进行。"),
      prop("summary", "string", "执行端明确提供的公开摘要。"),
      prop("defaultOpen", "boolean", "初始展开状态。", "false"),
    ],
    [
      "无原生事件不补造思考；无公开摘要不挂载空展开。原始思维流不进入公开记录。",
    ],
  ),
  order: 5,
};
