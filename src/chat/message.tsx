"use client";
import type { ReactNode } from "react";
import { MessagePrimitive } from "@assistant-ui/react";
import { LoaderCircle } from "lucide-react";
import { Avatar, AvatarFallback } from "../ui/avatar.js";

export function ChatMessageRoot({
  role,
  children,
}: {
  role: "user" | "assistant";
  children: ReactNode;
}) {
  return (
    <MessagePrimitive.Root
      data-role={role}
      className={
        role === "user"
          ? "mx-auto flex w-full max-w-3xl flex-col items-end gap-2 px-4 py-3"
          : "mx-auto w-full max-w-3xl px-4 py-3 text-[15px] leading-7"
      }
    >
      {children}
    </MessagePrimitive.Root>
  );
}
export function UserMessageBubble({ children }: { children: ReactNode }) {
  return (
    <div className="max-w-[90%] rounded-lg border bg-muted/40 light:border-transparent light:bg-secondary px-4 py-2.5">
      {children}
    </div>
  );
}
export function AssistantMessageBody({
  name,
  status,
  children,
  onOpenMember,
}: {
  name?: string;
  status?: string;
  children: ReactNode;
  onOpenMember?: () => void;
}) {
  const avatar = (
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
        <button
          type="button"
          data-slot="message-member-avatar"
          className="shrink-0 self-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`查看${name || "助手"}的成员资料`}
          aria-haspopup="dialog"
          onClick={onOpenMember}
        >
          {avatar}
        </button>
      ) : (
        avatar
      )}
      {onOpenMember ? (
        <button
          type="button"
          data-slot="message-member-name"
          className="flex min-h-7 min-w-0 items-center rounded text-left text-xs font-medium hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-haspopup="dialog"
          onClick={onOpenMember}
        >
          {name || "助手"}
        </button>
      ) : (
        <div className="flex min-h-7 min-w-0 items-center text-xs font-medium">
          {name || "助手"}
        </div>
      )}
      <div data-slot="message-body" className="col-start-2 mt-2 min-w-0">
        {status && (
          <p role="status" className="text-xs text-muted-foreground">
            {status}
          </p>
        )}
        {children}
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
