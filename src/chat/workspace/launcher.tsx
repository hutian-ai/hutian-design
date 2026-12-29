// Adapted for Hutian from zai-org/ZCode 82a618d, new-tab-launcher (Apache-2.0). See THIRD_PARTY_NOTICES.md.
import { useId, useRef, useState, useLayoutEffect } from "react";
import {
  ArrowUpRight,
  FileText,
  FolderOpen,
  Globe,
  List,
  MessageSquarePlus,
  Paperclip,
  Search,
  SquareTerminal,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { Button } from "../../ui/button.js";
import { Popover, PopoverAnchor, PopoverContent } from "../../ui/popover.js";
import { filesTab, summaryTab, type WorkspaceTab } from "./tabs.js";
import type { ExecutionOutput } from "../types.js";

function resolveWebUrl(input: string, allowBareDomain = true): string | null {
  const value = input.trim();
  if (!value || /\s/.test(value) || /^[a-z]:[\\/]/i.test(value)) return null;
  const explicit = /^https?:\/\//i.test(value);
  const local =
    /^(localhost|127(?:\.\d{1,3}){3}|0\.0\.0\.0|\[::1\])(?=[:/?#]|$)/i.test(
      value,
    );
  if (
    !explicit &&
    !local &&
    (!allowBareDomain ||
      !/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?=[:/?#]|$)/i.test(value))
  )
    return null;
  try {
    const url = new URL(
      explicit ? value : `${local ? "http" : "https"}://${value}`,
    );
    return url.hostname &&
      !url.username &&
      !url.password &&
      ["http:", "https:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

type Props = {
  files: ExecutionOutput[];
  sources: ExecutionOutput[];
  show: (file: ExecutionOutput) => void;
  people?: WorkspaceTab;
  startChat?: (trigger: HTMLElement) => void;
  openTerminal?: () => void;
  openBrowser?: (url?: string) => void;
  activate: (tab: WorkspaceTab) => void;
};
function FileSearch({
  openBrowser,
  files,
  sources,
  show,
}: Pick<Props, "files" | "sources" | "show" | "openBrowser">) {
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [value, setValue] = useState("");
  const [selected, select] = useState(0);
  const [visible, setVisible] = useState(false);
  const query = value.trim();
  const direct = resolveWebUrl(query, false);
  const hits =
    !query || direct
      ? []
      : [
          ...new Map(
            [...files, ...sources]
              .filter((f) =>
                f.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
              )
              .map((f) => [f.href, f]),
          ).values(),
        ];
  const url = direct ?? (!hits.length ? resolveWebUrl(query) : null);
  const results = url
    ? [
        {
          id: url,
          icon: ArrowUpRight,
          name: openBrowser ? "在内置浏览器中打开" : "在浏览器中打开",
          detail: url,
          open: () =>
            openBrowser
              ? openBrowser(url)
              : window.open(url, "_blank", "noopener,noreferrer"),
        },
      ]
    : hits.map((f) => {
        const attached = sources.includes(f);
        return {
          id: f.href,
          icon: attached ? Paperclip : FileText,
          name: f.name,
          detail: attached ? "附件" : "输出内容",
          open: () => show(f),
        };
      });
  const index = Math.max(0, Math.min(selected, results.length - 1));
  const open = visible && !!query;
  function choose(i: number) {
    if (!results[i]) return;
    setVisible(false);
    results[i].open();
  }
  useLayoutEffect(() => {
    if (open)
      document
        .getElementById(listId + "-" + index)
        ?.scrollIntoView({ block: "nearest" });
  }, [open, index, listId]);
  return (
    <Popover open={open} onOpenChange={setVisible}>
      <PopoverAnchor asChild>
        <div className="workspace-file-search">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="search"
            data-workspace-search=""
            role="combobox"
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={open ? listId : undefined}
            aria-activedescendant={
              open && results.length ? listId + "-" + index : undefined
            }
            ref={input}
            value={value}
            aria-label="搜索文件或输入网址"
            placeholder="搜索文件或输入网址"
            className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
            onChange={(e) => {
              setValue(e.target.value);
              select(0);
              setVisible(true);
            }}
            onFocus={() => setVisible(true)}
            onClick={() => setVisible(true)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === "Escape" && open) {
                e.preventDefault();
                e.stopPropagation();
                setVisible(false);
              }
              if (!query) return;
              if (e.key === "Enter") {
                e.preventDefault();
                if (open) choose(index);
                else setVisible(true);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                setVisible(true);
                if (results.length)
                  select(
                    (index +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      results.length) %
                      results.length,
                  );
              }
            }}
          />
        </div>
      </PopoverAnchor>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) rounded-xl p-1.5 shadow-lg"
        collisionPadding={8}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => {
          if (input.current?.parentElement?.contains(e.target as Node))
            e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          e.preventDefault();
          if (!e.isComposing) setVisible(false);
        }}
      >
        <div
          id={listId}
          role="listbox"
          aria-label="搜索结果"
          className="max-h-80 overflow-auto"
        >
          {results.map(({ id, icon: Icon, name, detail }, i) => (
            <div
              key={id}
              role="option"
              id={listId + "-" + i}
              aria-selected={index === i}
              title={name + " · " + detail}
              className="flex min-w-0 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm aria-selected:bg-accent"
              onMouseMove={() => select(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              <Icon className="size-4 shrink-0 text-muted-foreground" />
              <span className="max-w-[70%] shrink-0 truncate">{name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {detail}
              </span>
            </div>
          ))}
        </div>
        {!results.length && (
          <p className="px-3 py-2 text-sm text-muted-foreground" role="status">
            本次对话中没有匹配的文件
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}

function Tool({
  icon: Icon,
  label,
  description,
  run,
}: {
  icon: LucideIcon;
  label: string;
  description: string;
  run: (trigger: HTMLElement) => void;
}) {
  return (
    <Button
      type="button"
      aria-label={label}
      variant="ghost"
      onClick={(e) => run(e.currentTarget)}
    >
      <span className="workspace-tool-icon">
        <Icon />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-semibold">{label}</span>
        <span
          title={description}
          className="mt-0.5 block truncate text-xs font-normal text-muted-foreground"
        >
          {description}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs text-secondary-foreground"
      >
        打开
      </span>
    </Button>
  );
}

export function WorkspaceLauncher({
  people,
  startChat,
  activate,
  ...props
}: Props) {
  const profile = people?.kind === "profile";
  return (
    <div data-workspace-reader="" className="workspace-launcher">
      <div className="mx-auto max-w-3xl">
        <FileSearch {...props} />
        <h3 className="mb-2 mt-6 pl-2 text-[15px] font-semibold">打开</h3>
        <div className="workspace-launch-grid">
          {props.openBrowser && (
            <Tool
              icon={Globe}
              label="内置浏览器"
              description="打开网页或查看书签"
              run={() => props.openBrowser?.()}
            />
          )}
          {props.openTerminal && (
            <Tool
              icon={SquareTerminal}
              label="终端"
              description="在当前成员的工作目录中打开"
              run={props.openTerminal}
            />
          )}
          {startChat && (
            <Tool
              icon={MessageSquarePlus}
              label="侧边聊天"
              description="单独开一个聊天，继续追问"
              run={startChat}
            />
          )}
          {people && (
            <Tool
              icon={profile ? UserRound : UsersRound}
              label={profile ? "个人资料" : "会话成员"}
              description={
                profile
                  ? "查看" + people.title + "的资料和运行环境"
                  : "查看参与成员和个人资料"
              }
              run={() => activate(people)}
            />
          )}
          <Tool
            icon={List}
            label="会话摘要"
            description={
              startChat ? "查看成员、文件和之前的侧聊" : "查看成员和相关文件"
            }
            run={() => activate(summaryTab)}
          />
          <Tool
            icon={FolderOpen}
            label="文件"
            description="浏览本次对话的输出和附件"
            run={() => activate(filesTab)}
          />
        </div>
      </div>
    </div>
  );
}
