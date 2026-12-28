import type { ReactNode } from "react";
import { LoaderCircle, Square } from "lucide-react";
import { Waveform } from "./execution-flow.js";
import { Button } from "../ui/button.js";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "../ui/popover.js";

export function WaitRunDetails({
  reason,
  children,
}: {
  reason: string;
  children: ReactNode;
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="link"
          size="sm"
          className="h-6 shrink-0 px-0 text-xs"
        >
          运行详情
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label="运行详情"
        collisionPadding={12}
        className="max-w-[calc(100vw-24px)] space-y-2 p-3 text-[13px] leading-5 [overflow-wrap:anywhere]"
      >
        <PopoverTitle>{reason}</PopoverTitle>
        <div className="space-y-1 text-muted-foreground">{children}</div>
      </PopoverContent>
    </Popover>
  );
}

export function ExecutionStatus({
  label,
  detail,
  indicator,
  elapsed,
  flow = false,
  model,
  stopped = false,
  afterContent = false,
  children,
}: {
  label: string;
  detail?: string;
  indicator?: ReactNode;
  elapsed?: string;
  flow?: boolean;
  model?: string | null;
  stopped?: boolean;
  afterContent?: boolean;
  children?: ReactNode;
}) {
  const Icon = stopped ? Square : LoaderCircle;
  return (
    <div
      data-flow={flow ? "working" : undefined}
      data-slot={stopped ? "turn-stop-receipt" : "turn-working"}
      className={`flex min-h-6 flex-wrap items-center gap-2 text-[13px] leading-5 text-muted-foreground ${afterContent ? "mt-2" : ""}`}
    >
      {indicator ??
        (flow ? (
          <span className="flow-symbol">
            <Waveform />
          </span>
        ) : (
          <Icon
            aria-hidden="true"
            className={`mt-0.5 size-4 shrink-0 self-start ${stopped ? "" : "motion-safe:animate-spin"}`}
          />
        ))}
      <div
        className={`flex min-w-0 flex-wrap gap-x-2 tabular-nums ${stopped ? "" : "flex-1"}`}
      >
        <span role="status" className="min-w-0 [overflow-wrap:anywhere]">
          {label}
          {detail && ` · ${detail}`}
        </span>
        {flow && model && (
          <span className="flow-model" title={model}>
            {model}
          </span>
        )}
        {elapsed && <span>{elapsed}</span>}
      </div>
      {children}
    </div>
  );
}
