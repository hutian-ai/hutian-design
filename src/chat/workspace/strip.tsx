// Adapted for Hutian from zai-org/ZCode 82a618d, SidePaneTabTrigger and SidePaneTabOverview (Apache-2.0). See THIRD_PARTY_NOTICES.md.
import { useRef, useState, useLayoutEffect, type ReactNode } from "react";
import { ContextMenu } from "radix-ui";
import {
  Check,
  ChevronsDown,
  FileText,
  FolderOpen,
  Globe,
  List,
  ListTodo,
  MessagesSquare,
  MessageSquareText,
  Plus,
  SquareTerminal,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { Button } from "../../ui/button.js";
import { Popover, PopoverTrigger, PopoverContent } from "../../ui/popover.js";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../../ui/command.js";
import { TabsList, TabsTrigger } from "../../ui/tabs.js";
import {
  Tooltip,
  TooltipProvider,
  TooltipContent,
  TooltipTrigger,
} from "../../ui/tooltip.js";
import {
  buildSearchFields,
  filterAndRankSearchItems,
  normalizeSearchQuery,
} from "./search.js";
import { keyOf, picker, type WorkspaceTab } from "./tabs.js";
import type { Workspace } from "../output-workspace.js";

type Portrait = (id: string) => ReactNode;
const labels = {
  browser: "内置浏览器",
  terminal: "终端",
  new: "新标签页",
  file: "文件",
  files: "文件",
  summary: "会话摘要",
  roster: "会话成员",
  profile: "个人资料",
  task: "任务详情",
  sideChat: "侧边聊天",
  discussion: "话题",
};
export function TabMark({
  tab,
  portrait,
}: {
  tab: WorkspaceTab;
  portrait?: Portrait;
}) {
  const avatar =
    tab.kind === "profile" && tab.resource && portrait?.(tab.resource);
  const Mark = {
    browser: Globe,
    terminal: SquareTerminal,
    new: Plus,
    summary: List,
    files: FolderOpen,
    profile: UserRound,
    roster: UsersRound,
    discussion: MessagesSquare,
    task: ListTodo,
    sideChat: MessageSquareText,
    file: FileText,
  }[tab.kind];
  return avatar || <Mark className="size-4 shrink-0" />;
}

function relativeTime(now: number, then: number) {
  const min = Math.floor((now - then) / 60000);
  if (min < 1) return "刚刚";
  if (min < 60) return min + " 分钟前";
  if (min < 1440) return Math.floor(min / 60) + " 小时前";
  return Math.floor(min / 1440) + " 天前";
}
function TabOverview({ ws, portrait }: { ws: Workspace; portrait?: Portrait }) {
  const [opened, setOpened] = useState(0);
  const [query, search] = useState("");
  const parts = normalizeSearchQuery(query);
  function match(tabs: WorkspaceTab[]) {
    return filterAndRankSearchItems(
      tabs.map((tab) => ({
        tab,
        searchFields: buildSearchFields(
          tab.title,
          tab.preview?.file.name ?? "",
          labels[tab.kind],
        ),
      })),
      parts,
    ).map((entry) => entry.tab);
  }
  const current = match(ws.tabs);
  const recent = match(ws.recent);
  const select = (tab: WorkspaceTab, reopen: boolean) => {
    setOpened(0);
    if (reopen) ws.activate(tab);
    else ws.selectTab(tab);
  };
  function group(title: string, tabs: WorkspaceTab[], closed = false) {
    return (
      tabs.length > 0 && (
        <CommandGroup heading={title} className="border-b p-1 last:border-0">
          {tabs.map((t) => {
            const when = closed ? t.closedAt : t.openedAt;
            return (
              <CommandItem
                key={keyOf(t)}
                value={keyOf(t)}
                onSelect={() => select(t, closed)}
                className="min-h-9 cursor-pointer gap-2 rounded-lg px-2 text-[13px]"
              >
                <TabMark tab={t} portrait={portrait} />
                <span className="min-w-0 flex-1 truncate" title={t.title}>
                  {t.title}
                </span>
                {!ws.main && ws.active === t && <Check className="size-3.5" />}
                {when && (
                  <time
                    className="shrink-0 text-xs text-muted-foreground"
                    title={new Date(when).toLocaleString()}
                    dateTime={new Date(when).toISOString()}
                  >
                    {relativeTime(opened, when)}
                  </time>
                )}
                {!closed && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={"关闭标签 " + t.title}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      ws.closeTab(t, "one", false);
                    }}
                  >
                    <X />
                  </Button>
                )}
              </CommandItem>
            );
          })}
        </CommandGroup>
      )
    );
  }
  return (
    <Popover
      open={!!opened}
      onOpenChange={(open) => {
        setOpened(open ? Date.now() : 0);
        search("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          size="icon-sm"
          variant="ghost"
          type="button"
          title="标签总览"
          aria-label="标签总览"
        >
          <ChevronsDown />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-72 max-w-[94vw] rounded-xl p-0 shadow-lg"
        aria-label="标签总览"
        collisionPadding={8}
        onKeyDown={(e) => {
          if (e.key === "Escape") e.stopPropagation();
        }}
      >
        <Command shouldFilter={false} className="rounded-xl">
          <CommandInput
            aria-label="搜索标签页"
            placeholder="搜索标签页"
            value={query}
            onValueChange={search}
          />
          <CommandList className="max-h-[min(54dvh,420px)]">
            {group("已打开", current)}
            {group("最近关闭", recent, true)}
            {!current.length && !recent.length && (
              <p
                role="status"
                className="p-4 text-center text-sm text-muted-foreground"
              >
                没有匹配的标签页
              </p>
            )}
          </CommandList>
        </Command>
        <div className="flex items-center justify-between border-t p-1">
          <Button
            size="sm"
            variant="ghost"
            disabled={ws.tabs.length < 2 || ws.main}
            onClick={() => {
              setOpened(0);
              ws.closeTab(ws.active, "others");
            }}
          >
            关闭其他标签页
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => ws.closeTab(ws.active, "all")}
          >
            关闭全部标签页
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function TabButton({
  ws,
  tab,
  portrait,
}: {
  ws: Workspace;
  tab: WorkspaceTab;
  portrait?: Portrait;
}) {
  const id = keyOf(tab);
  const [hint, setHint] = useState(false);
  const drag = useRef<{ x: number; scroll: number; moved: boolean } | null>(
    null,
  );
  const close = () => ws.closeTab(tab);
  const menuItem =
    "flex cursor-default select-none items-center rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-disabled:opacity-50";
  return (
    <ContextMenu.Root modal={false}>
      <ContextMenu.Trigger asChild>
        <div
          className="workspace-tab"
          data-kind={tab.kind}
          data-selected={(!ws.main && ws.active === tab) || undefined}
          data-workspace-id={id}
          onMouseDownCapture={(e) => {
            if (e.button === 1) {
              e.preventDefault();
              e.stopPropagation();
              close();
            }
          }}
          onAuxClick={(e) => {
            if (e.button === 1) e.preventDefault();
          }}
        >
          <TooltipProvider delayDuration={1500} skipDelayDuration={0}>
            <Tooltip
              open={hint}
              onOpenChange={(v) => setHint(v && !drag.current?.moved)}
            >
              <TooltipTrigger asChild>
                <TabsTrigger
                  value={id}
                  aria-label={tab.title}
                  onMouseDown={(e) => {
                    if (e.button === 0) e.preventDefault();
                  }}
                  onPointerDown={(e) => {
                    if (
                      e.button === 0 &&
                      !e.ctrlKey &&
                      e.pointerType !== "touch"
                    ) {
                      drag.current = {
                        x: e.clientX,
                        scroll:
                          e.currentTarget.parentElement!.parentElement!
                            .scrollLeft,
                        moved: false,
                      };
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }
                  }}
                  onPointerMove={(e) => {
                    const state = drag.current;
                    if (
                      !state ||
                      !e.currentTarget.hasPointerCapture(e.pointerId)
                    )
                      return;
                    if (!state.moved && Math.abs(e.clientX - state.x) < 5)
                      return;
                    state.moved = true;
                    setHint(false);
                    const item = e.currentTarget.parentElement!;
                    const list = item.parentElement!;
                    const rect = list.getBoundingClientRect();
                    if (e.clientX < rect.left + 14) list.scrollLeft -= 12;
                    if (e.clientX > rect.right - 14) list.scrollLeft += 12;
                    const dx =
                      e.clientX - state.x + list.scrollLeft - state.scroll;
                    item.style.transform = "translateX(" + dx + "px)";
                    item.dataset.dragging = "";
                  }}
                  onLostPointerCapture={(e) => {
                    const item = e.currentTarget.parentElement!;
                    item.style.removeProperty("transform");
                    delete item.dataset.dragging;
                  }}
                  onPointerUp={(e) => {
                    if (!drag.current?.moved) {
                      drag.current = null;
                      return;
                    }
                    const item = e.currentTarget.parentElement!;
                    item.style.removeProperty("transform");
                    const list = item.parentElement!;
                    const rect = list.getBoundingClientRect();
                    const x = Math.max(
                      rect.left + 1,
                      Math.min(e.clientX, rect.right - 1),
                    );
                    const over =
                      Array.from(
                        list.querySelectorAll<HTMLElement>(
                          "[data-workspace-id]",
                        ),
                      ).find(
                        (node) => node.getBoundingClientRect().right >= x,
                      ) ?? list.lastElementChild;
                    const target = over?.getAttribute("data-workspace-id");
                    delete item.dataset.dragging;
                    if (target) ws.moveTab(id, target);
                  }}
                  onPointerCancel={() => {
                    drag.current = null;
                  }}
                  onClick={(e) => {
                    if (!drag.current?.moved || !e.detail) ws.selectTab(tab);
                    drag.current = null;
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Delete") {
                      e.preventDefault();
                      close();
                    }
                    if (
                      e.altKey &&
                      (e.key === "ArrowRight" || e.key === "ArrowLeft")
                    ) {
                      e.preventDefault();
                      const next =
                        ws.tabs[
                          ws.tabs.indexOf(tab) +
                            (e.key === "ArrowRight" ? 1 : -1)
                        ];
                      if (next) ws.moveTab(id, keyOf(next));
                    }
                  }}
                >
                  <span className="workspace-tab-label">
                    <TabMark tab={tab} portrait={portrait} />
                    <span>{tab.title}</span>
                  </span>
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                sideOffset={8}
                className="max-w-80 break-all"
              >
                {tab.title}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className="workspace-tab-close"
            title={"关闭标签 " + tab.title}
            aria-label={"关闭标签 " + tab.title}
            onClick={close}
          >
            <X />
          </Button>
        </div>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content
          className="z-50 w-44 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <ContextMenu.Item className={menuItem} onSelect={close}>
            关闭标签页
          </ContextMenu.Item>
          <ContextMenu.Item
            className={menuItem}
            disabled={ws.tabs.length === 1}
            onSelect={() => ws.closeTab(tab, "others")}
          >
            关闭其他标签页
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}

export function WorkspaceStrip({
  ws,
  portrait,
  showMain,
}: {
  ws: Workspace;
  portrait?: Portrait;
  showMain: boolean;
}) {
  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const strip = list.current;
    if (!strip) return;
    const reveal = () => {
      const selected = strip.querySelector<HTMLElement>(
        '[aria-selected="true"]',
      );
      if (!selected || strip.scrollWidth <= strip.clientWidth) return;
      const tab =
        selected.closest<HTMLElement>("[data-workspace-id]") ?? selected;
      const bounds = strip.getBoundingClientRect();
      const rect = tab.getBoundingClientRect();
      if (rect.left < bounds.left)
        strip.scrollLeft += Math.floor(rect.left - bounds.left);
      else if (rect.right > bounds.right)
        strip.scrollLeft += Math.ceil(rect.right - bounds.right);
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    reveal();
    return () => observer.disconnect();
  }, [ws.active, ws.main, ws.tabs, showMain]);
  return (
    <>
      <TabsList
        ref={list}
        aria-label="右侧工作区标签"
        variant="line"
        className="workspace-tabs"
        onWheel={(e) => {
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && !e.ctrlKey)
            e.currentTarget.scrollLeft += e.deltaY;
        }}
      >
        {showMain && (
          <TabsTrigger
            className="workspace-main-tab"
            value="main"
            aria-label="主对话"
          >
            <MessageSquareText />
            主对话
          </TabsTrigger>
        )}
        {ws.tabs.map((t) => (
          <TabButton key={keyOf(t)} tab={t} ws={ws} portrait={portrait} />
        ))}
      </TabsList>
      <Button
        size="icon-sm"
        variant="ghost"
        title="新标签页"
        aria-label="新标签页"
        onClick={() => ws.activate(picker)}
      >
        <Plus />
      </Button>
      <TabOverview ws={ws} portrait={portrait} />
    </>
  );
}
