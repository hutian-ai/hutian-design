"use client";

import { useRef, type ReactNode } from "react";
import { useScrollLock } from "@assistant-ui/react";
import {
  AlertCircle,
  Check,
  ChevronRight,
  FileSearch,
  ChartColumn,
  CornerDownRight,
  Globe,
  Wrench,
} from "lucide-react";
import type { ToolStep } from "../beautiful-ui/tool-chips.js";
import { auxiliaryStatus } from "../beautiful-ui/auxiliary-status.js";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible.js";
import type { ChatExecutionProps, ExecutionBlock } from "./types.js";

export type ProcessGroup =
  | ExecutionBlock
  | { id: string; steps: ToolStep[] }
  | { id: string; notices: NonNullable<ExecutionBlock["diagnostic"]>[] }
  | { id: string; accepted: number };

type Section = {
  kind: "auxiliary" | "research" | "ordinary" | "other";
  groups: ProcessGroup[];
  tools: ToolStep[];
};

export function stepFamily(t: ToolStep) {
  if (t.auxiliary) return "auxiliary";
  if (t.kind === "web" || t.kind === "fetch") return "research";
  return "ordinary";
}

function timingOnly(g: ProcessGroup) {
  return (
    "thinking" in g &&
    g.thinking?.completedAt !== undefined &&
    !g.thinking.summary?.trim()
  );
}

