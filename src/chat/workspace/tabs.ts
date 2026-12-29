// Adapted for Hutian from zai-org/ZCode 82a618d (Apache-2.0). See THIRD_PARTY_NOTICES.md.
import type { ExecutionOutput } from "../types.js";
export type PreviewTab = {
  file: ExecutionOutput;
  zoom?: number;
  read?: Promise<string>;
};
export type WorkspaceTab = {
  kind:
    | "new"
    | "browser"
    | "terminal"
    | "summary"
    | "files"
    | "file"
    | "profile"
    | "roster"
    | "discussion"
    | "task"
    | "sideChat";
  title: string;
  resource?: string;
  preview?: PreviewTab;
  /** Live resources are disposed on explicit close, never on panel collapse. */
  onClose?: () => void;
  // A saved reference awaiting authorization. Never use it as a preview URL.
  deferred?: { zoom?: number };
  position?: ReadingPosition;
  openedAt?: number;
  closedAt?: number;
};
export const picker: WorkspaceTab = { kind: "new", title: "新标签页" };
export const summaryTab: WorkspaceTab = { kind: "summary", title: "摘要" };
export const filesTab: WorkspaceTab = { kind: "files", title: "文件" };
export const keyOf = (tab: WorkspaceTab) =>
  tab.kind + ":" + (tab.resource ?? "");
export const fileTab = (file: ExecutionOutput): WorkspaceTab => ({
  kind: "file",
  title: file.name,
  resource: file.href,
  preview: { file },
});
export type Deck = {
  tabs: WorkspaceTab[];
  active: WorkspaceTab;
  recent: WorkspaceTab[];
};

export const emptyDeck: Deck = { tabs: [], active: picker, recent: [] };

// Switching tabs never consumes a launcher. Only opening content from it does.
export function activateTab(
  deck: Deck,
  next: WorkspaceTab,
  now: number,
  opening: boolean,
): Deck {
  const id = keyOf(next);
  const existing = deck.tabs.find((t) => keyOf(t) === id);
  const active = existing ?? { ...next, openedAt: now, closedAt: undefined };
  const replace =
    opening &&
    deck.active.kind === "new" &&
    next.kind !== "new" &&
    deck.tabs.includes(deck.active);
  let tabs = deck.tabs;
  if (replace)
    tabs = existing
      ? tabs.filter((t) => t !== deck.active)
      : tabs.map((t) => (t === deck.active ? active : t));
  else if (!existing) tabs = [...tabs, active];
  return { active, tabs, recent: deck.recent.filter((t) => keyOf(t) !== id) };
}

export type CloseMode = "one" | "others" | "all";
export function closeTabs(
  current: Deck,
  tab: WorkspaceTab,
  mode: CloseMode,
  now: number,
): Deck {
  const index = current.tabs.indexOf(tab);
  if (index < 0) return current;
  const tabs =
    mode === "all"
      ? []
      : mode === "others"
        ? [tab]
        : current.tabs.filter((t) => t !== tab);
  const active = tabs.includes(current.active)
    ? current.active
    : (tabs[Math.min(index, tabs.length - 1)] ?? picker);
  const closed = current.tabs.filter(
    (t) =>
      !tabs.includes(t) &&
      t.kind !== "new" &&
      t.kind !== "sideChat" &&
      t.kind !== "browser" &&
      t.kind !== "terminal",
  );
  return {
    tabs,
    active,
    recent: [
      ...closed.map((t) => ({ ...t, closedAt: now })),
      ...current.recent,
    ].slice(0, 8),
  };
}

export function reorder(deck: Deck, source: string, target: string) {
  const from = deck.tabs.findIndex((t) => keyOf(t) === source);
  const to = deck.tabs.findIndex((t) => keyOf(t) === target);
  if (from === to || from < 0 || to < 0) return deck;
  const tabs = deck.tabs.slice();
  tabs.splice(to, 0, ...tabs.splice(from, 1));
  return { ...deck, tabs };
}

export type ReadingPosition = {
  top: number;
  left: number;
  message?: string;
  offset?: number;
};
type TabLocation = Pick<
  WorkspaceTab,
  "kind" | "resource" | "openedAt" | "position"
> & {
  zoom?: number;
};
export type WorkspaceLayout = {
  tabs: TabLocation[];
  active: number;
  open: boolean;
  expanded: boolean;
  main: boolean;
};
export type WorkspaceStorage = {
  read(scope: string): WorkspaceLayout | undefined;
  write(scope: string, layout: WorkspaceLayout): void;
};
type Snapshot = WorkspaceLayout & {
  terminals?: WorkspaceTab[];
  recent?: (TabLocation & { closedAt?: number })[];
};
export type WorkspaceMemory = Map<string, Snapshot>;

