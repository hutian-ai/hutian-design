"use client";

/**
 * Adapted from Cindy v0.1.206 (ac1bb38c)
 * apps/desktop/src/renderer/components/chat/MessageNavRail.tsx
 * Copyright 2026 XD Inc. (Apache-2.0).
 * Use assistant-ui's viewport and pagination, host-provided question/reply
 * pairs and keyboard focus instead of Cindy's session and message index.
 */
import { useAui, useAuiState } from "@assistant-ui/react";
import { ChevronsUp } from "lucide-react";
import { useEffect, useRef, useState, type RefObject } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip.js";
import {
  NAV_RAIL_ACTIVE_FUDGE_PX,
  NAV_RAIL_MAX_TICKS,
  NAV_RAIL_MIN_AVAIL_HEIGHT_PX,
  NAV_RAIL_MIN_ENTRIES,
  NAV_RAIL_RANGE_BOTTOM_EDGE_PX,
  hasNavRailRoom,
  pickActiveNavId,
  pickVisibleNavRange,
  planNavRailScrollLayout,
  planNavRailTickProgress,
} from "./message-nav-rail-model.js";

export type ThreadQuestion = {
  /** Matches the data-row-id on the corresponding ChatMessageRoot. */
  id: string;
  question: string;
  answer?: string;
  time?: string;
};

export type MessageNavigation = {
  entries: readonly ThreadQuestion[];
  onJump: (id: string) => void;
};

type Position = {
  active: string | null;
  first: number;
  last: number;
  height: number;
};

