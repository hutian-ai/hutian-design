"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Tiptap, useEditor, useTiptap, useTiptapState } from "@tiptap/react";
import { Alert, AlertDescription } from "./alert";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { Spinner } from "./spinner";
import { Textarea } from "./textarea";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";
import {
  isKnowledgeLink,
  knowledgeEditorExtensions,
  knowledgeRichTextIssue,
  serializeKnowledgeRichText,
} from "../lib/knowledge-rich-text";

function EditorToolbar({ disabled }: { disabled: boolean }) {
  const { editor } = useTiptap();
  const active = useTiptapState(({ editor: current }) => ({
    heading: current.isActive("heading")
      ? String(current.getAttributes("heading").level)
      : "paragraph",
    bold: current.isActive("bold"),
    italic: current.isActive("italic"),
    strike: current.isActive("strike"),
    bullet: current.isActive("bulletList"),
    ordered: current.isActive("orderedList"),
    task: current.isActive("taskList"),
    quote: current.isActive("blockquote"),
    code: current.isActive("codeBlock"),
    table: current.isActive("table"),
    undo: current.can().undo(),
    redo: current.can().redo(),
  }));
  const [linkOpen, setLinkOpen] = useState(false);
  const [link, setLink] = useState("");
  const actions = [
    ["加粗", active.bold, () => editor.chain().focus().toggleBold().run()],
    ["斜体", active.italic, () => editor.chain().focus().toggleItalic().run()],
    [
      "删除线",
      active.strike,
      () => editor.chain().focus().toggleStrike().run(),
    ],
    [
      "无序列表",
      active.bullet,
      () => editor.chain().focus().toggleBulletList().run(),
    ],
    [
      "有序列表",
      active.ordered,
      () => editor.chain().focus().toggleOrderedList().run(),
    ],
    [
      "待办列表",
      active.task,
      () => editor.chain().focus().toggleTaskList().run(),
    ],
    [
      "引用",
      active.quote,
      () => editor.chain().focus().toggleBlockquote().run(),
    ],
    [
      "代码块",
      active.code,
      () => editor.chain().focus().toggleCodeBlock().run(),
    ],
  ] as const;
  return (
    <div
      aria-label="正文格式工具"
      className="flex flex-wrap items-center gap-1 border-b bg-muted/20 p-2"
    >
      <Select
        disabled={disabled}
        value={active.heading}
        onValueChange={(value) => {
          if (value === "paragraph")
            editor.chain().focus().setParagraph().run();
          else
            editor
              .chain()
              .focus()
              .setHeading({ level: Number(value) as 1 | 2 | 3 | 4 | 5 | 6 })
              .run();
        }}
      >
        <SelectTrigger aria-label="段落格式" size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectItem value="paragraph">正文</SelectItem>
            {[1, 2, 3, 4, 5, 6].map((level) => (
              <SelectItem key={level} value={String(level)}>
                标题 {level}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      {actions.map(([name, pressed, action]) => (
        <Button
          key={name}
          type="button"
          size="sm"
          variant={pressed ? "secondary" : "ghost"}
          aria-pressed={pressed}
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          onClick={action}
        >
          {name}
        </Button>
      ))}
      <Popover
        open={linkOpen && !disabled}
        onOpenChange={(open) => {
          setLinkOpen(open && !disabled);
          if (open) setLink(String(editor.getAttributes("link").href ?? ""));
        }}
      >
        <PopoverTrigger asChild>
          <Button type="button" size="sm" variant="ghost" disabled={disabled}>
            链接
          </Button>
        </PopoverTrigger>
        <PopoverContent className="flex flex-col gap-3" align="start">
          <Label htmlFor="knowledge-link-url">链接地址</Label>
          <Input
            id="knowledge-link-url"
            value={link}
            disabled={disabled}
            onChange={(event) => setLink(event.target.value)}
            placeholder="https:// 或相对路径"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              onClick={() => {
                if (disabled) return;
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .unsetLink()
                  .run();
                setLinkOpen(false);
              }}
            >
              移除链接
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={disabled || !isKnowledgeLink(link)}
              onClick={() => {
                if (disabled || !isKnowledgeLink(link)) return;
                editor
                  .chain()
                  .focus()
                  .extendMarkRange("link")
                  .setLink({ href: link.trim() })
                  .run();
                setLinkOpen(false);
              }}
            >
              应用链接
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={disabled || active.table}
        onClick={() =>
          editor
            .chain()
            .focus()
            .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
            .run()
        }
      >
        插入表格
      </Button>
      {active.table ? (
        <>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => editor.chain().focus().addRowAfter().run()}
          >
            增加行
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          >
            增加列
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => editor.chain().focus().deleteRow().run()}
          >
            删除行
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => editor.chain().focus().deleteColumn().run()}
          >
            删除列
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled}
            onClick={() => editor.chain().focus().deleteTable().run()}
          >
            删除表格
          </Button>
        </>
      ) : null}
      <div className="ml-auto flex gap-1">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={disabled || !active.undo}
          onClick={() => editor.chain().focus().undo().run()}
        >
          撤销
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          disabled={disabled || !active.redo}
          onClick={() => editor.chain().focus().redo().run()}
        >
          重做
        </Button>
      </div>
    </div>
  );
}

