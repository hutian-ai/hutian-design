"use client";
import { MemberHoverCard } from "./member-hover.js";
import type { ReactNode } from "react";
import {
  ActionBarPrimitive,
  MessagePrimitive,
  useAuiState,
} from "@assistant-ui/react";
import { Check, LoaderCircle, Reply, Copy, X } from "lucide-react";
import { Button } from "../ui/button.js";
import { Avatar, AvatarFallback } from "../ui/avatar.js";

export function ChatMessageRoot({
  role,
  children,
}: {
  role: "user" | "assistant";
  children: ReactNode;
}) {
  const label = useAuiState(
    (s) => s.message.metadata.custom.groupTime as string | undefined,
  );
  const bubble = useAuiState(
    (s) => s.message.metadata.custom.companionBubble === true,
  );
  const eventId = useAuiState(
    (s) => s.message.metadata.custom.sourceEventId as string | undefined,
  );
  const name = useAuiState(
    (s) => s.message.metadata.custom.name as string | undefined,
  );
  return (
    <MessagePrimitive.Root
      data-row-id={eventId}
      data-sender={name}
      data-role={role}
      data-companion-bubble={bubble || undefined}
      data-slot="chat-turn"
      className={
        role === "user"
          ? "mx-auto flex w-full max-w-3xl flex-col items-end gap-2 px-4 py-3"
          : "mx-auto w-full max-w-3xl px-4 py-3 text-[15px] leading-7"
      }
    >
      {label && (
        <div
          className="w-full text-center text-xs text-muted-foreground mb-4"
          data-slot="turn-group-time"
        >
          {label}
        </div>
      )}
      {children}
    </MessagePrimitive.Root>
  );
}
export function UserMessageBubble({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="chat-bubble"
      className="min-w-0 max-w-[88%] rounded-2xl bg-secondary px-4 py-2.5"
    >
      {children}
    </div>
  );
}
export function ChatFace({
  name,
  src,
  size = 40,
}: {
  name: string;
  src?: string | undefined;
  size?: number;
}) {
  return (
    <span
      data-slot="chat-face"
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.43 }}
    >
      {src ? <img src={src} alt="" loading="lazy" /> : Array.from(name)[0]}
    </span>
  );
}

