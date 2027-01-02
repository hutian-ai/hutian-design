"use client";

import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  List,
  Maximize2,
  Minimize2,
  Paperclip,
  Download,
  FileText,
  PanelRight,
  PanelRightClose,
  Plus,
  MessageSquarePlus,
  Minus,
} from "lucide-react";
import { OutputVideo } from "./output-video.js";
import { WorkspaceLauncher } from "./workspace/launcher.js";
import { TabMark, WorkspaceStrip } from "./workspace/strip.js";
import {
  activateTab,
  bindDeferredTabs,
  closeTabs,
  reorder,
  keyOf,
  fileTab,
  summaryTab,
  type WorkspaceStorage,
  restore,
  type WorkspaceTab,
  type WorkspaceMemory,
  type Deck,
  type PreviewTab,
  type CloseMode,
} from "./workspace/tabs.js";
export { FloatingControls, type FloatingMode } from "./workspace/floating.js";
export type {
  WorkspaceTab,
  WorkspaceLayout,
  WorkspaceStorage,
} from "./workspace/tabs.js";
import { Button } from "../ui/button.js";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog.js";
import { Tabs } from "../ui/tabs.js";
import { WorkspaceReader } from "./workspace/reader.js";
import { useWorkspaceStorage } from "./workspace/use-workspace-storage.js";
import type { ExecutionOutput } from "./types.js";

export const supportsTextPreview = (file: ExecutionOutput) =>
  Boolean(file.loadPreview) &&
  /\.(?:md|txt|json|csv|log|ya?ml|diff|patch)$/i.test(file.name);

export const supportsOutputPreview = (file: ExecutionOutput) =>
  Boolean(file.imagePreview || file.videoPreview || supportsTextPreview(file));

const Memory = createContext<WorkspaceMemory | null>(null);
export function OutputWorkspaceMemory({ children }: { children: ReactNode }) {
  const [memory] = useState<WorkspaceMemory>(() => new Map());
  useLayoutEffect(
    () => () => {
      for (const snapshot of memory.values())
        for (const tab of snapshot.terminals ?? []) tab.onClose?.();
      memory.clear();
    },
    [memory],
  );
  return <Memory.Provider value={memory}>{children}</Memory.Provider>;
}

export type Workspace = Deck & {
  files: ExecutionOutput[];
  open: boolean;
  expanded: boolean;
  toggleSize(): void;
  members?: ReactNode;
  sources: ExecutionOutput[];
  main: boolean;
  viewMain(): void;
  selectTab(tab: WorkspaceTab): void;
  moveTab(from: string, to: string): void;
  paneId: string;
  focusPane(): void;
  readingChanged(): void;
  recoveryContent?: ReactNode;
  show(file: ExecutionOutput, trigger?: HTMLElement): void;
  activate(tab: WorkspaceTab, trigger?: HTMLElement): void;
  replace(previous: WorkspaceTab, next: WorkspaceTab): void;
  rename(tab: WorkspaceTab, title: string): void;
  closeTab(tab: WorkspaceTab, mode?: CloseMode, focus?: boolean): void;
  hide(): void;
};
const Context = createContext<Workspace | null>(null);
export const useOutputWorkspace = () => useContext(Context);

const ChatPreview = createContext<{
  dialog: boolean;
  previewAttachments: boolean;
  show: Workspace["show"];
} | null>(null);
export const useChatFilePreview = () => useContext(ChatPreview);

/** Limit the preference to message clicks. Explicit workspace tabs keep their
 * own navigation, even when the same file is also open in a transient dialog. */
