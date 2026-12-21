import {
  createContext,
  useContext,
  useMemo,
  useRef,
  useId,
  useState,
} from "react";
import {
  AssistantRuntimeProvider,
  MessagePrimitive,
  useAuiState,
  useExternalStoreRuntime,
  type ThreadMessageLike,
} from "@assistant-ui/react";
import { Terminal } from "lucide-react";
import { Thread } from "../../../src/assistant-ui/thread.aui";
import {
  AssistantMessageBody,
  ChatMessageRoot,
  ChatFace,
  ChatMessageActions,
  ChatReplyPreview,
  UserMessageContent,
} from "../../../src/chat/message";
import {
  ComposerAddAttachment,
  UserMessageAttachments,
} from "../../../src/assistant-ui/elements/attachment.aui";
import {
  ChatSelectionTools,
  SelectionList,
  useChatSelections,
} from "../../../src/chat/selection";
import { ChatSendButton } from "../../../src/chat/send-button";
import {
  MarkdownText,
  ActivityMarkdown,
} from "../../../src/assistant-ui/markdown-text";
import { ChatExecution } from "../../../src/chat/execution";
import type {
  ExecutionProjection,
  ExecutionView,
} from "../../../src/chat/types";
import { Button } from "../../../src/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../../../src/ui/select";

type Scene =
  | "waiting"
  | "running"
  | "approval"
  | "question"
  | "completed"
  | "failed"
  | "cancelled"
  | "unknown";
const labels: Record<Scene, string> = {
  waiting: "等待首条内容",
  running: "流式回复与工具",
  approval: "原生审批",
  question: "结构化提问",
  completed: "完成与过程折叠",
  failed: "失败",
  cancelled: "停止",
  unknown: "结果待核对",
};
const SceneContext = createContext<{
  scene: Scene;
  setScene: (s: Scene) => void;
  reply: (name: string, text: string) => void;
}>({ scene: "completed", setScene: () => {}, reply: () => {} });
const answer =
  '基础 UI 和聊天 UI 已拆分。\n\n- 消息、输入框与工具过程使用同一套组件。\n- 业务数据和权限由调用方提供。\n\n```tsx\nimport { Button } from "@hutian-ai/design/ui/button";\n```';