const clock = new Intl.DateTimeFormat("zh-CN", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
function MessageTime() {
  const created = useAuiState((s) => s.message.createdAt);
  return created && Number.isFinite(created.getTime()) ? (
    <time
      dateTime={created.toISOString()}
      title={created.toLocaleString("zh-CN")}
    >
      {clock.format(created)}
    </time>
  ) : null;
}

export function ChatReplyButton({ onReply }: { onReply: () => void }) {
  return (
    <Button
      aria-label="引用回复"
      title="引用回复"
      variant="ghost"
      size="icon-sm"
      onClick={onReply}
    >
      <Reply />
    </Button>
  );
}

export function ChatMessageActions({
  onReply,
  children,
}: {
  onReply?: (() => void) | undefined;
  children?: ReactNode;
}) {
  const isUser = useAuiState((s) => s.message.role === "user");
  const copied = useAuiState((s) => s.message.isCopied);
  const copyLabel = copied ? "已复制" : isUser ? "复制消息" : "复制回复";
  return (
    <ActionBarPrimitive.Root
      data-slot="message-actions"
      className="flex items-center gap-0.5"
    >
      {onReply && <ChatReplyButton onReply={onReply} />}
      <ActionBarPrimitive.Copy asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={copyLabel}
          title={copyLabel}
        >
          {copied ? <Check /> : <Copy />}
        </Button>
      </ActionBarPrimitive.Copy>
      {children}
    </ActionBarPrimitive.Root>
  );
}

export function ChatReplyPreview({
  name,
  text,
  onCancel,
}: {
  name: string;
  text: string;
  onCancel: () => void;
}) {
  return (
    <div
      data-slot="chat-reply-preview"
      className="mx-2 mb-1 flex items-center gap-2 border-l-2 border-ring bg-secondary px-2 text-xs"
    >
      <Reply aria-hidden className="size-3.5 shrink-0 text-primary" />
      <span className="min-w-0 flex-1 truncate" role="status">
        回复 {name} · {text}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="取消引用"
        title="取消引用 (Esc)"
        onClick={onCancel}
      >
        <X />
      </Button>
    </div>
  );
}

function MessageFooter({
  showTime,
  actions,
}: {
  showTime?: boolean | undefined;
  actions?: ReactNode;
}) {
  if (!showTime && !actions) return null;
  return (
    <div
      data-slot="turn-actions"
      className="flex items-center gap-2 text-xs text-muted-foreground"
    >
      {showTime && <MessageTime />}
      {actions}
    </div>
  );
}

export function UserMessageContent({
  actions,
  children,
  onReply,
}: {
  actions?: ReactNode;
  children: ReactNode;
  onReply?: (() => void) | undefined;
}) {
  return (
    <>
      <UserMessageBubble>{children}</UserMessageBubble>
      <MessageFooter
        showTime
        actions={
          <ChatMessageActions onReply={onReply}>{actions}</ChatMessageActions>
        }
      />
    </>
  );
}

export function ChatMemberName({
  name,
  jobTitle,
  renderText,
}: {
  name: string;
  jobTitle?: string;
  renderText?: (text: string) => ReactNode;
}) {
  return (
    <span
      data-slot="chat-member-name"
      className="flex min-w-0 items-center gap-1.5"
    >
      <span className="max-w-full shrink-0 truncate">
        {renderText ? renderText(name) : name}
      </span>
      {jobTitle && jobTitle !== name && (
        <span
          data-slot="member-job-title"
          className="truncate"
          title={jobTitle}
        >
          {renderText ? renderText(jobTitle) : jobTitle}
        </span>
      )}
    </span>
  );
}

export function AssistantMessageBody({
  controls,
  portrait,
  timeInByline = false,
  showTime,
  actions,
  name,
  jobTitle,
  status,
  children,
  memberPreview,
  onOpenMember,
}: {
  controls?: ReactNode;
  portrait?: ReactNode;
  timeInByline?: boolean;
  showTime?: boolean;
  actions?: ReactNode;
  name?: string;
  jobTitle?: string;
  status?: string;
  children: ReactNode;
  memberPreview?: ReactNode;
  onOpenMember?: (trigger: HTMLButtonElement) => void;
}) {
  const avatar = portrait ?? (
    <Avatar className="size-7 rounded-md border">
      <AvatarFallback className="rounded-md bg-avatar text-xs text-avatar-foreground">
        {name?.slice(0, 1) || "助"}
      </AvatarFallback>
    </Avatar>
  );
  return (
    <div
      data-slot="turn-member-content"
      className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-3"
    >
      {onOpenMember ? (
        <MemberHoverCard preview={memberPreview}>
          <button
            type="button"
            data-slot="message-member-avatar"
            className="shrink-0 self-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={`查看${name || "助手"}的成员资料`}
            onClick={(event) => onOpenMember(event.currentTarget)}
          >
            {avatar}
          </button>
        </MemberHoverCard>
      ) : (
        avatar
      )}
      <div
        data-slot="turn-byline"
        data-plain={!controls || undefined}
        className="flex min-w-0 items-center gap-3"
      >
        {onOpenMember ? (
          <button
            type="button"
            data-slot="message-member-name"
            className="flex min-h-7 min-w-0 items-center rounded text-left text-xs font-medium hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(event) => onOpenMember(event.currentTarget)}
          >
            <ChatMemberName name={name || "助手"} jobTitle={jobTitle} />
          </button>
        ) : (
          <div className="flex min-h-7 min-w-0 items-center text-xs font-medium">
            <ChatMemberName name={name || "助手"} jobTitle={jobTitle} />
          </div>
        )}
        {timeInByline && showTime && <MessageTime />}
        {controls}
      </div>
      <div data-slot="message-body" className="col-start-2 mt-2 min-w-0">
        {status && (
          <p role="status" className="text-xs text-muted-foreground">
            {status}
          </p>
        )}
        {children}
        <MessageFooter showTime={!timeInByline && showTime} actions={actions} />
      </div>
    </div>
  );
}
export function ChatPending({
  label,
  waitingFor,
}: {
  label: string;
  waitingFor?: string;
}) {
  return (
    <div
      data-slot="turn-pending"
      role="status"
      className="flex items-center gap-2 text-sm leading-5 text-muted-foreground"
    >
      {label === "工作中" && (
        <LoaderCircle
          aria-hidden="true"
          className="size-4 shrink-0 motion-safe:animate-spin"
        />
      )}
      <span>
        {waitingFor && `${waitingFor} · `}
        {label}
      </span>
    </div>
  );
}
