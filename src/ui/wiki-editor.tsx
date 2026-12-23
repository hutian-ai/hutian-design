import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type Ref,
  type FC,
} from "react";
import { Editor, useEditor } from "@lobehub/editor/react";
import {
  INSERT_CHECK_LIST_COMMAND,
  INSERT_CODEMIRROR_COMMAND,
  INSERT_COLLAPSIBLE_COMMAND,
  INSERT_HEADING_COMMAND,
  INSERT_LINK_COMMAND,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_QUOTE_COMMAND,
  INSERT_TABLE_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ReactAlertPlugin,
  ReactCodePlugin,
  ReactCodemirrorPlugin,
  ReactCollapsiblePlugin,
  ReactFootnotePlugin,
  ReactHRPlugin,
  ReactImagePlugin,
  ReactLinkPlugin,
  ReactListPlugin,
  ReactTablePlugin,
  ReactToolbarPlugin,
  HIDE_TOOLBAR_COMMAND,
} from "@lobehub/editor";
import { MotionProvider } from "@lobehub/ui";
import { motion } from "motion/react";
import { FORMAT_TEXT_COMMAND, REDO_COMMAND, UNDO_COMMAND } from "lexical";
import {
  Bold,
  Braces,
  CheckSquare,
  ChevronDown,
  Code,
  Heading2,
  Heading3,
  Italic,
  Ellipsis,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Table,
  Undo2,
  Type,
} from "lucide-react";
import type { WikiEditorData, WikiEditorNode } from "./wiki-reader.js";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { Popover, PopoverAnchor, PopoverContent } from "./popover.js";
import { useWikiTableAlignment } from "../hooks/use-wiki-table-alignment.js";

const emptyDocument = {
  root: {
    type: "root",
    version: 1,
    direction: null,
    format: "",
    indent: 0,
    children: [
      {
        type: "paragraph",
        version: 1,
        direction: null,
        format: "",
        indent: 0,
        children: [],
      },
    ],
  },
};

export type WikiEditorFeature =
  | "core"
  | "inlineCode"
  | "codeBlock"
  | "link"
  | "list"
  | "image"
  | "rule"
  | "table"
  | "collapsible"
  | "alert"
  | "footnote";
const tableLocale = {
  "table.align": "对齐方式",
  "table.alignCenter": "居中",
  "table.alignLeft": "左对齐",
  "table.alignRight": "右对齐",
  "table.autoFitWidth": "自动适应",
  "table.columnWidth": "列宽",
  "table.delete": "删除表格",
  "table.deleteColumn": "删除当前列",
  "table.deleteColumns": "删除 {{count}} 列",
  "table.deleteRow": "删除当前行",
  "table.deleteRows": "删除 {{count}} 行",
  "table.distributeWidth": "平均分配列宽",
  "table.gripColumn": "第 {{index}} 列",
  "table.gripRow": "第 {{index}} 行",
  "table.gripTable": "表格",
  "table.insertColumn": "插入列",
  "table.insertColumnLeft": "在左侧插入列",
  "table.insertColumnRight": "在右侧插入列",
  "table.insertRow": "插入行",
  "table.insertRowAbove": "在上方插入行",
  "table.insertRowBelow": "在下方插入行",
  "table.syncWidth": "同步到全部列",
};
const featurePlugins: Record<Exclude<WikiEditorFeature, "core">, FC> = {
  inlineCode: ReactCodePlugin,
  codeBlock: ReactCodemirrorPlugin,
  link: ReactLinkPlugin,
  list: ReactListPlugin,
  image: ReactImagePlugin,
  rule: ReactHRPlugin,
  table: () => <ReactTablePlugin locale={tableLocale} />,
  collapsible: ReactCollapsiblePlugin,
  alert: ReactAlertPlugin,
  footnote: ReactFootnotePlugin,
};
const allFeatures: WikiEditorFeature[] = [
  "core",
  ...(Object.keys(featurePlugins) as (keyof typeof featurePlugins)[]),
];

function hasContent(node: WikiEditorNode): boolean {
  if (node.type === "root" || node.type === "paragraph")
    return !!node.children?.some(hasContent);
  if (node.type === "text") return !!node.text?.trim();
  return !["linebreak", "tab", "cursor"].includes(node.type);
}

export interface WikiEditorHandle {
  read(): WikiEditorData | undefined;
  openTools(anchor?: HTMLElement): void;
}

