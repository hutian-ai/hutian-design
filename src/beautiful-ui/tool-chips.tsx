"use client";

// Adapted from Beautiful UI ToolChips, MIT © 2026 Shane Levine.
// Retains compact icon/label/chip rows and inline details; see ./NOTICE.md.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useScrollLock } from "@assistant-ui/react";
import {
  ChevronDown,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  Search,
  Wrench,
} from "lucide-react";
import { Button } from "../ui/button.js";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible.js";
import { cn } from "../lib/utils.js";
import { auxiliaryStatus } from "./auxiliary-status.js";

export type ToolStep = {
  id: string;
  kind?:
    | "read"
    | "search"
    | "list"
    | "execute"
    | "edit"
    | "web"
    | "fetch"
    | "mcp"
    | "skill"
    | "other";
  icon: ReactNode;
  label: string;
  chip: string;
  mono: boolean;
  hideChipWhenOpen?: boolean;
  status:
    | "running"
    | "complete"
    | "probe"
    | "recovered"
    | "neutral"
    | "failed"
    | "unconfirmed";
  statusLabel: string;
  detail: ReactNode;
  /** Structured display facts supplied by the application, never parsed from a chip. */
  service?: string;
  /** The primary's review belongs to the timeline, not the delegated work. */
  primaryReview?: boolean;
  /** Opaque reference for a completed call that can be reviewed individually. */
  reviewReceiptId?: string;
  auxiliary?: {
    task: string;
    title?: string;
    requestedModel?: string;
    requestedLabel?: string;
    receipt?: {
      model: string;
      title?: string;
      modelLabel?: string;
      provider?: string;
      transportLabel?: string;
      source?: {
        id?: string;
        version?: number;
        kind?: "message" | "web" | "pdf";
        url?: string;
        truncated?: boolean;
      };
      evidence?: { quote: string; line: number }[];
      result: string;
      missing: string[];
      /** Display outcome of this call. Keep the gateway's raw checks intact. */
      outcome?:
        | { kind: "complete" }
        | { kind: "undisclosed"; fields: string[] }
        | { kind: "review"; fields: string[] }
        | { kind: "needsInput"; fields: string[] };
      needsReview: boolean;
      unsupportedNumbers: string[];
    };
  };
};

const kindLabels: Record<NonNullable<ToolStep["kind"]>, string> = {
  read: "文件",
  search: "搜索",
  list: "目录",
  execute: "命令",
  edit: "修改",
  web: "网页搜索",
  fetch: "网页",
  mcp: "MCP",
  skill: "技能",
  other: "工具",
};
const isLookup = (step: ToolStep) =>
  ["read", "search", "list", "web", "fetch"].includes(step.kind ?? "other");