function AssistantPreview() {
  const { scene, setScene, reply } = useContext(SceneContext);
  const running = ["waiting", "running", "approval", "question"].includes(
    scene,
  );
  const activity: ExecutionView = {
    state: running ? "running" : scene,
    startedAt: "2026-11-16T00:00:00Z",
    finishedAt: running ? null : "2026-11-16T00:00:12Z",
    historyTruncated: false,
    outputsState:
      scene === "unknown" || scene === "failed"
        ? "unconfirmed"
        : scene === "completed"
          ? "available"
          : "none",
    commands: [],
    outputs:
      scene === "completed"
        ? [
            {
              id: "demo-output",
              name: "design-notes.md",
              href: "data:text/plain;charset=utf-8,Hutian%20Design%20demo",
              loadPreview: async () =>
                "# 展示数据\n这是一份演示成果，不会请求 Hutian API。",
            },
          ]
        : [],
    interactions:
      scene === "approval"
        ? [
            {
              id: "demo-approval",
              title: "运行构建命令",
              status: "pending",
              canAllow: true,
              details: { rawInput: { command: "pnpm build" } },
              options: [
                { optionId: "once", name: "Allow once", kind: "allow_once" },
                { optionId: "deny", name: "Reject once", kind: "reject_once" },
              ],
            },
          ]
        : scene === "question"
          ? [
              {
                id: "demo-question",
                title: "选择展示范围",
                status: "pending",
                canAllow: false,
                form: {
                  mode: "form",
                  message: "演示结构化问答，不会保存业务配置。",
                  requestedSchema: {
                    type: "object",
                    required: ["scope"],
                    properties: {
                      scope: {
                        type: "string",
                        title: "展示范围",
                        enum: ["基础组件", "聊天组件"],
                      },
                    },
                  },
                },
              },
            ]
          : [],
  };
  // Running scenes show elapsed time from opening this preview, not a fabricated result.
  const [openedAt] = useState(() => new Date().toISOString());
  if (running) activity.startedAt = openedAt;
  const projection: ExecutionProjection = {
    final: scene === "completed" ? answer : "",
    blocks:
      scene === "waiting"
        ? []
        : [
            {
              id: "thinking",
              thinking: {
                startedAt: "2026-11-16T00:00:00Z",
                completedAt: "2026-11-16T00:00:02Z",
                summary:
                  "先确认通用呈现与业务数据的边界，再检查组件引用。此内容为公开摘要的展示示例。",
              },
            },
            {
              id: "commentary",
              text: "我正在核对组件依赖，并检查聊天输入与执行过程。",
            },
            ...[1, 2].map((n) => ({
              id: `tool-${n}`,
              tool: {
                id: `tool-${n}`,
                icon: <Terminal className="size-4" />,
                label: "终端",
                chip: n === 1 ? "pnpm typecheck" : "pnpm build",
                mono: false,
                status: (scene === "failed" && n === 2
                  ? "failed"
                  : scene === "running" && n === 2
                    ? "running"
                    : scene === "unknown"
                      ? "unconfirmed"
                      : "complete") as
                  "failed" | "running" | "unconfirmed" | "complete",
                statusLabel:
                  scene === "failed" && n === 2
                    ? "未完成"
                    : scene === "unknown"
                      ? "结果未记录"
                      : scene === "running" && n === 2
                        ? "处理中"
                        : "已完成",
                detail: (
                  <pre className="font-mono">
                    {n === 2 && scene === "failed"
                      ? "示例错误：无法解析组件导出。"
                      : "此处为演示输出，不是实际构建回执。"}
                  </pre>
                ),
              },
            })),
          ],
  };
  const body =
    scene === "completed"
      ? answer
      : scene === "running"
        ? "基础组件已经完成分离，正在检查聊天组合的"
        : "";
  return (
    <ChatMessageRoot role="assistant">
      <ChatExecution
        key={scene}
        runId={`design-showcase-${scene}`}
        failure={{
          runtimeLabel: "演示设备",
          reason: "构建失败，无法解析组件导出。",
        }}
        activity={activity}
        projection={projection}
        hasAnswer={Boolean(body)}
        onControl={async (command) => {
          if (command.kind === "stop") setScene("cancelled");
          return { ok: true };
        }}
        onRetrieveOutputs={async () => ({
          ok: false,
          error: "这是成果未确认的演示状态，没有连接执行端。",
        })}
        renderBody={(content) => (
          <AssistantMessageBody
            name="演示助手"
            actions={
              scene === "completed" && (
                <ChatMessageActions onReply={() => reply("演示助手", answer)} />
              )
            }
            showTime={scene === "completed"}
            portrait={<ChatFace name="演" />}
          >
            {content}
          </AssistantMessageBody>
        )}
      >
        {body && (
          <div data-conversation-selectable="">
            <ActivityMarkdown text={body} />
          </div>
        )}
      </ChatExecution>
    </ChatMessageRoot>
  );
}
function UserPreview() {
  const { reply } = useContext(SceneContext);
  const text = useAuiState((s) =>
    s.message.content
      .filter((c) => c.type === "text")
      .map((c) => c.text)
      .join(" "),
  );
  const excerpts = useAuiState(
    (s) => s.message.metadata.custom.excerpts as string[] | undefined,
  );
  const quoted = useAuiState(
    (s) => s.message.metadata.custom.quote as string | undefined,
  );
  return (
    <ChatMessageRoot role="user">
      <UserMessageContent onReply={() => reply("我", text)}>
        {excerpts?.map((text, i) => (
          <div
            key={i}
            className="border-l-2 border-ring px-2 text-sm whitespace-pre-wrap"
          >
            {text}
          </div>
        ))}
        {quoted && (
          <div className="truncate border-l-2 border-ring px-2 text-xs text-muted-foreground">
            {quoted}
          </div>
        )}
        <div data-conversation-selectable="">
          <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
        </div>
        <UserMessageAttachments />
      </UserMessageContent>
    </ChatMessageRoot>
  );
}
function PreviewComposerActions({ selections }: { selections: boolean }) {
  const attachments = useAuiState((s) => s.composer.attachments.length > 0);
  return (
    <div className="flex items-center justify-between">
      <ComposerAddAttachment />
      <ChatSendButton
        selections={selections}
        showLabel
        busy={false}
        stopping={false}
        attachments={attachments}
        label="发送消息"
      />
    </div>
  );
}
export function ChatShowcase({
  initialScene = "completed",
}: { initialScene?: Scene } = {}) {
  const root = useRef<HTMLDivElement>(null);
  const scope = { room: "design-preview-" + useId() };
  const selections = useChatSelections(scope);
  const focus = () =>
    root.current
      ?.querySelector<HTMLElement>('[aria-label="消息输入框"]')
      ?.focus();
  const [scene, setScene] = useState<Scene>(initialScene);
  const [quote, setQuote] = useState<{ name: string; text: string } | null>(
    null,
  );
  const reply = (name: string, text: string) => {
    setQuote({ name, text });
    document
      .querySelector<HTMLElement>('.chat-preview [aria-label="消息输入框"]')
      ?.focus();
  };
  const [messages, setMessages] = useState<ThreadMessageLike[]>([
    {
      id: "demo-user",
      role: "user",
      content: [{ type: "text", text: "帮我把设计系统拆分出来，并说明结果。" }],
    },
    {
      id: "demo-assistant",
      role: "assistant",
      content: [{ type: "text", text: answer }],
    },
  ]);
  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    convertMessage: (message) => ({
      ...message,
      metadata: {
        ...message.metadata,
        custom: {
          ...message.metadata?.custom,
          sourceEventId: message.id,
          name: message.role === "user" ? "我" : "演示助手",
        },
      },
    }),
    isRunning: false,
    onNew: async (message) => {
      setMessages((previous) => [
        ...previous,
        {
          ...message,
          id: crypto.randomUUID(),
          metadata: {
            custom: {
              quote: quote ? quote.name + " · " + quote.text : "",
              excerpts: selections.references.map((r) =>
                [r.text, r.comment].filter(Boolean).join("\n"),
              ),
            },
          },
        },
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: [{ type: "text", text: answer }],
        },
      ]);
      selections.confirm();
      setScene("completed");
      setQuote(null);
    },
    adapters: {
      attachments: {
        accept: "*",
        add: async ({ file }) => ({
          id: crypto.randomUUID(),
          type: "file",
          name: file.name,
          contentType: file.type || "application/octet-stream",
          file,
          status: { type: "requires-action", reason: "composer-send" },
        }),
        send: async (attachment) => ({
          ...attachment,
          status: { type: "complete" },
          content: [
            {
              type: "file",
              data: "",
              mimeType: attachment.contentType || "application/octet-stream",
            },
          ],
        }),
        remove: async () => {},
      },
    },
  });
  const components = useMemo(
    () => ({ AssistantMessage: AssistantPreview, UserMessage: UserPreview }),
    [],
  );
  return (
    <SceneContext.Provider value={{ scene, setScene, reply }}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <div>
          <h2 className="text-sm font-semibold">聊天工作面</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            划选消息原文可引用或添加注释。发送、附件与审批仅用于本页演示。
          </p>
        </div>
        <Select
          value={scene}
          onValueChange={(value) => setScene(value as Scene)}
        >
          <SelectTrigger className="w-52" aria-label="聊天展示状态">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(labels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setMessages([]);
            setQuote(null);
          }}
        >
          空会话
        </Button>
      </div>
      <div
        ref={root}
        className="chat-preview chat-surface h-[min(760px,76dvh)] min-h-[500px]"
        style={{ background: "var(--chat-grid), var(--background)" }}
      >
        <AssistantRuntimeProvider runtime={runtime}>
          <ChatSelectionTools scope={scope} rootRef={root} focus={focus} />
          <Thread
            autoFocus={false}
            components={components}
            composer={{
              placeholder: "输入消息，体验同一套聊天组件…",
              header: (
                <>
                  <SelectionList scope={scope} items={selections.references} />
                  {quote && (
                    <ChatReplyPreview
                      {...quote}
                      onCancel={() => setQuote(null)}
                    />
                  )}
                </>
              ),
              onStopShortcut: quote ? () => setQuote(null) : undefined,
              actions: (
                <PreviewComposerActions
                  selections={!!selections.references.length}
                />
              ),
            }}
          />
        </AssistantRuntimeProvider>
      </div>
    </SceneContext.Provider>
  );
}
