import StarterKit from "@tiptap/starter-kit";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import {
  Table,
  TableCell,
  TableHeader,
  TableRow,
} from "@tiptap/extension-table";
import { Markdown, MarkdownManager } from "@tiptap/markdown";
import { getSchema, type JSONContent } from "@tiptap/core";

// Markdown table delimiters must be escaped even when the cell text already ends in backslashes.
const MarkdownTable = Table.extend({
  renderMarkdown(node, helpers, context) {
    return Table.config.renderMarkdown!(
      node,
      {
        ...helpers,
        renderChildren: (...args) =>
          helpers
            .renderChildren(...args)
            .replace(
              /(\\*)\|/gu,
              (_match, slashes: string) =>
                `${slashes}${slashes.length % 2 === 0 ? "\\" : ""}|`,
            ),
      },
      context,
    );
  },
});

export const knowledgeEditorExtensions = [
  StarterKit.configure({
    underline: false,
    trailingNode: false,
    link: { openOnClick: false, autolink: false, linkOnPaste: false },
  }),
  TaskList,
  TaskItem.configure({ nested: true }),
  MarkdownTable.configure({ renderWrapper: true }),
  TableRow,
  TableCell.extend({ content: "paragraph" }),
  TableHeader.extend({ content: "paragraph" }),
  Markdown,
];

const markdown = new MarkdownManager({ extensions: knowledgeEditorExtensions });
const schema = getSchema(knowledgeEditorExtensions);

export function serializeKnowledgeRichText(document: JSONContent): {
  text: string;
  valid: boolean;
} {
  const original = schema.nodeFromJSON(document);
  original.check();
  const text = markdown.serialize(document);
  if (!text.trim()) return { text, valid: true };
  const restored = schema.nodeFromJSON(markdown.parse(text));
  restored.check();
  return { text, valid: original.eq(restored) };
}

export function knowledgeRichTextIssue(text: string): string | null {
  if (!text.trim()) return null;
  const tokens = markdown.instance.lexer(text);
  let issue: string | null =
    /^---\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)(?:\r?\n|$)/u.test(text)
      ? "文档元数据"
      : null;
  if (Object.keys(tokens.links ?? {}).some((key) => key.startsWith("^")))
    issue ??= "脚注";
  markdown.instance.walkTokens(tokens, (token) => {
    if (token.type === "image") issue ??= "图片标记";
    if (token.type === "html") issue ??= "HTML 内容";
    if (
      (token.type === "text" || token.type === "link") &&
      /\[\^[^\]\r\n]+\]/u.test(token.raw)
    )
      issue ??= "脚注";
  });
  if (!issue) {
    try {
      if (!serializeKnowledgeRichText(markdown.parse(text)).valid)
        issue = "无法完整转换的格式";
    } catch {
      issue = "无法完整转换的格式";
    }
  }
  return issue;
}

export function isKnowledgeLink(value: string): boolean {
  const href = value.trim();
  return (
    Boolean(href) &&
    ![...href].some((char) => char <= " " || char === "\u007f") &&
    (!/^[a-z][a-z\d+.-]*:/iu.test(href) ||
      /^https?:\/\//iu.test(href) ||
      /^mailto:/iu.test(href))
  );
}