export function ChatFilePreviews({
  mode,
  narrow = false,
  children,
}: {
  mode: "auto" | "sidebar" | "modal";
  narrow?: boolean;
  children: ReactNode;
}) {
  const workspace = useOutputWorkspace();
  const [opened, setOpened] = useState<{
    tab: PreviewTab;
    trigger?: HTMLElement;
  }>();
  const dialog = !workspace || narrow || mode === "modal";
  return (
    <ChatPreview.Provider
      value={{
        dialog,
        previewAttachments: mode !== "auto",
        show: dialog
          ? (file, trigger) => setOpened({ tab: { file }, trigger })
          : workspace.show,
      }}
    >
      {children}
      {opened && (
        <Dialog open onOpenChange={(open) => !open && setOpened(undefined)}>
          <DialogContent
            aria-describedby={undefined}
            className="flex h-[min(82dvh,48rem)] min-w-0 flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl"
            onCloseAutoFocus={(event) => {
              if (!opened.trigger?.isConnected) return;
              event.preventDefault();
              opened.trigger.focus({ preventScroll: true });
            }}
          >
            <DialogTitle className="sr-only">
              {opened.tab.file.name}
            </DialogTitle>
            <OutputReader key={opened.tab.file.href} tab={opened.tab} dialog />
          </DialogContent>
        </Dialog>
      )}
    </ChatPreview.Provider>
  );
}

