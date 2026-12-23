"use client";

import { useRef, useState, type ReactNode } from "react";
import { useScrollLock } from "@assistant-ui/react";
import {
  AlertCircle,
  Brain,
  Check,
  ChevronRight,
  FileSearch,
  GitBranch,
  History,
  LoaderCircle,
  Monitor,
  Plug,
  Wrench,
} from "lucide-react";
import type { ToolStep } from "../beautiful-ui/tool-chips.js";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible.js";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet.js";
import type { ChatExecutionProps, ExecutionBlock } from "./types.js";

export type ProcessGroup =
  | ExecutionBlock
  | { id: string; steps: ToolStep[] }
  | { id: string; notices: NonNullable<ExecutionBlock["diagnostic"]>[] }
  | { id: string; accepted: number };

type Section = {
  kind: "auxiliary" | "ordinary" | "other";
  groups: ProcessGroup[];
  tools: ToolStep[];
};

function segment(g: ProcessGroup): Section["kind"] {
  if ("steps" in g) {
    if (g.steps[0]?.auxiliary) return "auxiliary";
    if (g.steps.every((t) => t.status === "complete")) return "ordinary";
  }
  return "other";
}

// Only timing-only events may bridge calls. Public notes, errors, receipts,
// retries, pending calls and edits to the answer keep their own position.
function sections(groups: ProcessGroup[]) {
  const parts: Section[] = [];
  for (const g of groups) {
    const kind = segment(g);
    const last = parts.at(-1);
    const timing =
      "thinking" in g &&
      g.thinking?.completedAt !== undefined &&
      !g.thinking.summary?.trim();
    if (last && last.kind !== "other" && (timing || kind === last.kind)) {
      last.groups.push(g);
      if ("steps" in g) last.tools.push(...g.steps);
    } else
      parts.push({
        kind,
        groups: [g],
        tools: "steps" in g ? [...g.steps] : [],
      });
  }
  return parts;
}

