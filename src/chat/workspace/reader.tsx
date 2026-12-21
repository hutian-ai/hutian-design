import { useLayoutEffect, useRef, type ReactNode } from "react";
import { TabsContent } from "../../ui/tabs.js";
import type { ReadingPosition, WorkspaceTab } from "./tabs.js";

function positionOf(
  reader: HTMLElement,
  chat: boolean,
): ReadingPosition | undefined {
  // Safari can report negative offsets while bouncing at the edges.
  const top = Math.max(0, reader.scrollTop);
  const left = Math.max(0, reader.scrollLeft);
  if (!chat) return { top, left };
  // At the live edge let assistant-ui continue following new messages.
  if (reader.scrollHeight - reader.clientHeight - top < 3) return undefined;
  const y = reader.getBoundingClientRect().top;
  for (const node of reader.querySelectorAll<HTMLElement>(
    "[data-workspace-message]",
  )) {
    const bounds = node.parentElement?.getBoundingClientRect();
    if (bounds && bounds.bottom > y)
      return {
        top,
        left,
        message: node.dataset.workspaceMessage,
        offset: bounds.top - y,
      };
  }
  return { top, left };
}

function restorePosition(reader: HTMLElement, position: ReadingPosition) {
  const { message, offset, top, left } = position;
  const target =
    message &&
    reader.querySelector<HTMLElement>(
      '[data-workspace-message="' + CSS.escape(message) + '"]',
    )?.parentElement;
  reader.scrollTop =
    target && offset !== undefined
      ? reader.scrollTop +
        target.getBoundingClientRect().top -
        reader.getBoundingClientRect().top -
        offset
      : top;
  reader.scrollLeft = left;
}

// Each tab has a single reading surface. It can mount after the tab (async
// preview or conversation) and must not save a loading placeholder's zero.
export function WorkspaceReader({
  tab,
  value,
  changed,
  children,
}: {
  tab?: WorkspaceTab;
  value: string;
  changed: () => void;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = panel.current;
    if (!root || !tab) return;
    const chat = tab.kind === "sideChat" || tab.kind === "discussion";
    const selector = chat
      ? '[data-slot="aui_thread-viewport"]'
      : "[data-workspace-reader]";
    let reader: HTMLElement | null = null;
    let frame = 0;
    const record = () => {
      if (!reader?.clientHeight) return;
      tab.position = positionOf(reader, chat);
      changed();
    };
    const connect = () => {
      const el = root.querySelector<HTMLElement>(selector);
      if (!el) return;
      observer.disconnect();
      reader = el;
      const apply = () => {
        if (tab.position) {
          restorePosition(el, tab.position);
          // The browser queues scroll until the next frame. Let the viewport
          // stop following the bottom before a composer resize in this frame.
          if (chat) el.dispatchEvent(new Event("scroll"));
        }
        el.addEventListener("scroll", record, { passive: true });
      };
      // Wait out the thread's initial auto-scroll before restoring an earlier message.
      if (chat && tab.position)
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(apply);
        });
      else apply();
    };
    const observer = new MutationObserver(connect);
    observer.observe(root, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-workspace-reader"],
    });
    connect();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      reader?.removeEventListener("scroll", record);
    };
  }, [tab, changed]);
  return (
    <TabsContent
      ref={panel}
      value={value}
      className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
    >
      {children}
    </TabsContent>
  );
}
