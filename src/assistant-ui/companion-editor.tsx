// Adapted from Cindy v0.1.218 (Copyright 2026 XD Inc., Apache-2.0).
// Retain the editor's plain-text wire format for assistant-ui and its draft store.
import { useEffect, useRef, useState, type RefObject } from "react";
import type { Unstable_DirectiveFormatter } from "@assistant-ui/react";
import {
  $createDirectiveNode,
  $isDirectiveNode,
  type DirectiveChipProps,
} from "@assistant-ui/react-lexical";
import {
  $getRoot,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  $isTextNode,
  $createRangeSelection,
  $setSelection,
  getNearestEditorFromDOMNode,
  UNDO_COMMAND,
  REDO_COMMAND,
  HISTORY_PUSH_TAG,
  type PointType,
  type LexicalEditor,
} from "composer-lexical";
import { FileText, X } from "lucide-react";
import { Button } from "../ui/button.js";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog.js";
import { listChange, type ComposerChange } from "./companion-list.js";
import { ComposerVim } from "./companion-vim.js";

export const LONG_PASTE_LINE_THRESHOLD = 24;
export const LONG_PASTE_CHAR_THRESHOLD = 4_000;
export const LONG_PASTE_MAX_CHARS = 2_000_000;

export function isLongPasteText(text: string): boolean {
  if (text.length > LONG_PASTE_MAX_CHARS) return false;
  if (text.length >= LONG_PASTE_CHAR_THRESHOLD) return true;
  let lines = 1;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10 && ++lines >= LONG_PASTE_LINE_THRESHOLD)
      return true;
  }
  return false;
}

export function countPasteLines(text: string): number {
  let lines = 1;
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) lines++;
  }
  return lines;
}

const blockType = "pasted-text";

export function isComposerControl(target: EventTarget | null) {
  return (
    target instanceof Element &&
    !!target.closest(
      'button, input, textarea, select, [contenteditable="false"]',
    )
  );
}

function editorFor(input: HTMLElement) {
  const root = input.matches(".aui-lexical-input")
    ? input
    : input.querySelector<HTMLElement>(".aui-lexical-input");
  return root ? getNearestEditorFromDOMNode(root) : null;
}

// Mirror SyncPlugin's one newline per paragraph, *not* the browser's visible
// text: a paste or a mention may render as one label but serialize to many lines.
function $snapshot(selection = $getSelection()) {
  let text = "";
  const atoms = new Map<number, number>();
  const anchor = $isRangeSelection(selection) ? selection.anchor : null;
  const focus = $isRangeSelection(selection) ? selection.focus : null;
  let from: number | undefined, to: number | undefined;
  for (const [index, paragraph] of $getRoot().getChildren().entries()) {
    if (!$isElementNode(paragraph)) continue;
    if (index) text += "\n";
    const children = paragraph.getChildren();
    for (let i = 0; i <= children.length; i++) {
      if (anchor?.key === paragraph.getKey() && anchor.offset === i)
        from = text.length;
      if (focus?.key === paragraph.getKey() && focus.offset === i)
        to = text.length;
      const item = children[i];
      if (!item) break;
      if (anchor?.key === item.getKey()) from = text.length + anchor.offset;
      if (focus?.key === item.getKey()) to = text.length + focus.offset;
      const start = text.length;
      text += item.getTextContent();
      if ($isDirectiveNode(item)) atoms.set(start, text.length);
    }
  }
  return { text, atoms, from, to };
}

function $pointAt(point: PointType, offset: number) {
  for (const paragraph of $getRoot().getChildren()) {
    if (!$isElementNode(paragraph)) continue;
    const children = paragraph.getChildren();
    for (const [i, item] of children.entries()) {
      const size = item.getTextContent().length;
      if ($isTextNode(item) && offset <= size) {
        point.set(item.getKey(), offset, "text");
        return true;
      }
      if (offset === 0) {
        point.set(paragraph.getKey(), i, "element");
        return true;
      }
      // Never split a serialized directive or a paste when replacing a query.
      if (offset < size) return false;
      offset -= size;
    }
    if (offset === 0) {
      point.set(paragraph.getKey(), children.length, "element");
      return true;
    }
    offset--;
  }
  return false;
}

