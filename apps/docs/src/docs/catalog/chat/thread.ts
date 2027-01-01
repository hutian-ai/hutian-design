import { chat, prop } from "../../model";

export default {
  ...chat(
    "thread",
    "Thread 聊天工作面",
    "消息、输入框、附件、滚动锚点与执行过程的完整组合。",
    "src/assistant-ui/thread.aui.tsx",
    'import { AssistantRuntimeProvider } from "@assistant-ui/react";\nimport { Thread } from "@hutian-ai/design/assistant-ui/thread.aui";\n\n<AssistantRuntimeProvider runtime={runtime}>\n  <Thread autoFocus={false} />\n</AssistantRuntimeProvider>',
    [
      prop("components", "ThreadComponents", "覆盖消息、工具和组合 slots。"),
      prop(
        "composer",
        "ThreadComposerConfiguration",
        "插入资料、输入操作和 Mention 入口。",
      ),
      prop(
        "composer.isSendShortcut",
        "(event: KeyboardEvent, text: string) => boolean",
        "按草稿内容判断 Enter 是否发送。输入法、点名和换行键优先。",
      ),
      prop(
        "historyError",
        "string",
        "历史加载失败提示；暂停自动加载并显示原位重试。",
      ),
      prop("autoFocus", "boolean", "是否自动聚焦输入框。", "true"),
      prop(
        "autoLoadEarlier",
        "boolean",
        "定位孤立消息时可关闭顶部自动翻页，由消息旁的按钮调用 loadEarlier。",
        "true",
      ),
    ],
    [
      "用右上角的菜单切换回复、审批和异常场景。输入内容只在本页演示。",
      "由应用提供实际运行状态和消息记录，翻页与恢复都沿用同一份记录。",
      "分页通过 runtime 的 hasEarlier / onLoadEarlier 接入，向上滚动自动读取，assistant-ui 保持阅读位置。",
    ],
  ),
  order: 0,
};