export function OutputWorkspaceProvider({
  standalone = false,
  scope,
  resolveTitle,
  recovery,
  storage,
  files,
  children,
  members,
  sources = [],
}: {
  files: ExecutionOutput[];
  members?: ReactNode;
  sources?: ExecutionOutput[];
  /** Inside an existing side pane, preview outputs in the built-in dialog. */
  standalone?: boolean;
  scope?: string;
  resolveTitle?: (
    kind: WorkspaceTab["kind"],
    resource?: string,
  ) => string | undefined;
  storage?: WorkspaceStorage;
  recovery?: { resources: ReadonlySet<string>; content: ReactNode };
  children: ReactNode;
}) {
  const memory = useContext(Memory);
  const [initial] = useState(() =>
    restore(
      memory,
      scope,
      [...files, ...sources],
      resolveTitle,
      storage,
      recovery?.resources,
    ),
  );
  const [deck, setDeck] = useState(initial.deck);
  const [open, setOpen] = useState(initial.open);
  const [expanded, setExpanded] = useState(initial.expanded);
  const [main, setMain] = useState(initial.main);
  useLayoutEffect(() => {
    if (
      !deck.tabs.some((t) => t.deferred) &&
      !deck.recent.some((t) => t.deferred)
    )
      return;
    const next = bindDeferredTabs(
      deck,
      [...files, ...sources],
      resolveTitle,
      recovery?.resources,
    );
    if (next === deck) return;
    setDeck(next);
    if (!next.tabs.length) {
      setOpen(false);
      setMain(false);
      setExpanded(false);
    }
  }, [deck, files, sources, resolveTitle, recovery?.resources]);
  const readingChanged = useWorkspaceStorage(
    memory,
    scope,
    storage,
    deck,
    open,
    expanded,
    main,
  );
  const opener = useRef<HTMLElement | null>(null);
  const paneId = useId();
  const focusPane = useCallback(() => {
    requestAnimationFrame(() => {
      const pane = document.getElementById(paneId);
      if (!pane) return;
      const selected = document
        .getElementById(paneId + "-tabs")
        ?.querySelector<HTMLElement>('[aria-selected="true"]');
      selected?.parentElement?.scrollIntoView({
        block: "nearest",
        inline: "nearest",
      });
      (
        pane.querySelector<HTMLElement>("[data-workspace-search]") ??
        selected ??
        pane
      ).focus({ preventScroll: true });
    });
  }, [paneId]);
  const hide = () => {
    setOpen(false);
    setMain(false);
    setExpanded(false);
    requestAnimationFrame(() => {
      const target = opener.current;
      const trigger = document.getElementById(paneId + "-trigger");
      (target?.isConnected && target.getClientRects().length
        ? target
        : trigger
      )?.focus({ preventScroll: true });
    });
  };
  function activate(next: WorkspaceTab, trigger?: HTMLElement, opening = true) {
    if (
      trigger &&
      !document.getElementById(paneId)?.contains(trigger) &&
      !document.getElementById(paneId + "-tabs")?.contains(trigger)
    )
      opener.current = trigger;
    const target =
      next.kind === "new" && !next.resource
        ? { ...next, resource: crypto.randomUUID() }
        : next;
    const now = Date.now();
    setDeck((current) => activateTab(current, target, now, opening && !main));
    setMain(false);
    setOpen(true);
    focusPane();
  }
  const rename = useCallback((tab: WorkspaceTab, title: string) => {
    setDeck((current) => {
      const previous = current.tabs.find((t) => keyOf(t) === keyOf(tab));
      if (!previous || previous.title === title) return current;
      const next = { ...previous, title };
      return {
        ...current,
        tabs: current.tabs.map((t) => (t === previous ? next : t)),
        active: current.active === previous ? next : current.active,
      };
    });
  }, []);
  function replace(previous: WorkspaceTab, next: WorkspaceTab) {
    setDeck((current) => {
      const pending = current.tabs.find((t) => keyOf(t) === keyOf(previous));
      if (!pending) return current;
      const existing = current.tabs.find((t) => keyOf(t) === keyOf(next));
      const resolved = existing ?? { ...next, openedAt: pending.openedAt };
      const tabs = existing
        ? current.tabs.filter((t) => t !== pending)
        : current.tabs.map((t) => (t === pending ? resolved : t));
      return {
        ...current,
        tabs,
        active: current.active === pending ? resolved : current.active,
      };
    });
  }
  function closeTab(tab: WorkspaceTab, mode: CloseMode = "one", focus = true) {
    const now = Date.now();
    setDeck((current) => closeTabs(current, tab, mode, now));
    if (mode === "all" || (mode === "one" && deck.tabs.length === 1)) hide();
    else if (mode === "others" || (focus && tab === deck.active && !main)) {
      setMain(false);
      focusPane();
    }
  }
  if (standalone)
    return <Context.Provider value={null}>{children}</Context.Provider>;
  return (
    <Context.Provider
      value={{
        ...deck,
        files,
        members,
        sources,
        expanded,
        main,
        viewMain() {
          if (expanded) setMain(true);
        },
        selectTab(tab) {
          activate(tab, undefined, false);
        },
        moveTab(from, to) {
          setDeck((current) => reorder(current, from, to));
        },
        toggleSize() {
          setExpanded((v) => !v);
          setMain(false);
          focusPane();
        },
        open,
        paneId,
        focusPane,
        readingChanged,
        recoveryContent: recovery?.content,
        activate,
        rename,
        replace,
        show(file, trigger) {
          activate(fileTab(file), trigger);
        },
        closeTab,
        hide,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function OutputPanelTrigger({
  panel = "workspace",
}: {
  panel?: "summary" | "workspace";
}) {
  const workspace = useOutputWorkspace();
  if (!workspace) return null;
  const summary = panel === "summary";
  if (!summary && workspace.open) return null;
  const active = workspace.open && workspace.active.kind === "summary";
  const label = summary ? "会话摘要" : "打开右侧工作区";
  return (
    <Button
      type="button"
      id={workspace.paneId + (summary ? "-summary" : "-trigger")}
      size="icon-sm"
      variant="ghost"
      aria-controls={workspace.paneId}
      data-output-trigger=""
      aria-expanded={summary && active}
      className="rounded-full aria-expanded:bg-accent aria-expanded:text-heading"
      aria-label={label}
      title={label}
      onClick={(e) =>
        workspace.activate(
          summary ? summaryTab : workspace.active,
          e.currentTarget,
        )
      }
    >
      {summary ? <List /> : <PanelRight />}
    </Button>
  );
}

function openWorkspaceFile(
  file: ExecutionOutput,
  show: Workspace["show"],
  trigger?: HTMLElement,
) {
  if (supportsOutputPreview(file)) return show(file, trigger);
  const link = document.createElement("a");
  link.href = file.href;
  link.download = file.name;
  link.click();
}

// Drag only a nonce. File URLs, titles and private paths must stay inside
// this renderer. Receivers still resolve the reference against live data.
export const workspaceReferenceType = "application/x-hutian-reference";
let dragging: { nonce: string; id: string } | undefined;
export function workspaceReferenceDrag(id: string) {
  return {
    draggable: true,
    onDragStart(event: React.DragEvent) {
      const nonce = crypto.randomUUID();
      event.dataTransfer.setData(workspaceReferenceType, nonce);
      event.dataTransfer.effectAllowed = "copy";
      dragging = { nonce, id };
    },
    onDragEnd() {
      dragging = undefined;
    },
  };
}
export function takeWorkspaceReference(data: DataTransfer) {
  if (!dragging || data.getData(workspaceReferenceType) !== dragging.nonce)
    return;
  const { id } = dragging;
  dragging = undefined;
  return id;
}

function FileRows({
  files,
  source = false,
}: {
  files: ExecutionOutput[];
  source?: boolean;
}) {
  const workspace = useOutputWorkspace()!;
  return (
    <div className="space-y-1">
      {files.map((file) => (
        <Button
          key={file.href}
          {...workspaceReferenceDrag("ref:output:" + file.href)}
          variant="ghost"
          className="w-full justify-start px-2 font-normal"
          title={supportsOutputPreview(file) ? file.name : `下载 ${file.name}`}
          onClick={(e) =>
            openWorkspaceFile(file, workspace.show, e.currentTarget)
          }
        >
          {supportsOutputPreview(file) ? (
            source ? (
              <Paperclip />
            ) : (
              <FileText />
            )
          ) : (
            <Download />
          )}
          <span className="truncate">{file.name}</span>
        </Button>
      ))}
    </div>
  );
}

type PaneTools = {
  openTerminal?: () => void;
  openBrowser?: (url?: string) => void;
  people?: WorkspaceTab;
  chats?: WorkspaceTab[];
  startChat?: (trigger: HTMLElement) => void;
  quoteFile?: (
    file: ExecutionOutput,
    text: string,
    trigger: HTMLElement,
  ) => void;
  portrait?: (id: string) => ReactNode;
};
function WorkspaceStart({ tools }: { tools: PaneTools }) {
  const ws = useOutputWorkspace()!;
  const summary = ws.active.kind === "summary";
  if (ws.active.kind === "new")
    return (
      <WorkspaceLauncher
        openBrowser={tools.openBrowser}
        openTerminal={tools.openTerminal}
        files={ws.files}
        sources={ws.sources}
        show={(file) => openWorkspaceFile(file, ws.show)}
        startChat={tools.startChat}
        people={tools.people}
        activate={ws.activate}
      />
    );
  function rows(list: WorkspaceTab[]) {
    return list.map((t) => {
      const opened = ws.tabs.find((tab) => keyOf(t) === keyOf(tab));
      return (
        <Button
          key={keyOf(t)}
          type="button"
          variant="ghost"
          className="w-full justify-start gap-2 px-2 font-normal"
          title={t.title}
          onClick={(event) => ws.activate(t, event.currentTarget)}
        >
          <TabMark tab={t} portrait={tools.portrait} />
          <span className="min-w-0 flex-1 truncate text-left">{t.title}</span>
          {opened && (
            <span className="text-xs text-muted-foreground">已打开</span>
          )}
        </Button>
      );
    });
  }
  return (
    <div
      data-workspace-reader=""
      className="min-h-0 flex-1 overflow-auto px-6 py-7"
    >
      <div className="mx-auto flex max-w-xl flex-col gap-6">
        <h2 className="text-lg font-semibold">
          {summary ? "会话摘要" : "文件"}
        </h2>
        {summary && ws.members}
        <section>
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">
            输出内容
          </h3>
          {ws.files.length ? (
            <FileRows files={ws.files} />
          ) : (
            <p className="text-sm">已加载的消息中暂无成果文件</p>
          )}
        </section>
        <section>
          <h3 className="mb-2 text-sm font-medium text-muted-foreground">
            来源
          </h3>
          {ws.sources.length ? (
            <FileRows files={ws.sources} source />
          ) : (
            <p className="text-sm">已加载的消息中暂无附件</p>
          )}
        </section>
        {summary && !!tools.chats?.length && (
          <section>
            <h3 className="mb-2 text-sm font-medium text-muted-foreground">
              侧边聊天
            </h3>
            {rows(tools.chats)}
          </section>
        )}
      </div>
    </div>
  );
}

function OutputReader({
  tab,
  quote,
  dialog = false,
}: {
  tab: PreviewTab;
  quote?: PaneTools["quoteFile"];
  dialog?: boolean;
}) {
  const workspace = useOutputWorkspace();
  const [zoom, setZoom] = useState(tab.zoom ?? 15);
  function resize(next: number) {
    tab.zoom = next;
    setZoom(next);
    if (!dialog) workspace?.readingChanged();
  }
  const [text, setText] = useState<string | null>(null);
  const [selection, setSelection] = useState("");
  const excerpt =
    selection ||
    text
      ?.trim()
      .split(/\n\s*\n/, 1)[0]
      ?.slice(0, 1000);
  const { file } = tab;
  const [attempt, retry] = useState(0);

  const [failed, setFailed] = useState(false);
  const [imageReady, setImageReady] = useState(false);
  useLayoutEffect(() => {
    let current = true;
    if (supportsTextPreview(file)) {
      tab.read ??= file.loadPreview!().then((value) => value.slice(0, 150000));
      tab.read.then(
        (value) => {
          if (current) setText(value);
        },
        () => {
          if (current) setFailed(true);
        },
      );
    }
    return () => {
      current = false;
    };
  }, [attempt, tab, file]);
  return (
    <>
      <div
        className={`flex shrink-0 items-center gap-2 border-b px-3 py-2 ${dialog ? "pr-12" : ""}`}
      >
        <span className="min-w-0 flex-1 truncate text-xs" title={file.name}>
          {file.name}
        </span>
        {text && (
          <>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="减小字号"
              disabled={zoom <= 12}
              onClick={() => resize(zoom - 1)}
            >
              <Minus />
            </Button>
            <span className="text-xs text-muted-foreground">{zoom}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="增大字号"
              disabled={zoom >= 26}
              onClick={() => resize(zoom + 1)}
            >
              <Plus />
            </Button>
          </>
        )}
        <Button asChild variant="ghost" size="sm">
          <a href={file.href} download>
            <Download />
            下载原件
          </a>
        </Button>
      </div>
      <div
        data-workspace-reader={text !== null || imageReady ? "" : undefined}
        tabIndex={0}
        aria-label="成果正文"
        className="min-h-0 flex-1 overflow-auto overscroll-contain p-4 text-sm"
      >
        {failed ? (
          <div role="alert">
            文件暂不可读取。{" "}
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                tab.read = undefined;
                setFailed(false);
                retry((n) => n + 1);
              }}
            >
              重试
            </Button>
          </div>
        ) : file.videoPreview ? (
          <OutputVideo file={file} />
        ) : file.imagePreview ? (
          <a
            href={file.imagePreview}
            target="_blank"
            rel="noreferrer"
            title="查看原图"
          >
            <img
              className="mx-auto h-auto max-w-full rounded-lg"
              onLoad={() => setImageReady(true)}
              onError={() => setFailed(true)}
              src={file.imagePreview}
              alt={file.name}
            />
          </a>
        ) : !supportsTextPreview(file) ? (
          <p>可下载原件，使用对应应用查看。</p>
        ) : text === null ? (
          <p role="status">正在读取文件…</p>
        ) : (
          <pre
            style={{ fontSize: zoom }}
            className="whitespace-pre-wrap break-words font-mono leading-relaxed"
            onPointerUp={(e) => {
              const sel = window.getSelection();
              setSelection(
                sel?.rangeCount &&
                  e.currentTarget.contains(
                    sel.getRangeAt(0).commonAncestorContainer,
                  )
                  ? sel.toString().trim()
                  : "",
              );
            }}
          >
            {text || "文件内容为空"}
          </pre>
        )}
      </div>
      {quote && excerpt && (
        <div className="shrink-0 border-t px-3 py-2">
          <Button
            variant="ghost"
            size="sm"
            title={excerpt.slice(0, 160)}
            onClick={(e) => quote(file, excerpt, e.currentTarget)}
          >
            <MessageSquarePlus />
            {selection ? "引用选段到新侧聊" : "引用首段到新侧聊"}
          </Button>
        </div>
      )}
    </>
  );
}

export function OutputPreviewPanel({
  singlePane = false,
  resizable = false,
  tools = {},
  toolbar,
  children,
}: {
  resizable?: boolean;
  singlePane?: boolean;
  tools?: PaneTools;
  toolbar?: (header: ReactNode) => ReactNode;
  children?: ReactNode;
}) {
  const workspace = useOutputWorkspace();
  if (!workspace?.open) return null;
  const { tabs, active, hide, paneId, expanded, main } = workspace;
  const selected = main ? "main" : keyOf(active);
  const sizeLabel = expanded ? "退出全视图" : "全视图";
  const header = (
    <header className="workspace-tab-bar" id={paneId + "-tabs"}>
      {singlePane && !resizable && (
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label="返回主对话"
          title="返回主对话"
          onClick={hide}
        >
          <ArrowLeft />
        </Button>
      )}
      <WorkspaceStrip
        ws={workspace}
        portrait={tools.portrait}
        showMain={expanded && !!toolbar}
      />
      <span className="flex-1" />
      {(resizable || expanded) && (
        <Button
          variant={expanded ? "secondary" : "ghost"}
          size={expanded ? "sm" : "icon-sm"}
          data-expanded={expanded || undefined}
          title={sizeLabel}
          aria-label={sizeLabel}
          onClick={workspace.toggleSize}
        >
          {expanded ? (
            <>
              <Minimize2 />
              退出全视图
            </>
          ) : (
            <Maximize2 />
          )}
        </Button>
      )}
      {!expanded && (!singlePane || resizable) && (
        <Button
          variant="ghost"
          size="icon-sm"
          title="收起右侧工作区"
          aria-label="收起右侧工作区"
          onClick={hide}
        >
          <PanelRightClose />
        </Button>
      )}
    </header>
  );
  return (
    <aside
      id={paneId}
      data-output-workspace=""
      aria-label="右侧工作区"
      onKeyDown={(e) => {
        if (
          e.key === "Escape" &&
          !e.defaultPrevented &&
          !e.nativeEvent.isComposing
        ) {
          e.preventDefault();
          e.stopPropagation();
          if (expanded) workspace.toggleSize();
          else hide();
        }
      }}
      tabIndex={-1}
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-background outline-none"
    >
      <Tabs
        value={selected}
        activationMode="manual"
        onValueChange={(id) => {
          if (id === "main") {
            workspace.viewMain();
            return;
          }
          const tab = tabs.find((t) => keyOf(t) === id);
          if (tab) workspace.selectTab(tab);
        }}
        className="min-h-0 flex-1 gap-0"
      >
        {toolbar ? toolbar(header) : header}
        <WorkspaceReader
          key={selected}
          value={selected}
          tab={main ? undefined : active}
          changed={workspace.readingChanged}
        >
          {main ? null : active.deferred ? (
            workspace.recoveryContent
          ) : active.preview ? (
            <OutputReader tab={active.preview} quote={tools.quoteFile} />
          ) : active.kind === "new" ||
            active.kind === "summary" ||
            active.kind === "files" ? (
            <WorkspaceStart tools={tools} />
          ) : (
            children
          )}
        </WorkspaceReader>
      </Tabs>
    </aside>
  );
}
