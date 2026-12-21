import { chat, prop } from "../../model";

export default {
  ...chat(
    "composer",
    "Composer 输入与发送",
    "划选正文后，单条引用显示摘要，多条引用合并计数。点击标签可查看原文、编辑注释或移除。",
    "src/chat/send-button.tsx",
    'import { ChatSendButton } from "@hutian-ai/design/chat/send-button";\n\n<ChatSendButton\n  busy={sending}\n  stopping={stopping}\n  stop={stopCurrent}\n  attachments={hasFiles}\n  label="发送消息"\n/>',
    [
      prop("busy / stopping", "boolean", "提交中和停止中的交互状态。"),
      prop("stop", "() => Promise<void>", "停止明确目标的当前运行。"),
      prop("selections", "boolean", "是否带有选段或注释。仅引用时也可发送。"),
      prop("attachments", "boolean", "是否存在可发送附件。"),
      prop("label", "string", "发送按钮的可访问名称。"),
    ],
    ["用 SelectionList 展示待发送的选段，确认保存后再清除本次引用。"],
  ),
  order: 3,
};