// Persist only references. Titles (including discussion excerpts) and readers
// must always come from the current conversation.
function locationOf(tab: WorkspaceTab): TabLocation {
  return {
    kind: tab.kind,
    resource: tab.resource,
    openedAt: tab.openedAt,
    position: tab.position,
    zoom: tab.preview?.zoom ?? tab.deferred?.zoom,
  };
}
export function remember(
  memory: WorkspaceMemory,
  scope: string,
  deck: Deck,
  view: Pick<WorkspaceLayout, "open" | "expanded" | "main">,
  storage?: WorkspaceStorage,
) {
  const tabs = deck.tabs.filter(
    // Browser guests only live in their owning conversation. Neither URLs
    // nor guest references may be restored from a saved workspace.
    (t) =>
      t.kind !== "browser" &&
      !(t.kind === "sideChat" && t.resource === "pending"),
  );
  const layout: WorkspaceLayout = {
    ...view,
    ...(deck.active.kind === "browser" && {
      open: false,
      expanded: false,
      main: false,
    }),
    tabs: tabs.map(locationOf),
    active: Math.max(0, tabs.indexOf(deck.active)),
  };
  const terminals = tabs.filter((t) => t.kind === "terminal");
  // Release only committed removals, including bulk closes. Switching rooms
  // unmounts the panel without deleting the live tabs in its scope.
  for (const previous of memory.get(scope)?.terminals ?? []) {
    if (!terminals.some((t) => t.resource === previous.resource))
      previous.onClose?.();
  }
  memory.delete(scope);
  if (tabs.length || deck.recent.length) {
    memory.set(scope, {
      ...layout,
      terminals,
      recent: deck.recent.map((t) => ({
        ...locationOf(t),
        closedAt: t.closedAt,
      })),
    });
  }
  // A live process needs a reachable tab even after visiting many rooms.
  if (memory.size > 32) {
    for (const [key, snapshot] of memory) {
      if (key !== scope && !snapshot.terminals?.length) {
        memory.delete(key);
        break;
      }
    }
  }
  if (!terminals.length) return storage?.write(scope, layout);
  const saved = tabs.filter((t) => t.kind !== "terminal");
  storage?.write(scope, {
    ...layout,
    ...(deck.active.kind === "terminal" && {
      open: false,
      expanded: false,
      main: false,
    }),
    tabs: saved.map(locationOf),
    active: Math.max(0, saved.indexOf(deck.active)),
  });
}

type ResolveTitle = (
  kind: WorkspaceTab["kind"],
  resource?: string,
) => string | undefined;

function bindResource(
  { kind, resource, zoom }: TabLocation,
  available: ExecutionOutput[],
  resolveTitle?: ResolveTitle,
  pending?: ReadonlySet<string>,
): WorkspaceTab | undefined {
  if (kind === "file") {
    const file = available.find((f) => f.href === resource);
    if (file) return { ...fileTab(file), preview: { file, zoom } };
  } else {
    const title = resolveTitle?.(kind, resource);
    if (title) return { kind, resource, title };
  }
  if (
    (kind === "file" || kind === "discussion") &&
    resource &&
    pending?.has(resource)
  )
    return {
      kind,
      resource,
      title: kind === "file" ? "文件" : "讨论",
      deferred: { zoom },
    };
}

// Work from the current deck, never the startup snapshot. A user may have
// switched tabs, reordered them or closed one while a request was in flight.
export function bindDeferredTabs(
  deck: Deck,
  available: ExecutionOutput[],
  resolveTitle?: ResolveTitle,
  pending?: ReadonlySet<string>,
): Deck {
  let changed = false;
  const bind = (items: WorkspaceTab[]) =>
    items.flatMap((tab) => {
      if (!tab.deferred) return [tab];
      const result = bindResource(
        locationOf(tab),
        available,
        resolveTitle,
        pending,
      );
      if (result?.deferred) return [tab];
      changed = true;
      return result
        ? [
            {
              ...result,
              openedAt: tab.openedAt,
              closedAt: tab.closedAt,
              position: tab.position,
            },
          ]
        : [];
    });
  const tabs = bind(deck.tabs);
  const recent = bind(deck.recent);
  if (!changed) return deck;
  const active =
    tabs.find((t) => keyOf(t) === keyOf(deck.active)) ?? tabs.at(-1) ?? picker;
  return { tabs, active, recent };
}

export function restore(
  memory: WorkspaceMemory | null,
  scope: string | undefined,
  available: ExecutionOutput[],
  resolveTitle?: ResolveTitle,
  storage?: WorkspaceStorage,
  pending?: ReadonlySet<string>,
) {
  const live = scope ? memory?.get(scope) : undefined;
  const saved: Snapshot | undefined =
    live ?? (scope ? storage?.read(scope) : undefined);
  if (!saved)
    return { deck: emptyDeck, open: false, expanded: false, main: false };
  function read(entries: Snapshot["recent"]): WorkspaceTab[] {
    const seen = new Set<string>();
    const result: WorkspaceTab[] = [];
    for (const {
      kind,
      resource,
      openedAt,
      position,
      zoom,
      closedAt,
    } of entries ?? []) {
      let tab: WorkspaceTab;
      if (kind === "terminal") {
        const current = live?.terminals?.find((t) => t.resource === resource);
        if (!current) continue;
        tab = current;
      } else if (kind === "new") {
        if (!resource) continue;
        tab = { ...picker, resource };
      } else if (kind === "summary" || kind === "files") {
        tab = kind === "summary" ? summaryTab : filesTab;
      } else {
        const bound = bindResource(
          { kind, resource, zoom },
          available,
          resolveTitle,
          pending,
        );
        if (!bound) continue;
        tab = bound;
      }
      const key = keyOf(tab);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({ ...tab, openedAt, closedAt, position });
    }
    return result;
  }
  const tabs = read(saved.tabs);
  const selected = saved.tabs[saved.active];
  const active =
    tabs.find(
      (t) =>
        selected &&
        t.kind === selected.kind &&
        t.resource === selected.resource,
    ) ??
    tabs.at(-1) ??
    picker;
  const open = saved.open && tabs.length > 0;
  const expanded = open && saved.expanded;
  return {
    deck: { tabs, active, recent: read(saved.recent) },
    open,
    expanded,
    main: expanded && saved.main,
  };
}