function $select(from: number, to: number) {
  if (from < 0 || to < from) return;
  const s = $createRangeSelection();
  if (!$pointAt(s.anchor, from) || !$pointAt(s.focus, to)) return;
  $setSelection(s);
  return s;
}

function $apply({ from, to, value, caret }: ComposerChange) {
  const selection = $select(from, to);
  if (!selection) return false;
  if (value) selection.insertRawText(value);
  else if (from !== to) selection.removeText();
  if (caret !== undefined) $select(caret, caret);
  return true;
}

export function composerOffset(input: HTMLElement, range?: Range) {
  return editorFor(input)
    ?.getEditorState()
    .read(() => {
      const point = range ? $createRangeSelection() : undefined;
      if (range && point) point.applyDOMRange(range);
      const { from, to } = $snapshot(point);
      return from === to ? from : undefined;
    });
}

const formatters = new WeakMap<LexicalEditor, Unstable_DirectiveFormatter>();

// Use the same lossless representation for replacement, paste, history and
// assistant-ui's external draft sync. Do not turn arbitrary text into a command.
function $insertReferences(editor: LexicalEditor, value: string) {
  const formatter = formatters.get(editor);
  const segments = formatter?.parse(value);
  const selection = $getSelection();
  if (
    !formatter ||
    !$isRangeSelection(selection) ||
    !segments?.some(
      (part) => part.kind === "mention" && part.type.startsWith("ref-"),
    )
  )
    return false;
  for (const part of segments) {
    const s = $getSelection();
    if (!$isRangeSelection(s)) break;
    if (part.kind === "text") {
      if (part.text) s.insertRawText(part.text);
    } else {
      const source = formatter.serialize({ ...part });
      if (!part.type.startsWith("ref-")) s.insertRawText(source);
      else {
        const chip = $createDirectiveNode({ ...part }, source);
        s.insertNodes([chip]);
        chip.selectNext(0, 0);
      }
    }
  }
  return true;
}

export function replaceComposerRange(
  input: HTMLElement,
  source: string,
  start: number,
  end: number,
  value: string,
) {
  const editor = editorFor(input);
  if (!editor?.isEditable() || editor.isComposing()) return false;
  let changed = false;
  editor.update(
    () => {
      if ($snapshot().text !== source) return;
      const s = $select(start, end);
      if (!s) return;
      if (value) {
        if (!$insertReferences(editor, value)) s.insertRawText(value);
      } else if (start !== end) s.removeText();
      changed = true;
    },
    { discrete: true, tag: HISTORY_PUSH_TAG },
  );
  return changed;
}

function $block(text: string) {
  const lines = countPasteLines(text);
  return $createDirectiveNode(
    {
      id: crypto.randomUUID(),
      type: blockType,
      label:
        lines > 1
          ? "粘贴文本 · " + lines + " 行"
          : "粘贴文本 · " + text.length + " 字",
    },
    text,
  );
}

function $findBlock(id: string) {
  for (const parent of $getRoot().getChildren()) {
    if (!$isElementNode(parent)) continue;
    for (const node of parent.getChildren()) {
      if (!$isDirectiveNode(node)) continue;
      const item = node.getDirectiveItem();
      if (item.id === id && item.type === blockType) return node;
    }
  }
}