function segment(g: ProcessGroup): Section["kind"] {
  if ("steps" in g) {
    const kind = stepFamily(g.steps[0]!);
    if (kind !== "ordinary") return kind;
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
    const timing = timingOnly(g);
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
  label?: string,
) => ReactNode;

export function Waveform() {
  return (
    <span className="flow-wave" role="img" aria-label="处理中">
      <i />
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

function BranchState({
  problem,
  running,
}: {
  problem?: string;
  running: boolean;
}) {
  if (problem) return <AlertCircle aria-label={problem} />;
  if (running) return <Waveform />;
  return <Check aria-label="已完成" />;
}

function Research({ tools, follow }: { tools: ToolStep[]; follow?: FollowUp }) {
  const ref = useRef<HTMLDivElement>(null);
  const lock = useScrollLock(ref, 200);
  const problem = tools.find(
    (t) => t.status !== "complete" && t.status !== "running",
  );
  const running = tools.some((t) => t.status === "running");
  const fetching = tools.some((t) => t.kind === "fetch");
  const label = [...new Set(tools.map((t) => t.label))].join(" + ");
  const title = fetching ? "查阅原文" : "检索资料";
  return (
    <Collapsible
      ref={ref}
      data-flow="research"
      data-active={running}
      onOpenChange={() => lock()}
    >
      <CollapsibleTrigger className="flow-trigger">
        <span className="flow-symbol">
          <Globe />
        </span>
        <strong>{title}</strong>
        <span className="flow-source-count">
          {tools.length === 1 ? tools[0]!.chip : tools.length + " 次调用"}
        </span>
        <span className="flow-model" title={label}>
          {label}
        </span>
        <BranchState running={running} problem={problem?.statusLabel} />
        <ChevronRight className="flow-chevron" />
      </CollapsibleTrigger>
      {problem && (
        <div className="flow-warning">
          <AlertCircle />
          <span>{problem.statusLabel}</span>
          {problem.status === "failed" && follow?.(problem.label)}
        </div>
      )}
      <CollapsibleContent className="flow-detail">
        {tools.map((t) => (
          <div key={t.id}>
            <p>
              {t.label} · {t.chip} · {t.statusLabel}
            </p>
            {t.detail}
          </div>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}

function Result({ text }: { text: string }) {
  // Only emphasize the received text. Do not infer direction, correctness or
  // progress from the numbers, or play a typewriter effect over an old result.
  const parts = text.slice(0, 240).split(/([+−-]?\d[\d,]*(?:\.\d+)?[%％]?)/u);
  return (
    <p className="flow-result">
      {parts.map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}
      {text.length > 240 ? "…" : ""}
    </p>
  );
}

type FollowProps = {
  step: ToolStep;
  follow?: FollowUp;
  reviews?: ChatExecutionProps["reviews"];
};

function reviewFacts(step: ToolStep) {
  const call = step.auxiliary!;
  const receipt = call.receipt;
  const status = auxiliaryStatus(step);
  const missing =
    receipt?.outcome && receipt.outcome.kind !== "complete"
      ? receipt.outcome.fields
      : [];
  const warning =
    status.tone && status.tone !== "success"
      ? [status.label, status.note].filter(Boolean).join(" · ")
      : "";
  // Only short labels are allowed in the editable follow-up. Never interpolate
  // arbitrary tool output, web snippets or a tool's instruction into a request.
  const gap =
    missing.length === 1 && /^[\p{L}\d]{1,8}$/u.test(missing[0]!)
      ? missing[0]
      : "";
  const title = receipt?.title || call.title || call.task;
  const model = receipt?.model || call.requestedModel;
  const display =
    receipt?.modelLabel || receipt?.model || call.requestedLabel || model;
  const subject = [title, gap, display].filter(Boolean).join(" · ");
  return {
    receipt,
    status,
    warning,
    title,
    model,
    display,
    subject,
    action: "补查" + gap,
  };
}

export function FollowRow({
  step,
  follow,
  reviews,
  compact,
}: FollowProps & { compact?: boolean }) {
  const { warning, title, status, subject, action } = reviewFacts(step);
  const linked = step.reviewReceiptId
    ? reviews?.filter((r) => r.receiptId === step.reviewReceiptId)
    : undefined;
  const assigned = linked?.some((r) => !r.retryable);
  // Only interrupt the folded reply for a question still awaiting the user.
  const showWarning =
    warning && (!compact || (!assigned && status.tone === "input"));
  if (!showWarning && !linked?.length) return null;
  return (
    <div data-flow={compact ? "follow" : undefined}>
      {showWarning && (
        <div className="flow-warning" data-outcome={status.tone}>
          <AlertCircle />
          <span>
            {compact ? title + " · " : ""}
            {warning}
          </span>
          {!assigned &&
            status.tone !== "input" &&
            follow?.(subject, step.reviewReceiptId, false, action)}
        </div>
      )}
      {linked
        ?.filter((r) => !compact || !assigned || !r.retryable)
        .map((review, i) => (
          <div key={i} className="flow-review">
            <CornerDownRight />
            {compact && !showWarning && <span>{title}</span>}
            {review.content}
          </div>
        ))}
    </div>
  );
}

function ModelRow({ step, follow, reviews }: FollowProps) {
  const call = step.auxiliary!;
  const { receipt, title, model, display, warning, status, subject } =
    reviewFacts(step);
  const running = step.status === "running";
  const Icon = receipt?.evidence?.length ? ChartColumn : FileSearch;
  const row = (
    <>
      <span className="flow-symbol">
        <Icon />
      </span>
      <strong title={call.task}>{title}</strong>
      <span className="flow-model" title={model}>
        {!receipt && display && !running ? "请求 " : ""}
        {display || (running ? "选择模型中" : "未记录型号")}
      </span>
      {warning ? (
        <AlertCircle aria-label={status.label} data-outcome={status.tone} />
      ) : (
        <BranchState running={running} />
      )}
      {step.detail != null && <ChevronRight className="flow-chevron" />}
    </>
  );
  const ref = useRef<HTMLDivElement>(null);
  const lock = useScrollLock(ref, 200);
  return (
    <Collapsible
      ref={ref}
      onOpenChange={() => lock()}
      data-flow="branch"
      data-active={running}
    >
      {step.detail != null ? (
        <CollapsibleTrigger className="flow-trigger">{row}</CollapsibleTrigger>
      ) : (
        <div className="flow-trigger">{row}</div>
      )}
      {receipt?.result && <Result text={receipt.result} />}
      {status.badge && (
        <div className="flow-review">
          <span data-outcome={status.tone}>{status.label}</span>
        </div>
      )}
      <FollowRow step={step} follow={follow} reviews={reviews} />
      {step.detail != null && (
        <CollapsibleContent className="flow-detail">
          {step.detail}
          {!warning &&
            step.reviewReceiptId &&
            !reviews?.some(
              (r) => r.receiptId === step.reviewReceiptId && !r.retryable,
            ) &&
            follow?.(subject, step.reviewReceiptId, true)}
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}

export function ExecutionSignature({
  tools,
  model,
  elapsed,
}: {
  tools: ToolStep[];
  model?: string | null;
  elapsed?: string;
}) {
  const assistants = [
    ...new Set(
      tools.flatMap((t) => {
        const receipt = t.auxiliary?.receipt;
        return t.status === "complete" && receipt
          ? [receipt.modelLabel || receipt.model]
          : [];
      }),
    ),
  ];
  const failures = tools.filter((t) => t.auxiliary && t.status === "failed");
  const issues = tools.filter(
    (t) =>
      t.auxiliary &&
      t.status !== "failed" &&
      (!t.auxiliary.receipt || t.status !== "complete"),
  );
  const models = assistants.join(" / ");
  return (
    <span data-flow="signature">
      <svg
        className="size-auto"
        width="36"
        height="18"
        viewBox="0 0 36 18"
        fill="none"
        aria-hidden
      >
        <path
          d="M3 9C10 9 11 3.5 18 3.5S26 9 33 9M3 9C10 9 11 14.5 18 14.5S26 9 33 9"
          stroke="currentColor"
          strokeOpacity=".65"
        />
        <circle cx="3" cy="9" r="2.9" fill="var(--flow-blue)" />
        <circle cx="18" cy="3.5" r="2.7" fill="var(--flow-violet)" />
        <circle cx="18" cy="14.5" r="2.7" fill="var(--flow-violet)" />
        <circle cx="33" cy="9" r="2.9" fill="var(--flow-jade)" />
      </svg>
      <strong>{model ? model + " 定稿" : "已回复"}</strong>
      {models && (
        <span className="flow-assistants" title={models}>
          {models} 辅助
        </span>
      )}
      {failures.length > 0 && (
        <span className="flow-issue" data-outcome="error">
          {failures.length} 项调用失败
        </span>
      )}
      {issues.length > 0 && (
        <span className="flow-issue">{issues.length} 项辅助未确认</span>
      )}
      {elapsed && <span>{elapsed}</span>}
    </span>
  );
}

export function ExecutionFlow({
  groups,
  render,
  follow,
  reviews,
}: {
  groups: ProcessGroup[];
  render: (g: ProcessGroup) => ReactNode;
  follow?: FollowUp;
  reviews?: ChatExecutionProps["reviews"];
}) {
  const branches = groups.some((g) => "steps" in g && g.steps[0]?.auxiliary);
  return (
    <>
      {sections(groups).map(({ groups: items, kind, tools }) => {
        const key = items[0]!.id;
        if (kind === "research")
          return <Research tools={tools} key={key} follow={follow} />;
        if (kind === "auxiliary") {
          return (
            <div data-flow="models" key={key}>
              {tools.map((step) => (
                <ModelRow
                  key={step.id}
                  step={step}
                  follow={follow}
                  reviews={reviews}
                />
              ))}
            </div>
          );
        }
        // Timing-only details remain available in the chronological record.
        if (branches && kind === "other" && items.every(timingOnly))
          return null;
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
