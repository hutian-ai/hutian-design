"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Brain,
  Check,
  CircleAlert,
  FileCheck,
  GitBranch,
  Globe,
  Monitor,
  Pause,
  Play,
  Plug,
  Workflow,
} from "lucide-react";
import type { ToolStep } from "../beautiful-ui/tool-chips.js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog.js";
import type { ChatExecutionProps, ExecutionBlock } from "./types.js";
import { auxiliaryStatus } from "../beautiful-ui/auxiliary-status.js";

type RecordProps = {
  configuration: ChatExecutionProps["configuration"];
  tools: ToolStep[];
  blocks: ExecutionBlock[];
  open: boolean;
  onOpenChange: (value: boolean) => void;
  label: string;
  answered: boolean;
  hasCitation: boolean;
  children: ReactNode;
};

function facts(t: ToolStep) {
  const call = t.auxiliary;
  const receipt = call?.receipt;
  const status = auxiliaryStatus(t);
  const title = receipt?.title || call?.title || call?.task || t.label;
  const via = call
    ? [
        t.service || t.label,
        receipt?.transportLabel,
        receipt?.provider,
        receipt?.model ||
          (call.requestedModel ? "请求 " + call.requestedModel : undefined),
      ]
    : [t.service, t.label].filter((v, i, a) => v && a.indexOf(v) === i);
  const web = t.kind === "web" || t.kind === "fetch";
  return {
    title,
    status,
    notice: status.tone && status.tone !== "success" ? status.label : undefined,
    path: via.filter(Boolean).join(" → "),
    who:
      receipt?.modelLabel ||
      receipt?.model ||
      call?.requestedLabel ||
      call?.requestedModel ||
      t.service ||
      t.label,
    color: call ? "violet" : web ? "blue" : "muted",
    icon: t.primaryReview ? (
      <Brain />
    ) : call ? (
      <GitBranch />
    ) : web ? (
      <Globe />
    ) : (
      t.icon || <Plug />
    ),
  };
}