export function MessageNavRail({
  entries,
  onJump,
  viewport,
  historyGap,
}: MessageNavigation & {
  viewport: RefObject<HTMLDivElement | null>;
  historyGap: boolean;
}) {
  const aui = useAui();
  const earlier = useAuiState((s) => s.thread.hasEarlier);
  const loading = useAuiState((s) => s.thread.isLoadingEarlier);
  const list = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<Position | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);

  useEffect(() => {
    const root = viewport.current;
    const group = root?.querySelector<HTMLElement>(
      '[data-slot="aui_message-group"]',
    );
    const footer = root?.querySelector<HTMLElement>(
      ".aui-thread-viewport-footer",
    );
    if (!root || !group || !footer || entries.length < NAV_RAIL_MIN_ENTRIES) {
      setPosition(null);
      return;
    }
    const ids = entries.map((entry) => entry.id);
    let rows = new Map<string, HTMLElement>();
    let frame = 0;
    function measure() {
      frame = 0;
      const rect = root!.getBoundingClientRect();
      const height = rect.height - footer!.offsetHeight;
      if (
        !hasNavRailRoom(root!.clientWidth, group!.offsetWidth) ||
        height < NAV_RAIL_MIN_AVAIL_HEIGHT_PX + 48
      ) {
        setPosition(null);
        return;
      }
      const top = rect.top + NAV_RAIL_ACTIVE_FUDGE_PX;
      const bottom = rect.top + height - NAV_RAIL_RANGE_BOTTOM_EDGE_PX;
      const topAt = (index: number) =>
        rows.get(ids[index])?.getBoundingClientRect().top ?? null;
      const active = pickActiveNavId(ids, top, topAt);
      const range = pickVisibleNavRange(ids, top, bottom, topAt);
      const first = range?.startIndex ?? -1;
      const last = range?.endIndex ?? -1;
      setPosition((prev) =>
        prev?.active === active &&
        prev.height === height &&
        prev.first === first &&
        prev.last === last
          ? prev
          : { active, first, last, height },
      );
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(() => {
      rows = new Map(
        Array.from(
          group.querySelectorAll<HTMLElement>(
            '[data-role="user"][data-row-id]',
          ),
          (el) => [el.dataset.rowId!, el],
        ),
      );
      schedule();
    });
    observer.observe(root);
    observer.observe(group);
    observer.observe(footer);
    root.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener("scroll", schedule);
    };
  }, [entries, viewport]);

  const layout = planNavRailScrollLayout(
    entries.length,
    (position?.height ?? 0) - 48,
  );
  const maxHeight = Math.min(
    layout.maxHeightPx,
    NAV_RAIL_MAX_TICKS * layout.pitchPx,
  );
  const activeIndex = entries.findIndex(
    (entry) => entry.id === position?.active,
  );
  const interaction = entries.findIndex(
    (entry) => entry.id === (hovered ?? focused),
  );
  useEffect(() => {
    const el = list.current;
    if (!el || interaction >= 0 || activeIndex < 0) return;
    const top = activeIndex * layout.pitchPx;
    if (
      top < el.scrollTop ||
      top + layout.pitchPx > el.scrollTop + el.clientHeight
    )
      el.scrollTop = top - el.clientHeight / 2;
  }, [activeIndex, interaction, maxHeight, layout.pitchPx]);

  if (!position || entries.length < NAV_RAIL_MIN_ENTRIES) return null;
  const earlierLabel = loading
    ? "正在加载消息…"
    : historyGap
      ? "加载中间消息"
      : "加载更早的消息";
  return (
    <nav
      aria-label="提问导航"
      className="pointer-events-none absolute top-0 left-2 z-10 flex w-7 flex-col justify-center"
      style={{ height: position.height }}
      onWheel={(event) => {
        if (layout.totalHeightPx <= maxHeight)
          viewport.current?.scrollBy({ top: event.deltaY });
      }}
    >
      <TooltipProvider
        delayDuration={150}
        skipDelayDuration={700}
        disableHoverableContent
      >
        {earlier && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={earlierLabel}
                disabled={loading}
                onClick={() => void aui.thread.loadEarlier()}
                className="pointer-events-auto mb-1 flex h-6 items-center rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ChevronsUp className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">{earlierLabel}</TooltipContent>
          </Tooltip>
        )}
        <div
          ref={list}
          className="pointer-events-auto overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none]"
          style={{ maxHeight }}
          onMouseLeave={() => setHovered(null)}
        >
          {entries.map((entry, index) => {
            const active = position.active === entry.id;
            const visible = index >= position.first && index <= position.last;
            const progress = planNavRailTickProgress(
              interaction < 0 ? null : Math.abs(index - interaction),
            );
            return (
              <Tooltip key={entry.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-current={active ? "location" : undefined}
                    aria-label={`定位到提问 ${index + 1}，${entry.question}`}
                    tabIndex={index === Math.max(0, activeIndex) ? 0 : -1}
                    data-message-nav-index={index}
                    onMouseEnter={() => setHovered(entry.id)}
                    onFocus={() => setFocused(entry.id)}
                    onBlur={() => setFocused(null)}
                    onClick={() => onJump(entry.id)}
                    onKeyDown={(event) => {
                      const target = (
                        {
                          ArrowUp: index - 1,
                          ArrowDown: index + 1,
                          Home: 0,
                          End: entries.length - 1,
                        } as Record<string, number>
                      )[event.key];
                      if (target === undefined) return;
                      event.preventDefault();
                      list.current
                        ?.querySelector<HTMLElement>(
                          `[data-message-nav-index="${target}"]`,
                        )
                        ?.focus();
                    }}
                    className="flex w-full cursor-pointer items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                    style={{ height: layout.pitchPx }}
                  >
                    <span
                      aria-hidden
                      className="h-0.5 w-[26px] origin-left rounded-full bg-current motion-safe:transition-transform"
                      style={{
                        transform: `scaleX(${Math.max(active ? 0.65 : visible ? 0.4 : 0.24, progress)})`,
                        opacity:
                          active || progress === 1 ? 1 : visible ? 0.66 : 0.36,
                      }}
                    />
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  sideOffset={6}
                  className="max-w-xs space-y-1 text-left text-pretty wrap-anywhere"
                >
                  {entry.time && (
                    <div className="opacity-75">我的提问 · {entry.time}</div>
                  )}
                  <div className="line-clamp-2 font-medium">
                    {entry.question}
                  </div>
                  {entry.answer && (
                    <div className="line-clamp-3 leading-relaxed opacity-85">
                      {entry.answer}
                    </div>
                  )}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </TooltipProvider>
    </nav>
  );
}