export function toolGroupLabel(steps: ToolStep[]): string {
  const counts = new Map<string, number>();
  for (const step of steps) {
    const label = kindLabels[step.kind ?? "other"];
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return `${steps.every(isLookup) ? "查阅" : "工具"} · ${[...counts].map(([label, count]) => `${count} ${label}`).join(" · ")}`;
}

function ToolChipRow({
  row,
  onExpand,
}: {
  row: ToolStep;
  onExpand?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const lockScroll = useScrollLock(rowRef, 200);
  const status = auxiliaryStatus(row);
  const summaryClassName =
    "group/row flex h-auto min-h-7 max-w-full min-w-0 items-center justify-start gap-2 px-0 py-1 text-left text-muted-foreground has-[>svg]:px-0 hover:bg-transparent dark:hover:bg-transparent hover:text-foreground";
  const summary = (
    <>
      <span
        aria-hidden="true"
        className="flex size-4 shrink-0 items-center justify-center"
      >
        {row.icon}
      </span>
      <span className="shrink-0 text-[13px] font-medium leading-5">
        {row.label}
      </span>
      {!(open && row.hideChipWhenOpen) && (
        <span
          title={row.chip}
          className={cn(
            "min-w-0 truncate text-[13px] font-normal leading-5",
            row.mono && "font-mono",
          )}
        >
          {row.chip}
        </span>
      )}
      {row.detail != null && (
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 transition-[opacity,transform] duration-150 group-hover/row:opacity-100 group-focus-visible/row:opacity-100 motion-reduce:transition-none",
            open ? "opacity-100" : "-rotate-90 opacity-0",
          )}
        />
      )}
      {(row.status !== "complete" || row.auxiliary) && (
        <span
          data-outcome={status.tone}
          className={cn(
            "inline-flex min-w-0 shrink-0 max-w-[48%] items-center gap-1 text-xs font-normal text-muted-foreground",
            open &&
              "max-w-none shrink whitespace-normal [overflow-wrap:anywhere]",
            row.status === "failed" && "text-destructive",
          )}
        >
          {row.status === "running" ? (
            <LoaderCircle
              aria-hidden="true"
              className="size-3 shrink-0 motion-safe:animate-spin"
            />
          ) : row.status === "recovered" ? (
            <CircleCheck aria-hidden="true" className="size-3 shrink-0" />
          ) : row.status === "failed" || row.status === "unconfirmed" ? (
            <CircleAlert aria-hidden="true" className="size-3 shrink-0" />
          ) : null}
          <span
            className={cn(
              !open && "truncate",
              row.status === "running" && "sr-only",
            )}
            title={status.label}
          >
            {status.label}
          </span>
        </span>
      )}
    </>
  );
  return (
    <Collapsible
      ref={rowRef}
      open={open}
      onOpenChange={(next) => {
        lockScroll();
        setOpen(next);
        if (next) onExpand?.();
      }}
      data-slot="beautiful-tool-row"
      data-status={row.status}
    >
      {row.detail != null ? (
        <CollapsibleTrigger asChild>
          <Button variant="ghost" size="sm" className={summaryClassName}>
            {summary}
          </Button>
        </CollapsibleTrigger>
      ) : (
        <div className={summaryClassName}>{summary}</div>
      )}
      {row.detail != null && (
        <CollapsibleContent className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up motion-reduce:animate-none">
          <div className="mt-0.5 mb-1 ml-2 flex min-w-0 flex-col gap-2 border-l py-1 pl-3.5 text-xs text-muted-foreground [overflow-wrap:anywhere]">
            {row.detail}
          </div>
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}

export default function ToolChips({
  steps,
  groupLabel,
  inProgress = false,
}: {
  steps: ToolStep[];
  groupLabel?: string;
  /** Keep the current segment open between successive tool events. */
  inProgress?: boolean;
}) {
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const groupRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lockScroll = useScrollLock(groupRef, 200);
  const active = steps.some((step) => step.status === "running");
  const failed = steps.filter((step) => step.status === "failed").length;
  const recovered = steps.filter((step) => step.status === "recovered");
  const unconfirmed = steps.some((step) => step.status === "unconfirmed");
  const neutral = steps.some((step) => step.status === "neutral");
  const label =
    groupLabel ?? (steps.length > 1 ? toolGroupLabel(steps) : undefined);
  const open =
    !label || (userOpen ?? (inProgress || active || failed > 0 || unconfirmed));
  const GroupIcon = steps.every(isLookup) ? Search : Wrench;
  useLayoutEffect(() => {
    const node = contentRef.current;
    if (node && open && (active || inProgress) && following.current)
      node.scrollTop = node.scrollHeight;
  }, [steps, open, active, inProgress]);
  return (
    <Collapsible
      ref={groupRef}
      open={open}
      onOpenChange={(value) => {
        lockScroll();
        following.current = true;
        setUserOpen(value);
      }}
      data-slot="beautiful-tool-chips"
      className="flex w-full min-w-0 flex-col gap-1"
    >
      {label && (
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto min-h-7 max-w-full self-start justify-start gap-2 px-0 py-1 text-left text-[13px] leading-5 text-muted-foreground has-[>svg]:px-0 hover:bg-transparent dark:hover:bg-transparent hover:text-foreground"
          >
            <GroupIcon aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 truncate" title={label}>
              {label}
            </span>
            <ChevronDown
              className={cn(
                "size-3 transition-transform",
                !open && "-rotate-90",
              )}
            />
            {failed ? (
              <span className="shrink-0 text-xs text-destructive">
                {failed} 项失败
              </span>
            ) : unconfirmed ? (
              <span className="shrink-0">结果待核对</span>
            ) : active ? (
              <LoaderCircle
                aria-hidden="true"
                className="size-3 motion-safe:animate-spin"
              />
            ) : recovered.length ? (
              <span className="shrink-0 text-xs">
                {recovered.length === 1
                  ? recovered[0]!.statusLabel
                  : `${recovered.length} 项已恢复`}
              </span>
            ) : neutral ? (
              <span className="shrink-0 text-xs">
                {steps
                  .filter((step) => step.status === "neutral")
                  .every((step) => step.statusLabel === "已取消")
                  ? "含已取消项"
                  : "有提示"}
              </span>
            ) : null}
          </Button>
        </CollapsibleTrigger>
      )}
      <CollapsibleContent
        ref={contentRef}
        forceMount
        hidden={!open}
        onScroll={(event) => {
          const node = event.currentTarget;
          following.current =
            node.scrollHeight - node.scrollTop - node.clientHeight < 24;
        }}
        className={cn(
          "space-y-1",
          label &&
            "ml-2 max-h-72 overflow-y-auto overscroll-contain border-l pl-3.5",
        )}
      >
        {steps.map((row) => (
          <ToolChipRow
            key={row.id}
            row={row}
            onExpand={() => setUserOpen(true)}
          />
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
