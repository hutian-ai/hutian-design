import { useEffect, useRef, useState, type RefObject } from "react";
import { toast } from "sonner";
import {
  X,
  MessageSquareText,
  Ellipsis,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { Popover, PopoverAnchor, PopoverContent } from "../ui/popover.js";
import { Button } from "../ui/button.js";
import { ConversationSelectionTooltip } from "./selection/ConversationSelectionTooltip.js";
import {
  ANNOTATION_UNDO_MS,
  deleteConversationAnnotationWithUndo,
  useConversationAnnotationScope,
} from "./selection/annotationActions.js";
import {
  AnnotationNumber,
  annotationVariant,
} from "./selection/AnnotationNumber.js";
import { useSelectionStrings } from "./selection/strings.js";
import {
  appendConversationSelectionReference,
  dispatchConversationSelectionEdit,
  getConversationSelectionDedupeKey,
  getConversationSelectionReferenceScope,
  recordSentConversationSelections,
  setConversationSelectionReferenceScope,
  setHoveredConversationAnnotation,
  type ConversationSelectionReference,
} from "./selection/conversationSelectionReference.js";

export type ChatSelection = ConversationSelectionReference;
export type ChatScope = { room: string; thread?: string };
export function appendSelection(
  { room, thread }: ChatScope,
  item: ChatSelection,
) {
  const scope = thread ?? "";
  const result = appendConversationSelectionReference(
    getConversationSelectionReferenceScope(scope, room),
    { ...item, sourceSessionId: scope },
  );
  if (result.ok)
    setConversationSelectionReferenceScope(scope, room, result.references);
  else
    toast.error(
      result.reason === "single"
        ? "单条引用最多 8,000 字符"
        : "引用原文合计最多 16,000 字符",
    );
  return result;
}
export function useChatSelections({ room, thread }: ChatScope) {
  const scope = thread ?? "";
  const { references } = useConversationAnnotationScope(scope, room);
  return {
    references,
    confirm() {
      if (!references.length) return;
      // The composer stays editable while the server accepts a message.
      recordSentConversationSelections(scope, room, references);
      const remaining = getConversationSelectionReferenceScope(
        scope,
        room,
      ).filter((r) => !references.includes(r));
      setConversationSelectionReferenceScope(scope, room, remaining);
    },
  };
}
export function ChatSelectionTools({
  rootRef,
  scope,
  focus,
  onAskInSideChat,
}: {
  rootRef: RefObject<HTMLDivElement | null>;
  scope: ChatScope;
  focus: () => void;
  onAskInSideChat?: (item: ChatSelection) => void;
}) {
  return (
    <ConversationSelectionTooltip
      rootRef={rootRef}
      enabled
      commentEnabled
      annotationWorkspaceKey={scope.room}
      sourceSessionId={scope.thread ?? ""}
      onAddToCurrentTask={(item) => {
        const result = appendSelection(scope, item);
        if (result.ok) requestAnimationFrame(focus);
        return result;
      }}
      onAskInSideChat={onAskInSideChat}
    />
  );
}
function clearSelections(room: string, sessionId: string) {
  const removed = getConversationSelectionReferenceScope(sessionId, room);
  setConversationSelectionReferenceScope(sessionId, room, []);
  toast("已移除全部引用", {
    duration: ANNOTATION_UNDO_MS,
    action: {
      label: "撤销",
      onClick() {
        // Preserve new edits and re-check the aggregate limit before restoring anything.
        const current = getConversationSelectionReferenceScope(sessionId, room);
        const keys = new Set(current.map(getConversationSelectionDedupeKey));
        let restored: readonly ChatSelection[] = removed.filter(
          (item) => !keys.has(getConversationSelectionDedupeKey(item)),
        );
        for (const item of current) {
          const result = appendConversationSelectionReference(restored, item);
          if (!result.ok) {
            toast.error("引用原文合计超过 16,000 字符，无法恢复");
            return;
          }
          restored = result.references;
        }
        setConversationSelectionReferenceScope(sessionId, room, restored);
      },
    },
  });
}

export function SelectionList({
  scope: { room, thread },
  items,
}: {
  scope: ChatScope;
  items: readonly ChatSelection[];
}) {
  const { intl } = useSelectionStrings();
  const [mode, setMode] = useState<"hover" | "details" | "menu" | null>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const sessionId = thread ?? "";
  const single = items.length === 1 ? items[0] : undefined;
  const label = single
    ? single.text.trim().replace(/\s+/g, " ")
    : items.length + " 条引用";
  function cancel() {
    clearTimeout(timer.current);
  }
  function close() {
    cancel();
    setHoveredConversationAnnotation(null);
    setMode(null);
  }
  useEffect(() => {
    if (!items.length) close();
    return () => {
      cancel();
      setHoveredConversationAnnotation(null);
    };
  }, [items.length, room, sessionId]);
  if (!items.length) return null;
  function leave() {
    cancel();
    if (mode === "hover") timer.current = setTimeout(close, 180);
  }
  function edit(item: ChatSelection) {
    const rect = anchor.current!.getBoundingClientRect();
    close();
    dispatchConversationSelectionEdit({
      sessionId,
      workspaceKey: room,
      id: item.id,
      fallback: {
        center: rect.left + rect.width / 2,
        top: rect.top,
        bottom: rect.bottom,
      },
    });
  }
  function remove(item: ChatSelection) {
    setHoveredConversationAnnotation(null);
    if (single) close();
    deleteConversationAnnotationWithUndo({
      sessionId,
      workspaceKey: room,
      id: item.id,
      formatMessage: (id) => intl.formatMessage({ id }),
    });
  }
  function removeAll() {
    close();
    if (single) remove(single);
    else clearSelections(room, sessionId);
  }
  return (
    <div
      className="mx-1 mt-1 mb-1.5 min-w-0"
      aria-label="随下一条消息发送的引用"
    >
      <Popover
        open={!!mode}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <PopoverAnchor asChild>
          <div
            ref={anchor}
            className="flex w-fit max-w-full items-center gap-1.5"
            onPointerLeave={leave}
            onPointerEnter={cancel}
          >
            <button
              type="button"
              data-slot="chat-selection-chip"
              aria-haspopup="dialog"
              aria-expanded={!!mode && mode !== "menu"}
              className="flex h-8 min-w-0 max-w-[252px] items-center gap-1.5 rounded-[10px] border border-foreground/15 bg-foreground/[0.015] pr-[11px] pl-[9px] text-sm font-medium text-foreground hover:bg-foreground/5 aria-expanded:bg-foreground/5"
              onPointerEnter={(e) => {
                cancel();
                if (!mode && e.pointerType === "mouse")
                  timer.current = setTimeout(() => setMode("hover"), 215);
              }}
              onClick={() => {
                cancel();
                if (mode === "details") close();
                else setMode("details");
              }}
            >
              <MessageSquareText
                className="size-[15px] shrink-0 text-muted-foreground"
                strokeWidth={1.65}
              />
              <span className="truncate">{label}</span>
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground"
              aria-label="更多引用操作"
              aria-haspopup="dialog"
              aria-expanded={mode === "menu"}
              onPointerEnter={cancel}
              onClick={() => {
                cancel();
                if (mode === "menu") close();
                else setMode("menu");
              }}
            >
              <Ellipsis className="size-[18px]" />
            </Button>
          </div>
        </PopoverAnchor>
        <PopoverContent
          side="top"
          sideOffset={8}
          align={mode === "menu" ? "end" : "start"}
          collisionPadding={12}
          aria-label={mode === "menu" ? "引用操作" : "引用详情"}
          onOpenAutoFocus={(e) => {
            if (mode === "hover") e.preventDefault();
          }}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (anchor.current?.contains(e.target as Node)) e.preventDefault();
          }}
          onEscapeKeyDown={(e) => {
            e.stopPropagation();
            if (mode !== "hover")
              anchor.current?.querySelector("button")?.focus();
          }}
          onPointerEnter={cancel}
          onPointerLeave={leave}
          className={
            "max-h-[min(47dvh,var(--radix-popover-content-available-height))] max-w-[calc(100vw-24px)] overflow-y-auto overscroll-contain rounded-xl p-1.5 text-sm shadow-lg " +
            (mode === "menu" ? "w-40" : "w-[315px]")
          }
        >
          {mode === "menu" ? (
            <div className="grid [&>button]:justify-start">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setMode("details");
                  requestAnimationFrame(() =>
                    anchor.current?.querySelector("button")?.focus(),
                  );
                }}
              >
                <Eye />
                {single ? "查看原文" : "管理引用"}
              </Button>
              {single && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => edit(single)}
                >
                  <Pencil />
                  {single.comment ? "编辑注释" : "添加注释"}
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={removeAll}
              >
                <Trash2 />
                {single ? "移除引用" : "移除全部引用"}
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2 px-2 pt-1 text-xs text-muted-foreground">
                <span className="min-w-0 flex-1 truncate">
                  {single
                    ? [single.senderName || "引用原文", single.sourceLabel]
                        .filter(Boolean)
                        .join(" · ")
                    : label + " · 随下一条消息发送"}
                </span>
                <Button
                  type="button"
                  size="icon-xs"
                  variant="ghost"
                  aria-label="关闭详情"
                  onClick={close}
                >
                  <X />
                </Button>
              </div>
              <div className="divide-y">
                {items.map((item, i) => (
                  <div
                    key={item.id}
                    className="px-2 py-2"
                    data-conversation-annotation-row={item.id}
                    onMouseEnter={() =>
                      setHoveredConversationAnnotation(item.id)
                    }
                    onMouseLeave={() => setHoveredConversationAnnotation(null)}
                  >
                    <div className="flex items-start gap-2">
                      {!single && (
                        <AnnotationNumber
                          className="mt-1"
                          value={i + 1}
                          variant={annotationVariant(item.comment)}
                        />
                      )}
                      <div className="min-w-0 flex-1 leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
                        <div
                          className={
                            item.comment ? "text-muted-foreground" : undefined
                          }
                        >
                          {item.text}
                        </div>
                        {item.comment && (
                          <div className="mt-1 font-medium">{item.comment}</div>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 flex justify-between text-[13px]">
                      <button
                        type="button"
                        className="py-1 text-primary hover:underline"
                        onClick={() => edit(item)}
                      >
                        {item.comment ? "编辑注释" : "添加注释"}
                      </button>
                      <button
                        type="button"
                        aria-label={"移除引用 " + (i + 1)}
                        className="py-1 text-muted-foreground hover:underline"
                        onClick={() => remove(item)}
                      >
                        移除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {!single && (
                <button
                  type="button"
                  className="w-full border-t px-2 py-2 text-left text-xs text-muted-foreground hover:bg-accent"
                  onClick={removeAll}
                >
                  移除全部引用
                </button>
              )}
            </>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}
