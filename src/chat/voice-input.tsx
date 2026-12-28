import { Check, LoaderCircle, Mic, RotateCcw, X } from "lucide-react";
import { Button } from "../ui/button.js";

export type VoicePhase =
  "idle" | "permission" | "recording" | "recognizing" | "retry";

export function ChatVoiceInput({
  phase,
  title,
  disabled,
  seconds,
  levels,
  preview,
  error,
  onStart,
  onCancel,
  onFinish,
}: {
  phase: VoicePhase;
  title?: string;
  disabled: boolean;
  seconds: number;
  levels: readonly number[];
  preview: string;
  error: string;
  onStart(): void;
  onCancel(): void;
  onFinish(): void;
}) {
  const shortcut =
    typeof navigator !== "undefined" && /Mac/.test(navigator.platform)
      ? "⌥⇧V"
      : "Alt+Shift+V";
  if (phase === "idle")
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={disabled}
        className="text-muted-foreground"
        title={title ?? `语音输入 · 本地识别 (${shortcut})`}
        aria-label="开始语音输入"
        onClick={onStart}
      >
        <Mic className="size-[18px]" />
      </Button>
    );
  const recording = phase === "recording";
  const retry = phase === "retry";
  const time = [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <div data-slot="voice-input" className="flex w-full min-w-0 flex-col gap-1">
      {preview && (
        <div
          aria-label="语音预览"
          className="line-clamp-2 break-words px-1 text-sm text-muted-foreground"
        >
          {preview}
        </div>
      )}
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title="取消语音输入 (Esc)"
          aria-label="取消语音输入"
          onClick={onCancel}
        >
          <X />
        </Button>
        {recording ? (
          <>
            <span className="size-2 shrink-0 rounded-full bg-destructive" />
            <span className="text-xs tabular-nums" aria-label="录音时长">
              {time}
            </span>
            <div
              className="flex h-7 min-w-0 flex-1 items-center justify-end gap-[3px] overflow-hidden text-foreground"
              aria-hidden="true"
            >
              {levels.map((level, i) => (
                <span
                  key={i}
                  className="w-0.5 shrink-0 rounded-full bg-current motion-safe:transition-[height]"
                  style={{ height: 3 + level * 23, opacity: 0.4 + level * 0.6 }}
                />
              ))}
            </div>
            <span className="hidden shrink-0 text-xs text-muted-foreground @min-[26rem]:inline">
              正在听写
            </span>
          </>
        ) : (
          <div
            role="status"
            className="flex min-w-0 flex-1 items-center gap-2 text-xs text-muted-foreground"
          >
            {!retry && (
              <LoaderCircle className="size-4 shrink-0 motion-safe:animate-spin" />
            )}
            {retry
              ? error
              : phase === "permission"
                ? "等待麦克风权限…"
                : "正在本地识别…"}
          </div>
        )}
        {(recording || retry) && (
          <Button
            type="button"
            size="icon-sm"
            className="rounded-full"
            title={retry ? "重试识别" : "完成并填入草稿 (Enter)"}
            aria-label={retry ? "重试识别" : "完成语音输入"}
            onClick={onFinish}
          >
            {retry ? <RotateCcw /> : <Check className="size-[18px]" />}
          </Button>
        )}
      </div>
    </div>
  );
}