function Edges({
  count,
  current,
  right,
}: {
  count: number;
  current: number;
  right?: boolean;
}) {
  return (
    <svg
      className="flow-edges"
      data-mirror={right}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
    >
      {Array.from({ length: count }, (_, i) => {
        const y = ((i + 0.5) * 100) / count;
        return (
          <path
            key={i}
            d={"M0,50 C52,50 45," + y + " 100," + y}
            data-current={i === current}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

// This is a map of assignments in observation order. Inspecting an older
// node shows its recorded outcome, never a fabricated intermediate state.
function Assignments({
  configuration,
  tools,
  blocks,
  label,
  answered,
}: RecordProps) {
  const [position, setPosition] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const selected = tools.findIndex((t) => t.id === position);
  const index = selected < 0 ? tools.length - 1 : selected;
  const step = tools[index]!;
  const start = Math.floor(index / 4) * 4;
  const page = tools.slice(start, start + 4);
  const item = facts(step);
  const at = blocks.find((b) => b.tool?.id === step.id)?.at;
  const time =
    at && Number.isFinite(Date.parse(at))
      ? new Date(at).toLocaleTimeString()
      : undefined;
  const nextId = tools[index + 1]?.id;
  const model = configuration?.modelLabel || configuration?.model;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (nextId) setPosition(nextId);
      else setPlaying(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [playing, nextId]);
  const seek = (id: string) => {
    setPlaying(false);
    setPosition(id);
  };
  return (
    <>
      <div className="flow-map">
        <div className="flow-role">
          <Brain />
          <strong>主模型</strong>
          {model && (
            <span title={configuration?.model || undefined}>{model}</span>
          )}
        </div>
        <Edges count={page.length} current={index - start} />
        <div className="flow-nodes">
          {page.map((t) => {
            const meta = facts(t);
            return (
              <button
                type="button"
                key={t.id}
                data-color={meta.color}
                aria-pressed={step.id === t.id}
                onClick={() => seek(t.id)}
              >
                {meta.icon}
                <span>
                  <strong>{meta.title}</strong>
                  <small>
                    {meta.who === meta.title ? (
                      <span data-outcome={meta.status.tone}>
                        {meta.status.label}
                      </span>
                    ) : (
                      <>
                        {(meta.notice || meta.status.badge) && (
                          <span data-outcome={meta.status.tone}>
                            {meta.notice || meta.status.badge} ·{" "}
                          </span>
                        )}
                        {meta.who}
                      </>
                    )}
                  </small>
                </span>
                {meta.notice ? (
                  <CircleAlert data-outcome={meta.status.tone} aria-hidden />
                ) : (
                  t.status === "complete" && <Check aria-label="已完成" />
                )}
                {t.status === "running" && (
                  <span className="flow-pulse" role="img" aria-label="处理中" />
                )}
              </button>
            );
          })}
        </div>
        <Edges count={page.length} current={index - start} right />
        <div className="flow-role">
          {answered ? <FileCheck /> : <Workflow />}
          <strong>{answered ? "已回复" : "本轮状态"}</strong>
          <span>{label}</span>
        </div>
      </div>
      <div className="flow-inspector" data-color={item.color}>
        <header>
          <strong>{item.title}</strong>
          <span data-outcome={item.status.tone}>{item.status.label}</span>
          {time && <time dateTime={at}>{time}</time>}
        </header>
        <p>{item.path}</p>
        {item.status.note && (
          <p data-outcome={item.notice ? item.status.tone : undefined}>
            {item.status.note}
          </p>
        )}
        {step.auxiliary?.receipt?.result ? (
          <p className="line-clamp-3">{step.auxiliary.receipt.result}</p>
        ) : (
          <p className="line-clamp-3">{step.chip}</p>
        )}
        {step.detail != null && (
          <details key={step.id}>
            <summary>查看调用记录</summary>
            {step.detail}
          </details>
        )}
      </div>
      {tools.length > 1 && (
        <div className="flow-scrub">
          <button
            type="button"
            aria-label={playing ? "暂停浏览" : "逐项浏览调用"}
            onClick={() => {
              if (!playing && !nextId) setPosition(tools[0]!.id);
              setPlaying(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <input
            type="range"
            min={1}
            max={tools.length}
            value={index + 1}
            aria-label="按调用顺序浏览"
            onChange={(e) => seek(tools[e.currentTarget.valueAsNumber - 1]!.id)}
          />
          <span>
            第 {index + 1} / {tools.length} 次
          </span>
          {position && (
            <button
              type="button"
              onClick={() => {
                setPosition(undefined);
                setPlaying(false);
              }}
            >
              最新
            </button>
          )}
        </div>
      )}
    </>
  );
}

function RecordBody(props: RecordProps) {
  const { configuration, tools, children, answered } = props;
  const assignments = tools.filter((t) => !t.primaryReview);
  const [tab, setTab] = useState(
    tools.some((t) => t.auxiliary)
      ? "分工"
      : configuration?.assistance
        ? "调用链"
        : "按时间",
  );
  const model = [
    configuration?.modelLabel || configuration?.model,
    configuration?.effort,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <div className="flow-tabs">
        {(assignments.length
          ? ["分工", "调用链", "按时间"]
          : ["调用链", "按时间"]
        ).map((text) => (
          <button
            type="button"
            key={text}
            aria-pressed={tab === text}
            onClick={() => setTab(text)}
          >
            {text}
          </button>
        ))}
      </div>
      <div className="flow-log" hidden={tab !== "按时间"}>
        {children}
      </div>
      {tab === "分工" && assignments.length > 0 && (
        <div className="flow-log">
          <Assignments {...props} tools={assignments} />
        </div>
      )}
      {tab === "调用链" && (
        <div className="flow-log">
          {configuration?.label && (
            <div className="flow-hop">
              <Monitor />
              <div>
                <strong>执行环境</strong>
                <span>{configuration.label}</span>
              </div>
            </div>
          )}
          {model && (
            <div className="flow-hop" data-color="jade">
              <Brain />
              <div>
                <strong>主模型</strong>
                <span>{model}</span>
                {configuration?.modelLabel &&
                  configuration.modelLabel !== configuration.model && (
                    <p>{configuration.model}</p>
                  )}
              </div>
            </div>
          )}
          {configuration?.assistance && (
            <div className="flow-hop" data-color="violet">
              <GitBranch />
              <div>
                <strong>模型网关</strong>
                <span>{configuration.assistance.label}</span>
                <p>
                  {configuration.assistance.detail}
                  {answered &&
                    tools.some(
                      (t) =>
                        t.reviewReceiptId &&
                        t.auxiliary?.receipt &&
                        t.status === "complete",
                    ) &&
                    (props.hasCitation
                      ? " · 回答引用了原句"
                      : " · 尚未确认引用")}
                </p>
              </div>
            </div>
          )}
          {tools.map((t) => {
            const meta = facts(t);
            return (
              <div className="flow-hop" data-color={meta.color} key={t.id}>
                {meta.icon}
                <div>
                  <strong>{meta.title}</strong>
                  <span>{meta.path}</span>
                  <p>
                    <span data-outcome={meta.status.tone}>
                      {meta.status.label}
                    </span>{" "}
                    · {t.auxiliary?.receipt?.result || t.chip}
                  </p>
                </div>
              </div>
            );
          })}
          {answered && (
            <div className="flow-hop" data-color="jade">
              <FileCheck />
              <div>
                <strong>已回复</strong>
                <span>{model}</span>
              </div>
            </div>
          )}
          {!tools.length && <p>当前记录中没有工具调用。</p>}
        </div>
      )}
    </>
  );
}

export function ExecutionRecord(props: RecordProps) {
  const { configuration, open, onOpenChange, label } = props;
  const model = [configuration?.model, configuration?.effort]
    .filter(Boolean)
    .join(" · ");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        className="flow-record"
        aria-label="查看执行详情"
        title={model || "执行详情"}
      >
        <Workflow />
        <span>执行详情</span>
      </DialogTrigger>
      <DialogContent
        data-flow="record"
        className="gap-3 rounded-xl p-4 sm:max-w-3xl sm:p-6"
      >
        <DialogHeader className="text-left">
          <DialogTitle>执行详情</DialogTitle>
          <DialogDescription>
            {[configuration?.label, label].filter(Boolean).join(" · ")}
          </DialogDescription>
        </DialogHeader>
        <RecordBody {...props} />
      </DialogContent>
    </Dialog>
  );
}
