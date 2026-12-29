"use client";
import { useAui, useAuiState } from "@assistant-ui/react";
import {
  ArrowUp,
  ArrowLeftRight,
  ChevronDown,
  LoaderCircle,
  Settings2,
  Square,
} from "lucide-react";
import { Button } from "../ui/button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu.js";

type DeliveryMenu = {
  title: string;
  hint: string;
  options: { label: string; shortcut?: string; send: () => void }[];
  changeLabel: string;
  changeDefault: () => void;
  focusInput: () => void;
};

function SendMenu({
  menu,
  disabled,
}: {
  menu: DeliveryMenu;
  disabled: boolean;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          aria-label={menu.title}
          title={menu.title}
          data-action="send-options"
          className="gap-1 px-2"
        >
          {menu.options[0]?.label}
          <ChevronDown aria-hidden className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="end"
        className="min-w-48"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          menu.focusInput();
        }}
      >
        {menu.options.map(({ label, shortcut, send }) => (
          <DropdownMenuItem key={label} disabled={disabled} onSelect={send}>
            {label}
            {shortcut && (
              <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>
            )}
          </DropdownMenuItem>
        ))}
        <p className="px-2 py-1 text-xs text-muted-foreground">{menu.hint}</p>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={menu.changeDefault}>
          <ArrowLeftRight aria-hidden />
          {menu.changeLabel}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ChatSendButton({
  deliveryMenu,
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
  const aui = useAui();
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
  return (
    <>
      {!isStop && deliveryMenu && (
        <SendMenu menu={deliveryMenu} disabled={busy || !canSend} />
      )}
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
        title={isStop ? "停止当前工作" : label}
        disabled={
          isStop ? stopping : busy || (!canSend && !attachments && !selections)
        }
        className={
          showLabel
            ? "shrink-0"
            : "size-8 shrink-0 light:rounded-full light:disabled:bg-secondary light:disabled:text-faint light:disabled:opacity-100"
        }
        onClick={() => {
          if (isStop) {
            void stop?.();
            return;
          }
          if (onSteer) {
            onSteer();
            return;
          }
          if (empty && selections) aui.composer.setText("请查看所引内容。");
          else if (empty && attachments)
            aui.composer.setText("请查看所附文件。");
          aui.composer.send();
        }}
      >
        {isStop ? (
          <Square className="size-3 fill-current" />
        ) : (
          <ArrowUp className="size-4 light:size-5" />
        )}
        {showLabel && (isStop || !empty || attachments || selections) && (
          <span>{isStop ? (stopping ? "正在停止" : "停止") : label}</span>
        )}
      </Button>
    </>
  );
}
