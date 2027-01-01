import { chat, prop } from "../../model";

export default {
  ...chat(
    "messages",
    "Message 消息与身份",
    "你的消息靠右显示。成员的姓名和岗位与头像对齐，回复正文在下方展开。",
    "src/chat/message.tsx",
    'import { MessagePrimitive } from "@assistant-ui/react";\nimport { Thread } from "@hutian-ai/design/assistant-ui/thread.aui";\nimport { MarkdownText } from "@hutian-ai/design/assistant-ui/markdown-text";\nimport { AssistantMessageBody, ChatMessageRoot } from "@hutian-ai/design/chat/message";\n\nfunction AssistantMessage() {\n  return (\n    <ChatMessageRoot role="assistant">\n      <AssistantMessageBody name="林">\n        <MessagePrimitive.Parts components={{ Text: MarkdownText }} />\n      </AssistantMessageBody>\n    </ChatMessageRoot>\n  );\n}\n\n// 放在应用已有的 AssistantRuntimeProvider 内\n<Thread components={{ AssistantMessage }} />',
    [
      prop(
        "actions",
        "ReactNode",
        "UserMessageContent 的附加消息操作，和回复、复制一起显示。",
      ),
      prop("role", "user | assistant", "ChatMessageRoot 的消息角色。"),
      prop(
        "jobTitle",
        "string",
        "可选岗位，显示在姓名旁。目录与成员列表可复用 ChatMemberName。",
      ),
      prop(
        "name / status",
        "string",
        "AssistantMessageBody 的成员名称和局部状态。",
      ),
    ],
    [
      "自己的消息靠右，成员回复靠左。成员头像和姓名与回复对齐，复杂内容沿用正文排版。",
    ],
  ),
  order: 1,
};