export function MarkdownEditor({
  id,
  value,
  onChange,
  disabled = false,
  readOnly = false,
  onValidationChange,
  maxLength = 60000,
}: {
  id: string;
  maxLength?: number;
  value: string;
  onChange: (text: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  onValidationChange?: (error: string | null) => void;
}) {
  const [mode, setMode] = useState("rich");
  const [richFailure, setRichFailure] = useState<{
    value: string;
    error: string;
  } | null>(null);
  const richError = richFailure?.value === value ? richFailure.error : null;
  const issue = useMemo(() => knowledgeRichTextIssue(value), [value]);
  const source = mode === "source" || Boolean(issue);
  const lastValue = useRef(value);
  const baseline = useRef<{ text: string; json: string } | null>(null);
  const editor = useEditor({
    extensions: knowledgeEditorExtensions,
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    content: issue ? "" : value,
    contentType: "markdown",
    editable: !disabled && !readOnly && !issue,
    editorProps: {
      attributes: {
        id: `${id}-rich`,
        role: "textbox",
        "aria-label": "正文",
        "aria-multiline": "true",
        class: "knowledge-tiptap min-h-[28rem] p-5 outline-none",
      },
    },
    onCreate: ({ editor: current }) => {
      baseline.current = {
        text: value,
        json: JSON.stringify(current.getJSON()),
      };
    },
    onUpdate: ({ editor: current }) => {
      try {
        const result = serializeKnowledgeRichText(current.getJSON());
        if (!result.valid) throw new Error("lossy_markdown");
        const next =
          baseline.current?.json === JSON.stringify(current.getJSON())
            ? baseline.current.text
            : result.text;
        setRichFailure(null);
        onValidationChange?.(null);
        lastValue.current = next;
        onChange(next);
      } catch {
        const error =
          "当前格式无法完整保存，草稿仍保留。请撤销最近的格式修改或调整内容后再保存。";
        setRichFailure({ value, error });
        onValidationChange?.(error);
      }
    },
  });
  useEffect(() => {
    editor?.setEditable(!disabled && !readOnly && !issue, false);
  }, [editor, disabled, readOnly, issue]);
  useEffect(() => {
    if (!editor || value === lastValue.current) return;
    lastValue.current = value;
    onValidationChange?.(null);
    if (issue) return;
    editor.commands.setContent(value, {
      contentType: "markdown",
      emitUpdate: false,
    });
    baseline.current = { text: value, json: JSON.stringify(editor.getJSON()) };
  }, [editor, value, issue, onValidationChange]);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Label htmlFor={source ? id : `${id}-rich`}>正文</Label>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={source ? "source" : "rich"}
          aria-label="正文编辑方式"
          onValueChange={(next) => {
            if (next) setMode(next);
          }}
        >
          <ToggleGroupItem value="rich" disabled={Boolean(issue)}>
            可视编辑
          </ToggleGroupItem>
          <ToggleGroupItem value="source" disabled={Boolean(richError)}>
            Markdown 源码
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      {issue ? (
        <Alert>
          <AlertDescription>
            正文包含{issue}，请使用 Markdown 源码编辑以完整保留内容。
          </AlertDescription>
        </Alert>
      ) : null}
      {richError ? (
        <Alert variant="destructive">
          <AlertDescription>{richError}</AlertDescription>
        </Alert>
      ) : null}
      <div
        hidden={source}
        className="min-w-0 overflow-hidden rounded-(--control-radius) border border-control-border bg-control-surface focus-within:border-ring focus-within:ring-2 focus-within:ring-control-focus"
      >
        {editor ? (
          <Tiptap editor={editor}>
            <EditorToolbar disabled={disabled || readOnly} />
            <Tiptap.Content className="min-w-0 text-sm leading-relaxed break-words [&_.tiptap_p]:my-3 [&_.tiptap_h1]:my-4 [&_.tiptap_h1]:text-xl [&_.tiptap_h2]:my-4 [&_.tiptap_h2]:text-lg [&_.tiptap_h3]:my-3 [&_.tiptap_h3]:font-semibold [&_.tiptap_h1]:font-semibold [&_.tiptap_h2]:font-semibold [&_.tiptap_ul]:my-3 [&_.tiptap_ul]:list-disc [&_.tiptap_ul]:pl-5 [&_.tiptap_ol]:my-3 [&_.tiptap_ol]:list-decimal [&_.tiptap_ol]:pl-5 [&_.tiptap_blockquote]:border-l-2 [&_.tiptap_blockquote]:pl-4 [&_.tiptap_blockquote]:text-muted-foreground [&_.tiptap_pre]:overflow-x-auto [&_.tiptap_pre]:rounded-md [&_.tiptap_pre]:bg-muted [&_.tiptap_pre]:p-3 [&_.tiptap_code]:font-mono [&_.tiptap_a]:text-primary [&_.tiptap_a]:underline [&_.tableWrapper]:my-3 [&_.tableWrapper]:overflow-x-auto [&_.tiptap_table]:w-full [&_.tiptap_table]:border-collapse [&_.tiptap_th]:border [&_.tiptap_th]:bg-muted [&_.tiptap_th]:p-2 [&_.tiptap_td]:border [&_.tiptap_td]:p-2 [&_.tiptap_.selectedCell]:bg-accent [&_.tiptap_ul[data-type=taskList]]:list-none [&_.tiptap_ul[data-type=taskList]]:pl-0 [&_.tiptap_li[data-type=taskItem]]:flex [&_.tiptap_li[data-type=taskItem]]:items-baseline [&_.tiptap_li[data-type=taskItem]]:gap-2 [&_.tiptap_li[data-type=taskItem]>div]:min-w-0" />
          </Tiptap>
        ) : (
          <p
            role="status"
            className="flex items-center gap-2 p-5 text-sm text-muted-foreground"
          >
            <Spinner />
            正在载入编辑器…
          </p>
        )}
      </div>
      <div hidden={!source}>
        <Textarea
          id={id}
          aria-label="正文 Markdown 源码"
          value={value}
          onChange={(event) => {
            setMode("source");
            onChange(event.target.value);
          }}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={maxLength}
          className="min-h-[28rem] resize-y font-mono text-sm leading-6"
        />
      </div>
      <p
        className={
          value.length > maxLength
            ? "text-sm text-destructive"
            : "text-xs text-muted-foreground"
        }
      >
        {value.length.toLocaleString()} / {maxLength.toLocaleString()} 字符
        {value.length > maxLength ? "，请缩短正文后保存。" : ""}
      </p>
    </div>
  );
}
