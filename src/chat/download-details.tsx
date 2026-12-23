"use client";

import type { ReactNode, Ref } from "react";
import { Download, Square } from "lucide-react";
import { formatFileSize } from "../assistant-ui/file.js";
import { Button } from "../ui/button.js";
import { Progress } from "../ui/progress.js";

const percentFormat = new Intl.NumberFormat("zh-CN", {
  style: "percent",
  maximumFractionDigits: 1,
});

export function DownloadCard({
  ref,
  waitLabel,
  progress,
  onRetry,
}: {
  ref?: Ref<HTMLElement>;
  waitLabel: string;
  progress?: {
    name: string;
    status: string;
    received?: number;
    total?: number;
    updated?: ReactNode;
    note?: string;
  };
  onRetry?: () => void;
}) {
  const fraction =
    progress?.received !== undefined && progress.total
      ? Math.min(1, progress.received / progress.total)
      : undefined;
  const percent =
    fraction === undefined
      ? undefined
      : percentFormat.format(Math.floor(fraction * 1000) / 1000);
  return (
    <section
      ref={ref}
      aria-label="下载进度"
      data-slot="download-card"
      className="w-full max-w-md space-y-2 rounded-xl border bg-card px-4 py-3 text-[13px] leading-5 text-card-foreground tabular-nums"
    >
      <div className="flex items-start gap-2">
        <Download
          className="mt-0.5 size-4 shrink-0 text-muted-foreground"
          aria-hidden
        />
        <span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">
          {progress?.name ?? "下载进度"}
        </span>
        <span
          role="status"
          className="flex max-w-[55%] items-start gap-1 text-xs leading-5 text-primary"
        >
          <Square className="mt-1 size-3 shrink-0" aria-hidden />
          {waitLabel}
        </span>
      </div>
      {progress && (
        <div data-slot="live-download" className="space-y-2">
          {fraction !== undefined && (
            <Progress
              className="h-1.5"
              aria-label="已下载"
              value={fraction * 100}
              aria-valuenow={fraction * 100}
              aria-valuetext={percent}
            />
          )}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span role="status">{onRetry ? "最后记录" : progress.status}</span>
            {progress.received !== undefined && (
              <span data-slot="download-bytes">
                {percent && (
                  <span className="mr-2 font-medium text-foreground">
                    {percent}
                  </span>
                )}
                {formatFileSize(progress.received)}
                {progress.total !== undefined &&
                  ` / ${formatFileSize(progress.total)}`}
              </span>
            )}
            {progress.updated && (
              <span className="ml-auto">{progress.updated}</span>
            )}
          </div>
          {progress.note && (
            <p className="text-xs leading-5 text-muted-foreground">
              {progress.note}
            </p>
          )}
        </div>
      )}
      {onRetry ? (
        <div
          role="status"
          className="flex flex-wrap items-center gap-2 text-muted-foreground"
        >
          暂时无法读取下载状态
          <Button type="button" variant="link" size="xs" onClick={onRetry}>
            重试
          </Button>
        </div>
      ) : (
        !progress && (
          <p role="status" className="text-muted-foreground">
            正在读取下载状态…
          </p>
        )
      )}
    </section>
  );
}
