import { useState, type ReactNode } from "react";
import {
  AssistantRuntimeProvider,
  useExternalStoreRuntime,
  type ThreadMessageLike,
} from "@assistant-ui/react";
import {
  Terminal,
  Search,
  BookOpen,
  Pencil,
  Plug,
  RotateCcw,
  Square,
} from "lucide-react";
import { ActivityMarkdown } from "../../../../src/assistant-ui/markdown-text";
import ThinkingState from "../../../../src/beautiful-ui/thinking-state";
import ToolChips, {
  type ToolStep,
} from "../../../../src/beautiful-ui/tool-chips";
import ContextCards from "../../../../src/beautiful-ui/context-cards";
import {
  AssistantMessageBody,
  UserMessageBubble,
} from "../../../../src/chat/message";
import { Button } from "../../../../src/ui/button";
import { OptionSelect } from "../../../../src/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../src/ui/popover";
import { ChatShowcase, hallNotes } from "../chat-showcase";
import { DemoPortrait } from "./date-demo";

export function RuntimeScope({ children }: { children: ReactNode }) {
  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages: [],
    convertMessage: (m) => m,
    isRunning: false,
    onNew: async () => {},
  });
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {children}
    </AssistantRuntimeProvider>
  );
}
const outcomes = [
  { value: "complete", label: "已完成" },
  { value: "running", label: "进行中" },
  { value: "neutral", label: "未找到匹配内容" },
  { value: "failed", label: "失败" },
  { value: "unconfirmed", label: "结果待确认" },
] as const;
function ToolsDemo() {
  const [state, setState] =
    useState<(typeof outcomes)[number]["value"]>("running");
  const steps: ToolStep[] = [
    {
      id: "search",
      kind: "search",
      icon: <Search className="size-4" />,
      label: "搜索文件",
      chip: "开放安排 · 策展组",
      mono: false,
      status: "complete",
      statusLabel: "已完成",
      detail: <p>找到东展厅、西展厅两份开放安排。</p>,
    },
    {
      id: "file",
      kind: "read",
      icon: <BookOpen className="size-4" />,
      label: "读取文件",
      chip: "开放安排.md",
      mono: false,
      status: "complete",
      statusLabel: "已完成",
      detail: <p>{hallNotes.map((note) => note.quote).join(" ")}</p>,
    },
    {
      id: "edit",
      kind: "edit",
      icon: <Pencil className="size-4" />,
      label: "修改文件",
      chip: "预约指南.md",
      mono: false,
      status: "complete",
      statusLabel: "已完成",
      detail: <p>在两个展厅的标题旁补充开放日期和预约上限。</p>,
    },
    {
      id: "mcp",
      kind: "mcp",
      icon: <Plug className="size-4" />,
      label: "MCP",
      chip: "场馆知识库",
      mono: false,
      status: "complete",
      statusLabel: "已完成",
      detail: <p>{hallNotes[0].detail}</p>,
    },
    {
      id: "read",
      kind: "execute",
      icon: <Terminal className="size-4" />,
      label: "终端",
      chip: "pnpm check:guide",
      mono: false,
      hideChipWhenOpen: true,
      status: "complete",
      statusLabel: "已完成",
      detail: (
        <pre className="font-mono text-xs">
          {"$ pnpm check:guide\n已核对 2 个展厅，共计 235 个预约名额。"}
        </pre>
      ),
    },
    {
      id: "build",
      kind: "execute",
      icon: <Terminal className="size-4" />,
      label: "终端",
      chip: state === "neutral" ? "rg 待定 预约指南.md" : "pnpm build:guide",
      mono: false,
      hideChipWhenOpen: true,
      status: state === "neutral" ? "complete" : state,
      statusLabel: {
        complete: "已完成",
        running: "处理中",
        neutral: "未找到匹配内容",
        failed: "未完成",
        unconfirmed: "结果未记录",
      }[state],
      detail: (
        <pre className="font-mono text-xs">
          {
            {
              neutral: "$ rg 待定 预约指南.md\n没有标记为「待定」的内容。",
              failed: "无法加载展馆导览图，请检查文件路径。",
              unconfirmed: "未收到执行设备的结果回执。",
              running: "正在排版预约指南…",
              complete: "已生成 清溪展馆预约指南.pdf",
            }[state]
          }
        </pre>
      ),
    },
  ];
  return (
    <>
      <div className="gallery-tools-heading">
        <strong>整理预约指南</strong>
        <OptionSelect
          size="sm"
          aria-label="最后一步的演示状态"
          options={outcomes}
          value={state}
          onValueChange={(value) => setState(value as typeof state)}
        />
      </div>
      <ToolChips steps={steps} />
    </>
  );
}
function ThinkingDemo() {
  const [active, setActive] = useState(false);
  return (
    <>
      <ThinkingState
        label={active ? "思考中" : "思考 · 持续了 3 秒"}
        active={active}
        summary={
          "**预约信息核对**\n\n东展厅和西展厅分两天开放。东展厅按入场时段分配名额，西展厅按全天预约。"
        }
      />
      {!active && (
        <p className="mt-2">
          建议分开写两个展厅的日期，把开放时间和剩余名额放在同一行。
        </p>
      )}
      <Button
        className="mt-3"
        size="sm"
        variant="ghost"
        onClick={() => setActive(!active)}
      >
        {active ? <Square aria-hidden /> : <RotateCcw aria-hidden />}
        {active ? "结束演示" : "重播思考状态"}
      </Button>
    </>
  );
}
function CitationsDemo() {
  return (
    <div className="space-y-3">
      <p>
        两个展厅共开放 <strong>235 个名额</strong>。东展厅 5 月 2 日开放，限 140
        人。西展厅 5 月 3 日开放，限 95 人。
      </p>
      <ContextCards
        summary="2 份资料 · 2 个片段"
        chunks={hallNotes.map(({ title, quote, detail }, index) => ({
          id: "hall-" + index,
          title,
          reference: String(index + 1),
          body: quote,
          source: (
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="link"
                  size="xs"
                  aria-label={"查看原文 · " + title}
                >
                  查看原文
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="space-y-2 text-sm leading-relaxed"
              >
                <strong>{title}</strong>
                <p>{quote}</p>
                <p>{detail}</p>
              </PopoverContent>
            </Popover>
          ),
        }))}
      />
    </div>
  );
}
const markdown = [
  "# 清溪展馆 · 预约指南",
  "两馆共开放 **235 个名额**，请按预约日期到场。",
  "| 展厅 | 开放日期 | 开放时间 | 名额 |\n|---|---|---|---:|\n| 东展厅 | 5 月 2 日 | 09:00–15:00 | 140 |\n| 西展厅 | 5 月 3 日 | 10:00–16:00 | 95 |",
  "## 入场提醒",
  "- 东展厅分三场，首场 40 人，后两场各 50 人。\n- 西展厅接受全天预约，入场时请出示预约码。",
  "> 临时调整参观日期，请先取消原预约。",
  "[核对两馆的开放安排](#/chat/citations)",
  "## 预约页配置",
  '```json\n{ "east": [40, 50, 50], "west": [95] }\n```',
].join("\n\n");
const prompts: Record<string, string> = {
  messages: "东厅入口窄，140 个名额怎么分？",
  thinking: "预约页怎么排才不容易看错日期？",
  tools: "江弈，帮我核对名额，出一版预约指南。",
  citations: "这两天一共能接待多少人？把原文也附上吧。",
  markdown: "把入场提醒和预约页配置发我看看。",
};
export default function ChatDemo({
  id,
  afterPlayback,
}: {
  id: string;
  afterPlayback?: ReactNode;
}) {
  if (
    [
      "thread",
      "composer",
      "attachments",
      "execution",
      "approval",
      "questions",
      "states",
    ].includes(id)
  )
    return (
      <ChatShowcase
        key={id}
        afterPlayback={afterPlayback}
        initialScene={
          id === "approval"
            ? "approval"
            : id === "questions"
              ? "questionGroups"
              : id === "states"
                ? "waiting"
                : id === "execution"
                  ? "running"
                  : "completed"
        }
      />
    );
  return (
    <RuntimeScope>
      <div className="gallery-chat-snippet chat-surface">
        <div data-role="user" className="flex justify-end">
          <UserMessageBubble>{prompts[id]}</UserMessageBubble>
        </div>
        <AssistantMessageBody
          name="江弈"
          jobTitle="策略分析"
          portrait={<DemoPortrait name="江弈" className="size-7" />}
        >
          {id === "thinking" ? (
            <ThinkingDemo />
          ) : id === "tools" ? (
            <ToolsDemo />
          ) : id === "citations" ? (
            <CitationsDemo />
          ) : id === "markdown" ? (
            <div data-slot="turn-answer">
              <ActivityMarkdown text={markdown} />
            </div>
          ) : id === "messages" ? (
            <ActivityMarkdown
              text={
                "建议分成 **三个时段**，首场少放一点，给入口核验留些时间。\n\n- 09:00–11:00　40 人\n- 11:00–13:00　50 人\n- 13:00–15:00　50 人"
              }
            />
          ) : null}
        </AssistantMessageBody>
      </div>
    </RuntimeScope>
  );
}