export function WikiEditor({
  initialValue,
  disabled,
  onChange,
  editorRef,
  externalToolsTrigger = false,
  features = allFeatures,
}: {
  features?: readonly WikiEditorFeature[];
  externalToolsTrigger?: boolean;
  initialValue?: WikiEditorData;
  disabled?: boolean;
  onChange: (data: WikiEditorData, empty: boolean) => void;
  editorRef?: Ref<WikiEditorHandle>;
}) {
  const editor = useEditor();
  const plugins = useMemo(
    () =>
      features.flatMap((feature) =>
        feature === "core" ? [] : [featurePlugins[feature]],
      ),
    [features],
  );
  const [url, setUrl] = useState("");
  const [formatOpen, setFormatOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  useWikiTableAlignment(host);
  // Touch sends pointerleave on release. Keep Lobe's row/column grips
  // available for a second tap, then dismiss them on the next outside tap.
  useEffect(() => {
    const root = host.current;
    if (!root || disabled || !features.includes("table")) return;
    let touched: Element | undefined;
    function keepGrips(event: PointerEvent) {
      if (
        event.pointerType !== "touch" ||
        !(event.target instanceof Element) ||
        !event.target.matches(".editor_table_scrollable_wrapper")
      )
        return;
      touched = event.target;
      event.stopPropagation();
    }
    function dismiss(event: PointerEvent) {
      if (
        !touched ||
        (event.target instanceof Node && touched.contains(event.target))
      )
        return;
      touched.dispatchEvent(new PointerEvent("pointerleave"));
      touched = undefined;
    }
    root.addEventListener("pointerleave", keepGrips, true);
    document.addEventListener("pointerdown", dismiss, true);
    return () => {
      root.removeEventListener("pointerleave", keepGrips, true);
      document.removeEventListener("pointerdown", dismiss, true);
    };
  }, [disabled, features]);
  const virtualAnchor = useRef({ getBoundingClientRect: () => new DOMRect() });
  const savedSelection = useRef<ReturnType<typeof editor.getSelection>>(null);
  const rememberSelection = useCallback(() => {
    const selection = editor.getSelection();
    if (selection) savedSelection.current = selection;
  }, [editor]);
  const openTools = useCallback(
    (anchor?: HTMLElement) => {
      const root = editor.getRootElement();
      if (disabled || !root) return;
      rememberSelection();
      editor.dispatchCommand(HIDE_TOOLBAR_COMMAND, undefined);
      const range = window.getSelection();
      const rect =
        range?.rangeCount && root.contains(range.anchorNode)
          ? range.getRangeAt(0).getBoundingClientRect()
          : undefined;
      const fallback = host.current!.getBoundingClientRect();
      const button = anchor?.isConnected
        ? anchor.getBoundingClientRect()
        : undefined;
      const bounds = button?.width
        ? button
        : rect && rect.height && rect.bottom > 0 && rect.top < innerHeight
          ? rect
          : new DOMRect(
              Math.max(fallback.left, 0),
              Math.max(64, fallback.top),
              1,
              1,
            );
      virtualAnchor.current = { getBoundingClientRect: () => bounds };
      setUrl("");
      setLinkOpen(false);
      setFormatOpen(true);
    },
    [editor, disabled, rememberSelection],
  );
  async function applyFormat(run: () => void) {
    setFormatOpen(false);
    editor.focus();
    if (savedSelection.current)
      await editor.setSelection(savedSelection.current);
    run();
  }
  const initial = useMemo(
    () => (initialValue ? { ...initialValue, keepId: true } : emptyDocument),
    [initialValue],
  );
  const last = useRef(initialValue ? JSON.stringify(initialValue) : "");
  const saveChange = useRef(onChange);
  saveChange.current = onChange;

  const read = useCallback(
    () => editor.getDocument("json") as unknown as WikiEditorData | undefined,
    [editor],
  );
  useImperativeHandle(
    editorRef,
    () => ({
      openTools,
      read: () => {
        const data = read();
        return data?.root && hasContent(data.root) ? data : undefined;
      },
    }),
    [read, openTools],
  );
  const change = useCallback(() => {
    const data = read();
    if (!data?.root) return;
    const snapshot = JSON.stringify(data);
    if (last.current === snapshot) return;
    last.current = snapshot;
    saveChange.current(data, !hasContent(data.root));
  }, [read]);

  const quickFormats = [
    [
      "core",
      "粗体",
      Bold,
      () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold"),
    ],
    [
      "core",
      "斜体",
      Italic,
      () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic"),
    ],
  ] as const;
  const actions = [
    [
      "core",
      "二级标题",
      Heading2,
      () => editor.dispatchCommand(INSERT_HEADING_COMMAND, { tag: "h2" }),
    ],
    [
      "core",
      "三级标题",
      Heading3,
      () => editor.dispatchCommand(INSERT_HEADING_COMMAND, { tag: "h3" }),
    ],
    ...quickFormats,
    [
      "inlineCode",
      "行内代码",
      Code,
      () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "code"),
    ],
    [
      "list",
      "无序列表",
      List,
      () => editor.dispatchCommand(INSERT_UNORDERED_LIST_COMMAND, undefined),
    ],
    [
      "list",
      "有序列表",
      ListOrdered,
      () => editor.dispatchCommand(INSERT_ORDERED_LIST_COMMAND, undefined),
    ],
    [
      "list",
      "任务列表",
      CheckSquare,
      () => editor.dispatchCommand(INSERT_CHECK_LIST_COMMAND, undefined),
    ],
    [
      "core",
      "引用",
      Quote,
      () => editor.dispatchCommand(INSERT_QUOTE_COMMAND, undefined),
    ],
    [
      "codeBlock",
      "代码块",
      Braces,
      () => editor.dispatchCommand(INSERT_CODEMIRROR_COMMAND, undefined),
    ],
    [
      "table",
      "插入表格",
      Table,
      () =>
        editor.dispatchCommand(INSERT_TABLE_COMMAND, {
          rows: "3",
          columns: "3",
          includeHeaders: { rows: true, columns: false },
        }),
    ],
    [
      "collapsible",
      "插入折叠块",
      ChevronDown,
      () =>
        editor.dispatchCommand(INSERT_COLLAPSIBLE_COMMAND, {
          title: "折叠标题",
          collapsed: false,
        }),
    ],
    [
      "core",
      "撤销",
      Undo2,
      () => editor.dispatchCommand(UNDO_COMMAND, undefined),
    ],
    [
      "core",
      "重做",
      Redo2,
      () => editor.dispatchCommand(REDO_COMMAND, undefined),
    ],
  ] as const;
  return (
    <div ref={host} className="hutian-wiki-shell relative min-w-0">
      {!externalToolsTrigger && !disabled && (
        <Button
          aria-label="格式与插入"
          title="格式与插入"
          type="button"
          size="icon-xs"
          variant="ghost"
          className="hutian-wiki-format-trigger"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => openTools(e.currentTarget)}
        >
          <Type />
        </Button>
      )}
      <Popover open={formatOpen && !disabled} onOpenChange={setFormatOpen}>
        <PopoverAnchor virtualRef={virtualAnchor} />
        <PopoverContent
          aria-label="格式与插入"
          side="bottom"
          align="start"
          collisionPadding={12}
          className="w-auto max-w-[calc(100vw-24px)] p-2"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          {linkOpen ? (
            <form
              className="grid gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (!/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url)) return;
                void applyFormat(() =>
                  editor.dispatchCommand(INSERT_LINK_COMMAND, { url }),
                );
              }}
            >
              <Input
                autoFocus
                aria-label="链接地址"
                value={url}
                placeholder="https://"
                onChange={(e) => setUrl(e.target.value)}
              />
              <Button
                type="submit"
                size="sm"
                disabled={!/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url)}
              >
                插入链接
              </Button>
            </form>
          ) : (
            <div
              className="grid grid-cols-3 gap-0.5"
              role="group"
              aria-label="正文格式工具"
            >
              {actions
                .filter(([feature]) => features.includes(feature))
                .map(([, label, Icon, run]) => (
                  <Button
                    key={label}
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="justify-start text-xs"
                    onClick={() => void applyFormat(run)}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </Button>
                ))}
              {features.includes("link") && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="justify-start text-xs"
                  onClick={() => setLinkOpen(true)}
                >
                  <LinkIcon className="size-3.5" />
                  插入链接
                </Button>
              )}
            </div>
          )}
        </PopoverContent>
      </Popover>
      <div className="hutian-wiki-body hutian-wiki-edit" aria-label="资料正文">
        <MotionProvider motion={motion}>
          <Editor
            editor={editor}
            type="json"
            content={initial}
            plugins={plugins}
            editable={!disabled}
            debounceWait={0}
            onChange={change}
            enableHeadingFold={false}
            enableHeadingAnchor={false}
            placeholder="开始填写正文…"
          >
            {!disabled && !formatOpen && (
              <ReactToolbarPlugin className="hutian-wiki-text-tools">
                <div
                  role="toolbar"
                  aria-label="选中文字的格式"
                  className="flex items-center gap-0.5"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {quickFormats.map(([, label, Icon, run]) => (
                    <Button
                      key={label}
                      aria-label={label}
                      title={label}
                      tabIndex={-1}
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => run()}
                    >
                      <Icon />
                    </Button>
                  ))}
                  <Button
                    aria-label="更多格式"
                    title="更多格式"
                    tabIndex={-1}
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => openTools()}
                  >
                    <Ellipsis />
                  </Button>
                </div>
              </ReactToolbarPlugin>
            )}
          </Editor>
        </MotionProvider>
      </div>
    </div>
  );
}