// The source stays in the Lexical node, never in HTML or a placeholder ID.
export function PasteChip({ directiveId, label }: DirectiveChipProps) {
  const self = useRef<HTMLSpanElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [draft, setDraft] = useState<string>();
  function edit() {
    const editor = self.current && getNearestEditorFromDOMNode(self.current);
    if (!editor?.isEditable()) return;
    // Saving can replace the chip and unmount this component.
    returnFocus.current = editor.getRootElement();
    setDraft(
      editor
        .getEditorState()
        .read(() => $findBlock(directiveId)?.getTextContent()),
    );
  }
  function change(text: string) {
    const editor = self.current && getNearestEditorFromDOMNode(self.current);
    if (!editor?.isEditable()) return;
    editor.update(
      () => {
        const node = $findBlock(directiveId);
        if (!node) return;
        if (isLongPasteText(text)) {
          const replacement = $block(text);
          node.replace(replacement);
          replacement.selectNext(0, 0);
        } else {
          const parent = node.getParentOrThrow();
          const i = node.getIndexWithinParent();
          node.remove();
          const s = parent.select(i, i);
          if (text) s.insertRawText(text);
        }
      },
      { tag: HISTORY_PUSH_TAG, discrete: true },
    );
    setDraft(undefined);
  }
  return (
    <span
      ref={self}
      data-paste-block=""
      contentEditable={false}
      className="inline-flex max-w-full select-none items-center gap-1 rounded-full border bg-muted align-middle text-xs text-foreground"
    >
      <button
        type="button"
        className="inline-flex min-w-0 items-center gap-1.5 rounded-full py-1 pl-2.5 hover:text-primary"
        onMouseDown={(e) => e.preventDefault()}
        onClick={edit}
        title="查看和编辑粘贴的文本"
      >
        <FileText className="size-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </button>
      <button
        type="button"
        aria-label="删除粘贴的文本"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => change("")}
        className="mr-0.5 rounded-full p-1 hover:bg-background"
      >
        <X className="size-3.5" />
      </button>
      {draft !== undefined && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setDraft(undefined);
          }}
        >
          <DialogContent
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              returnFocus.current?.focus({ preventScroll: true });
            }}
            onPointerDownOutside={(e) => e.preventDefault()}
            onKeyDown={(e) => e.stopPropagation()}
            onPaste={(e) => e.stopPropagation()}
          >
            <DialogTitle>编辑粘贴的文本</DialogTitle>
            <DialogDescription>
              保存后，这段文字会随消息一起发出。
            </DialogDescription>
            <textarea
              className="h-[min(46dvh,24rem)] min-h-24 resize-y rounded-lg border bg-transparent p-3 text-sm"
              aria-label="粘贴的文本"
              value={draft}
              onChange={(e) => setDraft(e.currentTarget.value)}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDraft(undefined)}
              >
                取消
              </Button>
              <Button type="button" onClick={() => change(draft)}>
                {draft ? "保存" : "删除文本"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </span>
  );
}

function handlePaste(event: ClipboardEvent, editor: LexicalEditor) {
  const data = event.clipboardData;
  if (
    !data ||
    event.defaultPrevented ||
    data.files.length ||
    !editor.isEditable() ||
    editor.isComposing()
  )
    return;
  const value = data.getData("text/plain");
  if (!isLongPasteText(value)) {
    if (value && formatters.has(editor))
      editor.update(
        () => {
          if ($insertReferences(editor, value)) {
            event.preventDefault();
            event.stopPropagation();
          }
        },
        { tag: HISTORY_PUSH_TAG, discrete: true },
      );
    return;
  }
  editor.update(
    () => {
      const s = $getSelection();
      if (!$isRangeSelection(s)) return;
      event.preventDefault();
      event.stopPropagation();
      const chip = $block(value);
      s.insertNodes([chip]);
      chip.selectNext(0, 0);
    },
    { tag: HISTORY_PUSH_TAG, discrete: true },
  );
}

type SendShortcut = (event: KeyboardEvent, text: string) => boolean;
function handleKeyboard(
  e: KeyboardEvent,
  editor: LexicalEditor,
  vim: ComposerVim | undefined,
  isSend?: SendShortcut,
) {
  if (
    e.defaultPrevented ||
    e.isComposing ||
    e.keyCode === 229 ||
    !editor.isEditable() ||
    editor.isComposing()
  )
    return;
  const listKey =
    ["Tab", "Enter", "Backspace"].includes(e.key) &&
    !e.ctrlKey &&
    !e.metaKey &&
    (e.key === "Enter" || !e.altKey);
  if (!listKey && !vim?.normal && !(vim && e.key === "Escape")) return;
  const { text, atoms, from, to } = editor.getEditorState().read($snapshot);
  if (from === undefined || to === undefined) return;
  let command = vim?.handle(e, text, atoms, to);
  if (!command && listKey) {
    if (
      e.key === "Enter" &&
      !e.shiftKey &&
      !e.altKey &&
      (!isSend || isSend(e, text))
    )
      return;
    // Treat pasted newlines like opaque inline content when parsing a list.
    let plain = text;
    for (const [a, b] of [...atoms].reverse())
      plain = plain.slice(0, a) + "\ufffc".repeat(b - a) + plain.slice(b);
    command = listChange(
      plain,
      Math.min(from, to),
      Math.max(from, to),
      e.key,
      e.shiftKey,
    );
  }
  if (!command) return;
  e.preventDefault();
  e.stopPropagation();
  if (command === "scroll-up" || command === "scroll-down") {
    // Cindy vimiumHints.ts uses a 96px step. Only scroll this conversation.
    editor
      .getRootElement()
      ?.closest('[data-slot="aui_thread-viewport"]')
      ?.scrollBy(0, command === "scroll-down" ? 96 : -96);
    return;
  }
  if (command === "undo" || command === "redo")
    editor.dispatchCommand(
      command === "undo" ? UNDO_COMMAND : REDO_COMMAND,
      undefined,
    );
  else if (command !== "handled") {
    const op = command;
    editor.update(
      () => {
        $apply(op);
      },
      {
        discrete: true,
        tag: op.value || op.from !== op.to ? HISTORY_PUSH_TAG : undefined,
      },
    );
  }
}