function Fold({
  title,
  meta,
  icon,
  children,
  initial = false,
  kind,
}: {
  title: string;
  meta: string;
  icon: ReactNode;
  children: ReactNode;
  initial?: boolean;
  kind: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lock = useScrollLock(ref, 200);
  return (
    <Collapsible
      data-flow={kind}
      defaultOpen={initial}
      ref={ref}
      onOpenChange={() => lock()}
    >
      <CollapsibleTrigger className="flow-trigger">
        {icon}
        <span>{title}</span>
        <ChevronRight className="flow-chevron" />
        <small>{meta}</small>
      </CollapsibleTrigger>
      <CollapsibleContent forceMount className="flow-steps">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

type FollowUp = (
  task: string,
  receiptId?: string,
  reviewOnly?: boolean,
) => ReactNode;

function ModelRow({
  step,
  follow,
}: {
  step: ToolStep;
  follow?: FollowUp | undefined;
}) {
  const call = step.auxiliary!;
  const receipt = call.receipt;
  const running = step.status === "running";
  const problem = step.status !== "complete" && !running;
  const warning = problem
    ? step.statusLabel
    : receipt?.missing.length
      ? "缺少资料 · " + receipt.missing.join("、")
      : receipt?.unsupportedNumbers.length
        ? "有数字未匹配原文"
        : receipt?.needsReview
          ? "待核对原文"
          : "";
  const model = receipt?.model || call.requestedModel || "未记录型号";
  const subject = [call.task, model].filter(Boolean).join(" · ");
  const row = (
    <>
      <span className="flow-symbol">
        <FileSearch />
      </span>
      <strong>{call.task}</strong>
      <span className="flow-model" title={model}>
        {model}
      </span>
      {running ? (
        <LoaderCircle
          className="motion-safe:animate-spin"
          aria-label="处理中"
        />
      ) : problem ? (
        <AlertCircle aria-label={step.statusLabel} />
      ) : (
        <Check aria-label="已完成" />
      )}
      {step.detail != null && <ChevronRight className="flow-chevron" />}
    </>
  );
  const ref = useRef<HTMLDivElement>(null);
  const lock = useScrollLock(ref, 200);
  return (
    <Collapsible ref={ref} onOpenChange={() => lock()} data-flow="branch">
      {step.detail != null ? (
        <CollapsibleTrigger className="flow-trigger">{row}</CollapsibleTrigger>
      ) : (
        <div className="flow-trigger">{row}</div>
      )}
      {receipt && (
        <p className="flow-result">
          {receipt.result.slice(0, 240)}
          {receipt.result.length > 240 ? "…" : ""}
        </p>
      )}
      {warning && (
        <div className="flow-warning">
          <AlertCircle />
          <span>{warning}</span>
          {follow?.(subject, step.reviewReceiptId)}
        </div>
      )}
      {step.detail != null && (
        <CollapsibleContent className="flow-detail">
          {step.detail}
          {!warning &&
            step.reviewReceiptId &&
            follow?.(subject, step.reviewReceiptId, true)}
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}

export function ExecutionFlow({
  groups,
  render,
  follow,
}: {
  groups: ProcessGroup[];
  render: (g: ProcessGroup) => ReactNode;
  follow?: FollowUp | undefined;
}) {
  return (
    <>
      {sections(groups).map(({ groups: items, kind, tools }) => {
        const key = items[0]!.id;
        if (kind === "auxiliary") {
          const issue = tools.find(
            (t) => t.status !== "complete" && t.status !== "running",
          );
          const active = tools.some((t) => t.status === "running");
          const needsCheck = tools.some(
            (t) =>
              t.auxiliary?.receipt?.needsReview ||
              t.auxiliary?.receipt?.missing.length ||
              t.auxiliary?.receipt?.unsupportedNumbers.length,
          );
          const status = issue
            ? issue.statusLabel
            : active
              ? "处理中"
              : needsCheck
                ? "待核对"
                : "";
          return (
            <Fold
              key={key}
              kind="models"
              title="辅助分析"
              icon={<GitBranch />}
              meta={[tools.length + " 次调用", status]
                .filter(Boolean)
                .join(" · ")}
              initial
            >
              {tools.map((step) => (
                <ModelRow key={step.id} step={step} follow={follow} />
              ))}
            </Fold>
          );
        }
        if (kind === "ordinary" && tools.length >= 3 && items.length > 1) {
          const mcp = tools.every((t) => t.kind === "mcp");
          return (
            <Fold
              key={key}
              kind="past"
              title={mcp ? "已调用 MCP" : "已调用工具"}
              icon={<Wrench />}
              meta={tools.length + " 次"}
            >
              {items.map(render)}
            </Fold>
          );
        }
        const failed = tools.filter((t) => t.status === "failed");
        if (failed.length && follow)
          return (
            <div key={key} className="space-y-2">
              {items.map(render)}
              <div className="flow-warning">
                <AlertCircle />
                <span>{failed.length} 项工具调用失败</span>
                {follow(
                  failed
                    .map((t) => t.label)
                    .join("、")
                    .slice(0, 72),
                )}
              </div>
            </div>
          );
        return items.map(render);
      })}
    </>
  );
}

type RecordProps = {
  configuration: ChatExecutionProps["configuration"];
  tools: ToolStep[];
  open: boolean;
  onOpenChange: (value: boolean) => void;
  label: string;
  children: ReactNode;
};
export function ExecutionRecord({
  configuration,
  tools,
  open,
  onOpenChange,
  label,
  children,
}: RecordProps) {
  const [chain, set] = useState(false);
  const model = [configuration?.model, configuration?.effort]
    .filter(Boolean)
    .join(" · ");
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger
        className="flow-record"
        aria-label="查看过程记录"
        title={model || "过程记录"}
      >
        {model && <span>{model}</span>}
        <History />
        <span>记录</span>
      </SheetTrigger>
      <SheetContent data-flow="record" className="w-full gap-0 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>过程记录</SheetTitle>
          <SheetDescription>{label}</SheetDescription>
        </SheetHeader>
        <div className="flow-tabs">
          {["按时间", "调用链"].map((text, i) => (
            <button
              type="button"
              key={text}
              aria-pressed={chain === !!i}
              onClick={() => set(!!i)}
            >
              {text}
            </button>
          ))}
        </div>
        <div className="flow-log" hidden={chain}>
          {children}
        </div>
        {chain && (
          <div className="flow-log">
            {configuration?.label && (
              <div className="flow-hop">
                <Monitor />
                <div>
                  <strong>执行环境</strong>
                  <p>{configuration.label}</p>
                </div>
              </div>
            )}
            {model && (
              <div className="flow-hop">
                <Brain />
                <div>
                  <strong>本轮主模型配置</strong>
                  <p>{model}</p>
                </div>
              </div>
            )}
            {tools.map((t) => {
              const a = t.auxiliary;
              const via = a
                ? [
                    t.service || t.label,
                    a.receipt?.provider,
                    a.receipt?.model || a.requestedModel,
                  ]
                : [t.service || t.label, t.chip];
              return (
                <div className="flow-hop" key={t.id}>
                  {a ? <GitBranch /> : (t.icon ?? <Plug />)}
                  <div>
                    <strong>{a?.task || t.label}</strong>
                    <small>{t.statusLabel}</small>
                    <p>{via.filter(Boolean).join(" → ")}</p>
                  </div>
                </div>
              );
            })}
            {!tools.length && <p>当前记录中没有工具调用。</p>}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
