"use client";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleHelp,
} from "lucide-react";
import { Button } from "../ui/button.js";

// Each Thread owns one target. Keep the form and its command handlers in the
// original turn, even when a side chat and the main thread are both visible.
const Dock = createContext<{
  target: HTMLDivElement | null;
  mountTarget: (node: HTMLDivElement | null) => void;
  register: (id: string) => () => void;
  ids: string[];
  current?: string;
  select: (id: string) => void;
} | null>(null);

export function QuestionDockScope({ children }: { children: ReactNode }) {
  const [target, mountTarget] = useState<HTMLDivElement | null>(null);
  const [ids, setIds] = useState<string[]>([]);
  const [selected, select] = useState("");
  const register = useCallback((id: string) => {
    setIds((list) => [...list, id]);
    return () => setIds((list) => list.filter((key) => key !== id));
  }, []);
  const current = ids.includes(selected) ? selected : ids[0];
  return (
    <Dock.Provider
      value={{ target, mountTarget, register, ids, current, select }}
    >
      {children}
    </Dock.Provider>
  );
}

export function QuestionDockSlot() {
  const dock = useContext(Dock);
  return (
    <div
      ref={dock?.mountTarget}
      data-slot="question-dock"
      className="min-w-0 empty:hidden"
    />
  );
}

export function PendingQuestion({
  title,
  member,
  children,
}: {
  title: string;
  member?: string;
  children: ReactNode;
}) {
  const dock = useContext(Dock);
  const register = dock?.register;
  const id = useId();
  const [collapsed, collapse] = useState(false);
  useLayoutEffect(() => register?.(id), [register, id]);
  if (!dock)
    return (
      <div
        data-slot="chat-question"
        className="space-y-2 rounded-md border p-3"
      >
        <p className="text-xs font-medium text-primary">待你确认</p>
        {children}
      </div>
    );
  const { current, ids, select, target } = dock;
  const index = ids.indexOf(id);
  const active = current === id;
  const toggle = collapsed ? "展开问题" : "收起问题";
  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        type="button"
        className="h-6 w-fit justify-start px-0 text-[13px] text-muted-foreground hover:bg-transparent has-[>svg]:px-0"
        aria-controls={id}
        aria-expanded={active && !collapsed}
        onClick={() => {
          select(id);
          collapse(active && !collapsed);
        }}
      >
        <CircleHelp aria-hidden />
        等待你的回答
        {ids.length > 1 && <span>· 第 {index + 1} 组</span>}
        <ChevronRight
          aria-hidden
          className={active && !collapsed ? "size-3.5 rotate-90" : "size-3.5"}
        />
      </Button>
      {target &&
        createPortal(
          <section
            hidden={!active}
            aria-label="待回答问题"
            data-slot="chat-question"
            className="rounded-xl border bg-card shadow-sm"
          >
            <div className="flex min-w-0 items-center gap-2 px-3 py-2">
              <button
                type="button"
                aria-label={toggle}
                aria-expanded={!collapsed}
                aria-controls={id}
                onClick={() => collapse(!collapsed)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 rounded text-left text-xs font-medium text-primary focus-visible:ring-2 focus-visible:ring-ring"
              >
                <CircleHelp className="size-4 shrink-0" aria-hidden />
                <span className="shrink-0">待你确认</span>
                {member && (
                  <span className="max-w-32 truncate text-muted-foreground">
                    · {member}
                  </span>
                )}
                {collapsed && (
                  <span className="truncate text-sm text-foreground">
                    {title}
                  </span>
                )}
                {collapsed ? (
                  <ChevronUp aria-hidden className="ml-auto size-4 shrink-0" />
                ) : (
                  <ChevronDown
                    aria-hidden
                    className="ml-auto size-4 shrink-0"
                  />
                )}
              </button>
              {ids.length > 1 && (
                <div className="flex shrink-0 items-center gap-1 border-l pl-2 text-xs text-muted-foreground">
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    aria-label="上一组问题"
                    disabled={index <= 0}
                    onClick={() => select(ids[index - 1])}
                  >
                    <ChevronLeft />
                  </Button>
                  <span aria-live="polite">
                    {index + 1} / {ids.length} 组
                  </span>
                  <Button
                    type="button"
                    size="icon-xs"
                    variant="ghost"
                    aria-label="下一组问题"
                    disabled={index >= ids.length - 1}
                    onClick={() => select(ids[index + 1])}
                  >
                    <ChevronRight />
                  </Button>
                </div>
              )}
            </div>
            <div
              id={id}
              data-question-body=""
              hidden={collapsed}
              className="max-h-[min(46dvh,26rem)] space-y-2 overflow-y-auto overscroll-contain px-3 pb-3"
            >
              {children}
            </div>
          </section>,
          target,
        )}
    </>
  );
}