export function CompanionEditor({
  input,
  scope,
  isSend,
  formatter,
}: {
  formatter?: Unstable_DirectiveFormatter | undefined;
  input: RefObject<HTMLDivElement | null>;
  scope: string;
  isSend?: SendShortcut;
}) {
  const [status, show] = useState("");
  const latest = useRef(isSend);
  latest.current = isSend;
  useEffect(() => {
    const box = input.current;
    const root = box?.querySelector<HTMLElement>(".aui-lexical-input");
    const shell = root?.closest<HTMLElement>(
      '[data-slot="aui_composer-shell"]',
    );
    if (!box || !root || !shell) return;
    const active = editorFor(root);
    if (active && formatter) formatters.set(active, formatter);
    const key = "hutian:composer-vim:" + scope;
    let vim: ComposerVim | undefined;
    const render = () =>
      show(vim ? (vim.normal ? "普通 " + vim.pending : "插入") : "");
    try {
      if (localStorage.getItem(key) === "on") vim = new ComposerVim();
    } catch {
      /* Preferences are optional. */
    }
    render();
    const toggle = () => {
      vim = vim ? undefined : new ComposerVim();
      try {
        if (vim) localStorage.setItem(key, "on");
        else localStorage.removeItem(key);
      } catch {
        /* Session-only fallback. */
      }
      render();
      root.focus({ preventScroll: true });
    };
    const keyDown = (event: KeyboardEvent) => {
      if (
        !(event.target instanceof Node) ||
        !root.contains(event.target) ||
        isComposerControl(event.target)
      )
        return;
      // Let the active mention/command menu handle its own navigation first.
      if (
        (shell.hasAttribute("data-dm-menu-open") ||
          root.getAttribute("aria-expanded") === "true") &&
        !event.shiftKey &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        ["Tab", "Enter", "ArrowUp", "ArrowDown", "Escape"].includes(event.key)
      )
        return;
      const editor = editorFor(root);
      if (editor) handleKeyboard(event, editor, vim, latest.current);
      if (vim) render();
    };
    const paste = (event: ClipboardEvent) => {
      if (isComposerControl(event.target)) return;
      const editor = editorFor(root);
      if (editor) handlePaste(event, editor);
    };
    // Capture before Shift+Tab can be consumed by the permission button.
    box.ownerDocument.addEventListener("keydown", keyDown, true);
    root.addEventListener("paste", paste, true);
    shell.addEventListener("hutian:toggle-composer-vim", toggle);
    return () => {
      box.ownerDocument.removeEventListener("keydown", keyDown, true);
      root.removeEventListener("paste", paste, true);
      shell.removeEventListener("hutian:toggle-composer-vim", toggle);
      if (active) formatters.delete(active);
    };
  }, [input, scope, formatter]);
  return status ? (
    <button
      type="button"
      className="mx-2 w-fit rounded-md border px-1.5 py-0.5 font-mono text-xs text-muted-foreground hover:bg-muted"
      aria-label="关闭 Vim 模式"
      title="Esc 进入普通模式，i 回到插入模式。点击关闭 Vim。"
      onClick={() =>
        input.current
          ?.closest('[data-slot="aui_composer-shell"]')
          ?.dispatchEvent(new Event("hutian:toggle-composer-vim"))
      }
    >
      Vim · {status}
    </button>
  ) : null;
}
