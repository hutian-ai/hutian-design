import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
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
import { BookOpen, FileSearch, RotateCcw, SquarePen } from "lucide-react";
import { DemoPortrait } from "./docs/date-demo";
import { PlaybackControls, usePlayback } from "./docs/playback";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../src/ui/tooltip";
import "./chat-showcase.css";
import { Thread } from "../../../src/assistant-ui/thread.aui";
import {
  AssistantMessageBody,
  ChatMessageRoot,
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
import { DownloadCard } from "../../../src/chat/download-details";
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
  | "questionGroups"
  | "completed"
  | "transfer"
  | "download"
  | "failed"
  | "cancelled"
  | "unknown";
const labels: Record<Scene, string> = {
  waiting: "等待首条内容",
  running: "流式回复与工具",
  approval: "原生审批",
  question: "结构化提问",
  questionGroups: "多组提问",
  completed: "完成与过程折叠",
  transfer: "成果传输",
  download: "停止等待下载",
  failed: "失败",
  cancelled: "停止",
  unknown: "结果待核对",
};
const SceneContext = createContext<{
  scene: Scene;
  afterPlayback?: ReactNode;
  showCalls?: boolean;
  frame?: number;
  run?: number;
  stop?: () => void;
  setScene: (s: Scene) => void;
  reply: (name: string, text: string) => void;
}>({ scene: "completed", setScene: () => {}, reply: () => {} });
export const hallNotes = [
  {
    title: "东展厅 · 开放安排",
    quote: "东展厅 5 月 2 日开放，时间为 09:00–15:00，预约上限 140 人。",
    detail: "东厅入口较窄，建议错峰入场。首场 40 人，其余两场各 50 人。",
  },
  {
    title: "西展厅 · 开放安排",
    quote: "西展厅 5 月 3 日开放，时间为 10:00–16:00，预约上限 95 人。",
    detail: "西厅接受全天预约，参观前请准备好预约码。",
  },
];
const answer =
  "东展厅 **5 月 2 日**开放，限 140 人。西展厅 **5 月 3 日**开放，限 95 人。\n\n两个展厅错开一天，建议在预约页上把日期放在馆名旁边。";
const lookupAnswer =
  hallNotes.map(({ quote }) => quote).join("\n\n") +
  "\n\n两馆错开一天开放，建议在预约页上把日期放在馆名旁边。";
const phases = [
  "查阅两馆原文",
  "并行核对两馆",
  "东展厅已返回",
  "两份回执已齐",
  "整理预约指南",
  "指南已生成",
];
const phaseDuration = 2100;
const firstReceipt = 2;

function lookupBlocks(frame: number, stopped: boolean) {
  const pending = stopped
    ? ({ status: "neutral", statusLabel: "已停止，未收到结果" } as const)
    : ({ status: "running", statusLabel: "处理中" } as const);
  const complete = { status: "complete", statusLabel: "已完成" } as const;
  const blocks: ExecutionProjection["blocks"] = [
    {
      id: "docs",
      tool: {
        id: "docs",
        kind: "fetch",
        icon: null,
        label: "查阅资料",
        chip: "开放安排",
        mono: false,
        ...(frame > 0 ? complete : pending),
        detail:
          frame > 0
            ? hallNotes.map(({ quote }) => quote).join("\n")
            : pending.statusLabel,
      },
    },
  ];
  if (!frame) return blocks;
  hallNotes.forEach(({ title, quote, detail }, i) => {
    const id = "call-" + i;
    const model = i ? "演示模型 B" : "演示模型 A";
    const returned = frame >= i + firstReceipt;
    blocks.push({
      id,
      tool: {
        id,
        icon: null,
        label: "辅助模型",
        service: "演示网关",
        chip: title,
        ...(returned ? complete : pending),
        mono: false,
        reviewReceiptId: returned ? id : undefined,
        auxiliary: {
          task: "提取字段",
          title,
          requestedModel: model,
          receipt: returned
            ? {
                model,
                result: quote,
                evidence: [{ quote, line: i + 1 }],
                missing: [],
                needsReview: false,
                outcome: { kind: "complete" },
                unsupportedNumbers: [],
              }
            : undefined,
        },
        detail: returned ? detail : pending.statusLabel,
      },
    });
  });
  return blocks;
}
const handout =
  "# 清溪展馆 · 预约指南\n\n" +
  hallNotes.map(({ quote, detail }) => quote + "\n\n" + detail).join("\n\n");
const openingMessages: ThreadMessageLike[] = [
  {
    id: "demo-user",
    role: "user",
    content: [
      {
        type: "text",
        text: "江弈，帮我核对两馆的日期和名额，再整理一份预约指南。",
      },
    ],
  },
  {
    id: "demo-assistant",
    role: "assistant",
    content: [{ type: "text", text: answer }],
  },
];

function AssistantPreview() {
  const { scene, frame, run, showCalls } = useContext(SceneContext);
  const latest = useAuiState(
    (s) => s.message.id === s.thread.messages.at(-1)?.id,
  );
  // Only the last turn participates. Its expandable rows survive each update.
  if (showCalls && !latest) return <AssistantScene scene="completed" />;
  return (
    <AssistantScene
      key={frame == null ? scene : run}
      scene={scene}
      frame={frame}
    />
  );
}

const scopeQuestion = {
  key: "scope",
  title: "导览先从哪一馆开始？",
  choices: ["东展厅", "西展厅"],
};
const demoGroups = [
  [
    scopeQuestion,
    {
      key: "detail",
      title: "指南里保留哪些信息？",
      choices: ["只写时间和名额", "加上入口与路线"],
    },
  ],
  [
    {
      key: "theme",
      title: "用哪种格式交付指南？",
      choices: ["网页", "打印版", "两种都要"],
    },
  ],
];

function AssistantScene({ scene, frame }: { scene: Scene; frame?: number }) {
  const { setScene, reply, showCalls, stop, afterPlayback } =
    useContext(SceneContext);
  const runId = useId();
  const branched =
    showCalls &&
    (frame != null || scene === "running" || scene === "completed");
  const responseText = branched ? lookupAnswer : answer;
  const [responses, setResponses] = useState<
    Record<
      string,
      {
        action: string;
        content?: Record<string, string>;
      }
    >
  >({});
  const questions =
    scene === "questionGroups"
      ? demoGroups
      : scene === "question"
        ? [[scopeQuestion]]
        : [];
  const running =
    ["waiting", "running", "approval"].includes(scene) ||
    questions.some((_, i) => !responses["demo-question-" + i]);
  const activity: ExecutionView = {
    state: running
      ? "running"
      : scene === "transfer" || scene === "download"
        ? "cancelled"
        : scene,
    outputProgress:
      scene === "transfer"
        ? {
            stage: "receiving",
            name: "展馆导览图.png",
            completed: 2,
            count: 6,
            received: 15 * 1024 * 1024,
            total: 40 * 1024 * 1024,
          }
        : undefined,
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
              name: "清溪展馆预约指南.md",
              href:
                "data:text/plain;charset=utf-8," + encodeURIComponent(handout),
              loadPreview: async () => handout,
            },
          ]
        : [],
    interactions:
      scene === "approval"
        ? [
            {
              id: "demo-approval",
              title: "生成预约指南预览",
              status: "pending",
              canAllow: true,
              details: { rawInput: { command: "pnpm build:guide" } },
              options: [
                { optionId: "deny", name: "拒绝", kind: "reject_once" },
                { optionId: "once", name: "允许一次", kind: "allow_once" },
              ],
            },
          ]
        : questions.map((group, i) => {
            const id = "demo-question-" + i;
            const response = responses[id];
            const accepted = response?.action === "accept";
            const title = group[0].title;
            const fields: Record<string, unknown> = {};
            for (const { key, title, choices } of group) {
              fields[key] = {
                type: "string",
                title,
                customValue: "custom",
                oneOf: [
                  ...choices.map((label) => ({ const: label, title: label })),
                  { const: "custom", title: "其他" },
                ],
              };
              fields[key + "Note"] = { type: "string", noteFor: key };
            }
            const labels = [...group[0].choices, "其他回答"];
            return {
              id,
              title,
              canAllow: false,
              status: response ? "delivered" : "pending",
              receiptLabel: response
                ? accepted
                  ? "已回答"
                  : "已拒绝回答"
                : undefined,
              ...(group.length > 1
                ? {
                    questionItems: group.map(({ key, title, choices }) => {
                      const value = accepted && response.content?.[key];
                      return {
                        title,
                        answer:
                          value && choices.includes(value)
                            ? value
                            : value === "custom"
                              ? "其他回答"
                              : undefined,
                      };
                    }),
                  }
                : {
                    summaryOptions: labels,
                    selectedOptionIndex: accepted
                      ? [...group[0].choices, "custom"].indexOf(
                          response.content?.[group[0].key] ?? "",
                        )
                      : undefined,
                  }),
              form: {
                mode: "form",
                message: title,
                requestedSchema: {
                  type: "object",
                  requireAnswers: true,
                  required: group.map((q) => q.key),
                  properties: fields,
                },
              },
            };
          }),
  };
  // Each replay frame is a local snapshot. Stop its display clock at the
  // sample time so inspecting a receipt never adds to the recorded duration.
  const [openedAt] = useState(() => new Date().toISOString());
  if (frame != null) {
    activity.finishedAt = new Date(
      Date.parse(activity.startedAt) + frame * phaseDuration,
    ).toISOString();
  } else if (running) activity.startedAt = openedAt;
  const projection: ExecutionProjection = {
    final: scene === "completed" ? responseText : "",
    wait:
      scene === "download"
        ? { label: "等待展馆导览图.png 下载", detail: "" }
        : undefined,
    blocks: branched
      ? lookupBlocks(
          frame ?? (running ? firstReceipt : phases.length - 1),
          scene === "cancelled",
        )
      : scene === "waiting"
        ? []
        : [
            {
              id: "thinking",
              thinking: {
                startedAt: "2026-11-16T00:00:00Z",
                completedAt: "2026-11-16T00:00:02Z",
                summary: "已找到两个展厅的开放安排，正在核对日期和预约上限。",
              },
            },
            {
              id: "commentary",
              text:
                scene === "download"
                  ? "正在等待展馆导览图.png 下载。"
                  : "我会把两个展厅的开放日期分开写，方便访客选对场次。",
            },
            ...[1, 2].map((n) => ({
              id: `tool-${n}`,
              tool: {
                id: `tool-${n}`,
                kind: "read" as const,
                icon:
                  n === 1 ? (
                    <BookOpen className="size-4" />
                  ) : (
                    <FileSearch className="size-4" />
                  ),
                label: "读取资料",
                chip: hallNotes[n - 1].title,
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
                      ? "西展厅的开放安排暂时无法读取。"
                      : scene === "unknown"
                        ? "还没有收到读取结果。"
                        : scene === "running" && n === 2
                          ? "正在读取西展厅的开放安排…"
                          : hallNotes[n - 1].quote}
                  </pre>
                ),
              },
            })),
          ],
  };
  const body =
    scene === "completed"
      ? responseText
      : frame === 4 && running
        ? "两馆错开一天开放，正在整理预约指南。"
        : scene === "running" && !branched
          ? "已确认东展厅有 140 个名额，西展厅的数据还在核对。"
          : "";
  return (
    <ChatMessageRoot role="assistant">
      <ChatExecution
        runId={`design-showcase-${frame == null ? scene : runId}`}
        streamFade={frame != null}
        failure={{
          runtimeLabel: "演示设备",
          reason: "西展厅的开放安排暂时无法读取，已保留东展厅的核对结果。",
        }}
        activity={activity}
        projection={projection}
        configuration={branched ? { model: "演示主模型" } : undefined}
        onSteer={branched && running ? async () => ({ ok: true }) : undefined}
        onReview={branched ? (subject) => reply("江弈", subject) : undefined}
        stopReceipt={
          scene === "download"
            ? {
                renderDownloadCard: (waitLabel) => (
                  <DownloadCard
                    waitLabel={waitLabel}
                    progress={{
                      name: "展馆导览图.png",
                      status: "暂无新进展",
                      received: 15 * 1024 * 1024,
                      total: 40 * 1024 * 1024,
                      updated: "演示数据",
                    }}
                  />
                ),
              }
            : undefined
        }
        hasAnswer={Boolean(body)}
        onControl={async (command) => {
          if (command.kind === "stop") {
            if (branched && stop) stop();
            else setScene("cancelled");
          }
          const id = command.requestId;
          if (id === "demo-approval") {
            const response = command.response as { optionId?: string };
            setScene(response.optionId === "once" ? "completed" : "cancelled");
          }
          if (id?.startsWith("demo-question-")) {
            const response = command.response as (typeof responses)[string];
            setResponses((previous) => ({ ...previous, [id]: response }));
          }
          return { ok: true };
        }}
        onRetrieveOutputs={async () => ({
          ok: false,
          error: "演示副本离线，暂时无法核对交付记录。",
        })}
        renderBody={(content, controls) => (
          <AssistantMessageBody
            name="江弈"
            controls={controls}
            actions={
              scene === "completed" && (
                <ChatMessageActions
                  onReply={() => reply("江弈", responseText)}
                />
              )
            }
            showTime={scene === "completed"}
            portrait={<DemoPortrait name="江弈" className="size-8" />}
            jobTitle="策略分析"
          >
            {content}
          </AssistantMessageBody>
        )}
      >
        {body && (
          <div data-conversation-selectable="" data-slot="turn-answer">
            {branched && scene === "completed" ? (
              <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
            ) : (
              <ActivityMarkdown text={body} />
            )}
            {scene === "completed" &&
              frame === phases.length - 1 &&
              afterPlayback}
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
          <div className="truncate border-l-2 border-current/50 px-2 text-xs">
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
    <div className="gallery-composer-actions">
      <ComposerAddAttachment />
      <span aria-hidden="true">按回车发送，Shift + 回车换行</span>
      <ChatSendButton
        selections={selections}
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
  afterPlayback,
}: { initialScene?: Scene; afterPlayback?: ReactNode } = {}) {
  const root = useRef<HTMLDivElement>(null);
  const scope = { room: "design-preview-" + useId() };
  const selections = useChatSelections(scope);
  const focus = () =>
    root.current
      ?.querySelector<HTMLElement>('[aria-label="消息输入框"]')
      ?.focus();
  const showCalls = initialScene === "running";
  const [scene, selectScene] = useState<Scene>(initialScene);
  const [run, setRun] = useState(0);
  const [stoppedAt, setStoppedAt] = useState<number>();
  const playback = usePlayback({
    length: phases.length,
    interval: phaseDuration,
    onStep(index) {
      if (!index) {
        setRun((current) => current + 1);
        setStoppedAt(undefined);
      }
      selectScene(index === phases.length - 1 ? "completed" : "running");
    },
  });
  const frame = playback.index < 0 ? stoppedAt : playback.index;
  const { status, pause } = playback;
  // The workspace keeps its chat tab mounted to preserve a draft and the
  // selected branch. Never advance the replay behind the project board.
  useEffect(() => {
    const thread = root.current;
    if (!thread || status !== "playing") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    observer.observe(thread);
    return () => observer.disconnect();
  }, [status, pause]);
  function setScene(next: Scene) {
    playback.reset();
    setStoppedAt(undefined);
    selectScene(next);
  }
  function stop() {
    playback.reset();
    setStoppedAt(frame ?? firstReceipt);
    selectScene("cancelled");
  }
  const [quote, setQuote] = useState<{ name: string; text: string } | null>(
    null,
  );
  const reply = (name: string, text: string) => {
    setQuote({ name, text });
    focus();
  };
  const [messages, setMessages] =
    useState<ThreadMessageLike[]>(openingMessages);
  const empty = !messages.length;
  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    convertMessage: (message) => ({
      ...message,
      content:
        showCalls && message.role === "assistant"
          ? lookupAnswer
          : message.content,
      metadata: {
        ...message.metadata,
        custom: {
          ...message.metadata?.custom,
          sourceEventId: message.id,
          name: message.role === "user" ? "我" : "江弈",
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
          type: file.type.startsWith("image/") ? "image" : "file",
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
    <SceneContext.Provider
      value={{
        scene,
        setScene,
        reply,
        showCalls,
        frame,
        run,
        stop,
        afterPlayback,
      }}
    >
      <header className="gallery-chat-bar">
        <div className="gallery-chat-title">
          <span className="gallery-members" aria-hidden="true">
            {["江弈", "景澄", "温砚"].map((name) => (
              <DemoPortrait key={name} name={name} />
            ))}
          </span>
          <strong>清溪展馆 · 策展组</strong>
          <span aria-live="polite">
            {stoppedAt != null
              ? "演示已停止"
              : frame != null
                ? `${playback.status === "paused" ? "暂停" : "演示"} · ${phases[frame]}`
                : "4 位成员 · 本地演示"}
          </span>
        </div>
        {showCalls && !empty && <PlaybackControls playback={playback} />}
        {playback.index >= 0 && (
          <span
            className="gallery-execution-progress"
            aria-hidden="true"
            style={{
              transform: `scaleX(${(playback.index + 1) / phases.length})`,
            }}
          />
        )}
        <Select
          value={scene}
          onOpenChange={(open) => {
            if (open) playback.pause();
          }}
          onValueChange={(value) => {
            setScene(value as Scene);
            if (empty) setMessages(openingMessages);
          }}
        >
          <SelectTrigger size="sm" aria-label="聊天展示状态">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end" position="popper">
            {Object.entries(labels).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={empty ? "恢复示例会话" : "空会话"}
              onClick={() => {
                if (showCalls) setScene(initialScene);
                setMessages(empty ? openingMessages : []);
                setQuote(null);
                selections.confirm();
              }}
            >
              {empty ? <RotateCcw /> : <SquarePen />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {empty ? "恢复示例会话" : "切换到空会话"}
          </TooltipContent>
        </Tooltip>
      </header>
      <div
        ref={root}
        className="chat-preview chat-surface gallery-thread"
        data-execution={showCalls ? playback.status : undefined}
        onClickCapture={(event) => {
          if (
            playback.status === "playing" &&
            event.target instanceof Element &&
            event.target.closest(
              '.flow-trigger, .flow-fold, .flow-record, [data-action="steer"]',
            )
          )
            playback.pause();
        }}
      >
        <AssistantRuntimeProvider runtime={runtime}>
          <ChatSelectionTools scope={scope} rootRef={root} focus={focus} />
          <Thread
            autoFocus={false}
            components={components}
            composer={{
              placeholder: "给清溪展馆 · 策展组发消息",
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
