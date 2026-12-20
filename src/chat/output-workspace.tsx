"use client";

import {
  createContext,
  Fragment,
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
  Download,
  FileText,
  PanelRight,
  PanelRightClose,
  Plus,
  X,
} from "lucide-react";
import { Button } from "../ui/button.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs.js";
import type { ExecutionOutput } from "./types.js";

export const supportsOutputPreview = (file: ExecutionOutput) =>
  Boolean(file.loadPreview) &&
  /\.(?:md|txt|json|csv|log|ya?ml|diff|patch)$/i.test(file.name);

type PreviewTab = {
  file: ExecutionOutput;
  scroll: number;
  read?: Promise<string>;
};
const picker = "choose-output";
type Workspace = {
  files: ExecutionOutput[];
  tabs: PreviewTab[];
  selected: string;
  open: boolean;
  paneId: string;
  focusPane(): void;
  show(file: ExecutionOutput, trigger?: HTMLElement): void;
  toggle(trigger: HTMLElement): void;
  select(value: string): void;
  closeTab(): void;
  hide(): void;
};
const Context = createContext<Workspace | null>(null);
export const useOutputWorkspace = () => useContext(Context);

export function OutputWorkspaceProvider({
  files,
  children,
}: {
  files: ExecutionOutput[];
  children: ReactNode;
}) {
  const [tabs, setTabs] = useState<PreviewTab[]>([]);
  const [open, setOpen] = useState(false);
  const [selected, select] = useState(picker);
  const opener = useRef<HTMLElement | null>(null);
  const paneId = useId();
  const focusPane = useCallback(
    () =>
      requestAnimationFrame(() => {
        const pane = document.getElementById(paneId);
        (
          pane?.querySelector<HTMLElement>(
            '[role="tab"][aria-selected="true"]',
          ) ?? pane
        )?.focus({ preventScroll: true });
      }),
    [paneId],
  );
  const hide = () => {
    setOpen(false);
    requestAnimationFrame(() => {
      const target = opener.current;
      const trigger = document.getElementById(paneId + "-trigger");
      (target?.isConnected && target.getClientRects().length
        ? target
        : trigger
      )?.focus({ preventScroll: true });
    });
  };
  const show = (file: ExecutionOutput, trigger?: HTMLElement) => {
    if (trigger && !document.getElementById(paneId)?.contains(trigger))
      opener.current = trigger;
    setTabs((current) =>
      current.some((tab) => tab.file.href === file.href)
        ? current
        : [...current, { file, scroll: 0 }],
    );
    select(file.href);
    setOpen(true);
    focusPane();
  };
  const closeTab = () => {
    const index = tabs.findIndex((tab) => tab.file.href === selected);
    const remaining = tabs.filter((tab) => tab.file.href !== selected);
    setTabs(remaining);
    select(
      remaining[Math.min(index, remaining.length - 1)]?.file.href ?? picker,
    );
    if (remaining.length === 0) hide();
    else focusPane();
  };
  return (
    <Context.Provider
      value={{
        files,
        tabs,
        selected,
        open,
        paneId,
        focusPane,
        show,
        select,
        closeTab,
        hide,
        toggle(trigger) {
          if (open) hide();
          else {
            opener.current = trigger;
            setOpen(true);
            focusPane();
          }
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function OutputPanelTrigger() {
  const workspace = useOutputWorkspace();
  if (!workspace) return null;
  const label = workspace.open ? "收起成果面板" : "打开成果面板";
  return (
    <Button
      type="button"
      id={workspace.paneId + "-trigger"}
      size="icon-sm"
      variant="ghost"
      aria-controls={workspace.paneId}
      data-output-trigger=""
      aria-expanded={workspace.open}
      aria-label={label}
      title={label}
      onClick={(event) => workspace.toggle(event.currentTarget)}
    >
      <PanelRight />
    </Button>
  );
}

function OutputText({ tab }: { tab: PreviewTab }) {
  const { file } = tab;
  const [attempt, retry] = useState(0);
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const reader = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    let current = true;
    if (supportsOutputPreview(file)) {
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
  useLayoutEffect(() => {
    if (text !== null && reader.current) reader.current.scrollTop = tab.scroll;
  }, [tab, text]);
  return (
    <>
      <div className="flex shrink-0 items-center gap-2 border-b px-3 py-2">
        <span className="min-w-0 flex-1 truncate text-xs" title={file.name}>
          {file.name}
        </span>
        <Button asChild variant="ghost" size="sm">
          <a href={file.href} download>
            <Download />
            下载原件
          </a>
        </Button>
      </div>
      <div
        ref={reader}
        tabIndex={0}
        aria-label="成果正文"
        className="min-h-0 flex-1 overflow-auto overscroll-contain p-4 text-sm"
        onScroll={(event) => {
          if (text !== null) tab.scroll = event.currentTarget.scrollTop;
        }}
      >
        {failed ? (
          <div role="alert">
            成果暂不可读取。{" "}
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
        ) : !supportsOutputPreview(file) ? (
          <p>可下载原件，使用对应应用查看。</p>
        ) : text === null ? (
          <p role="status">正在读取原成果…</p>
        ) : (
          <pre className="whitespace-pre-wrap break-words font-mono leading-relaxed">
            {text || "文件内容为空"}
          </pre>
        )}
      </div>
    </>
  );
}

export function OutputPreviewPanel({
  singlePane = false,
}: {
  singlePane?: boolean;
}) {
  const workspace = useOutputWorkspace();
  if (!workspace?.open) return null;
  const { tabs, selected, select, files, show, hide, closeTab, paneId } =
    workspace;
  const tab = tabs.find((item) => item.file.href === selected);
  return (
    <aside
      id={paneId}
      data-output-workspace=""
      aria-label="成果面板"
      tabIndex={-1}
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-background"
    >
      <Tabs
        value={selected}
        onValueChange={select}
        className="min-h-0 flex-1 gap-0"
      >
        <header className="flex min-h-11 shrink-0 items-center gap-1 border-b px-2">
          {singlePane && (
            <Button
              size="sm"
              variant="ghost"
              aria-label="收起面板，返回对话"
              onClick={hide}
            >
              <ArrowLeft /> 返回对话
            </Button>
          )}
          <TabsList
            aria-label="已打开的成果"
            variant="line"
            className="min-w-0 flex-1 justify-start overflow-x-auto overflow-y-hidden"
          >
            {tabs.map(({ file }) => (
              <Fragment key={file.href}>
                <TabsTrigger
                  value={file.href}
                  title={file.name}
                  className="min-w-12 max-w-44 flex-none"
                >
                  <span className="truncate">{file.name}</span>
                </TabsTrigger>
                {selected === file.href && (
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    title="关闭当前标签"
                    aria-label={"关闭标签 " + file.name}
                    onClick={closeTab}
                  >
                    <X />
                  </Button>
                )}
              </Fragment>
            ))}
            {selected === picker && (
              <TabsTrigger value={picker}>选择成果</TabsTrigger>
            )}
          </TabsList>
          {selected !== picker && (
            <Button
              size="icon-sm"
              variant="ghost"
              title="选择成果"
              aria-label="选择成果"
              onClick={() => {
                select(picker);
                workspace.focusPane();
              }}
            >
              <Plus />
            </Button>
          )}
          {!singlePane && (
            <Button
              size="icon-sm"
              variant="ghost"
              title="收起面板，返回对话"
              aria-label="收起面板，返回对话"
              onClick={hide}
            >
              <PanelRightClose />
            </Button>
          )}
        </header>
        <TabsContent
          key={selected}
          value={selected}
          className="flex min-h-0 flex-1 flex-col"
        >
          {tab ? (
            <OutputText tab={tab} />
          ) : (
            <div className="min-h-0 overflow-y-auto p-3">
              {files.length ? (
                files.map((file) => (
                  <Button
                    key={file.href}
                    variant="ghost"
                    className="flex w-full justify-start"
                    onClick={(event) => show(file, event.currentTarget)}
                  >
                    <FileText />
                    <span className="truncate">{file.name}</span>
                  </Button>
                ))
              ) : (
                <p className="p-2 text-sm text-muted-foreground">
                  当前已加载的消息中没有成果文件。
                </p>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </aside>
  );
}
