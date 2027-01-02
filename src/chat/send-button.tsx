"use client";
import { useAui, useAuiState } from "@assistant-ui/react";
import { useRef, useState } from "react";
import {
  ArrowUp,
  Clock,
  CornerDownLeft,
  LoaderCircle,
  Settings2,
  Square,
} from "lucide-react";
import { Button } from "../ui/button.js";
import { SendDeliveryTip, hasComposerModifier } from "./send-delivery-tip.js";
type DeliveryMenu = {
  paused?: boolean;
  mode: "queue" | "steer";
  platform: string;
  alternate: boolean;
  enter: boolean;
  send(mode: "queue" | "steer"): void;
  changeDefault(mode: "queue" | "steer"): void;
};
export function ChatSendButton({
  deliveryMenu,
  actionKey,
  onModifiedClick,
  onSteer,
  busy,
  submitting,
  onConfigure,
  stopping,
  stop,
  label,
  attachments,
  selections = false,
  showLabel = false,
  queued = false,
}: {
  actionKey?: string;
  onModifiedClick?: ((event: React.MouseEvent) => boolean) | undefined;
  deliveryMenu?: DeliveryMenu | undefined;
  onSteer?: (() => void) | undefined;
  busy: boolean;
  submitting?: boolean;
  onConfigure?: (() => void) | undefined;
  stopping: boolean;
  stop?: () => Promise<void>;
  label: string;
  attachments: boolean;
  selections?: boolean;
  showLabel?: boolean;
  queued?: boolean;
}) {
  const pressed = useRef<string | null>(null);
  const aui = useAui();
  const [preview, setPreview] = useState(false);
  const empty = useAuiState((s) => s.composer.isEmpty);
  const canSend = useAuiState(
    (s) => s.composer.canSend && !s.thread.isDisabled,
  );
  const isStop = Boolean(stop && empty && !attachments && !selections);
  if (submitting) {
    return (
      <span
        role="status"
        className="inline-flex h-8 shrink-0 items-center gap-1.5 text-xs text-muted-foreground"
      >
        <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />
        正在发送…
      </span>
    );
  }
  if (onConfigure && !isStop) {
    return (
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="shrink-0 text-primary"
        onClick={onConfigure}
        disabled={busy}
      >
        <Settings2 aria-hidden />
        配置运行环境
      </Button>
    );
  }
  const menu =
    !isStop &&
    !busy &&
    (canSend || (deliveryMenu?.paused && (attachments || selections)))
      ? deliveryMenu
      : undefined;
  const alternate = menu?.mode === "steer" ? "queue" : "steer";
  const iconMode = menu && (preview ? alternate : menu.mode);
  const identity = JSON.stringify([
    actionKey,
    isStop,
    menu?.mode,
    menu?.paused,
    !!onSteer,
    queued,
  ]);
  const button = (
    <Button
      type="button"
      data-slot="chat-send"
      data-action={
        isStop ? "stop" : onSteer ? "steer" : queued ? "enqueue" : "send"
      }
      size={
        showLabel && (!empty || attachments || selections || isStop)
          ? "sm"
          : "icon-sm"
      }
      aria-label={isStop ? (stopping ? "正在停止" : "停止当前工作") : label}
      title={menu ? undefined : isStop ? "停止当前工作" : label}
      aria-haspopup={menu ? "menu" : undefined}
      disabled={
        isStop ? stopping : busy || (!canSend && !attachments && !selections)
      }
      className={
        showLabel
          ? "shrink-0"
          : "size-8 shrink-0 light:rounded-full light:disabled:bg-secondary light:disabled:text-faint light:disabled:opacity-100"
      }
      onPointerDown={() => {
        pressed.current = identity;
      }}
      onPointerCancel={() => {
        pressed.current = null;
      }}
      onClick={(event) => {
        const previous = pressed.current;
        pressed.current = null;
        if (event.detail > 0 && previous !== null && previous !== identity)
          return;
        if (!isStop && onModifiedClick?.(event)) return;
        if (menu) {
          menu.send(
            menu.alternate && hasComposerModifier(event, menu.platform)
              ? alternate
              : menu.mode,
          );
          return;
        }
        if (isStop) {
          void stop?.();
          return;
        }
        if (onSteer) {
          onSteer();
          return;
        }
        if (empty && selections) aui.composer.setText("请查看所引内容。");
        else if (empty && attachments) aui.composer.setText("请查看所附文件。");
        aui.composer.send();
      }}
    >
      {isStop ? (
        <Square className="size-3 fill-current" />
      ) : iconMode === "queue" ? (
        <Clock className="size-4" />
      ) : iconMode === "steer" ? (
        <CornerDownLeft className="size-4" />
      ) : (
        <ArrowUp className="size-4 light:size-5" />
      )}
      {showLabel && (isStop || !empty || attachments || selections) && (
        <span>{isStop ? (stopping ? "正在停止" : "停止") : label}</span>
      )}
    </Button>
  );
  return menu ? (
    <SendDeliveryTip
      enabled
      defaultMode={menu.mode}
      paused={!!menu.paused}
      modifierSendsAlternate={menu.alternate}
      defaultSendsWithEnter={menu.enter}
      platform={menu.platform}
      onSend={menu.send}
      onDefaultChange={menu.changeDefault}
      onAlternatePreviewChange={setPreview}
    >
      <span data-action="delivery" className="inline-flex shrink-0">
        {button}
      </span>
    </SendDeliveryTip>
  ) : (
    button
  );
}
