"use client";

import {
  Children,
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, FileText, X } from "lucide-react";
import type { ToolStep } from "../beautiful-ui/tool-chips.js";

// Only link a complete quote attributed to an identified successful receipt.
// Neither numbers alone nor the model's own result constitute source text.
function collectEvidence(steps: ToolStep[]) {
  const rows = steps.flatMap((step) => {
    const receipt = step.auxiliary?.receipt;
    if (!step.reviewReceiptId || step.status !== "complete" || !receipt)
      return [];
    return (receipt.evidence ?? []).flatMap(({ quote, line }) => {
      if (!quote.trim() || !Number.isSafeInteger(line) || line < 1) return [];
      const text = quote.trim().replace(/[。！？；.!?;]+$/u, "");
      return [
        {
          id: JSON.stringify([step.reviewReceiptId, line, quote]),
          text,
          quote,
          line,
          title: receipt.title || step.auxiliary!.title || step.auxiliary!.task,
          source: receipt.source,
          channel: [
            step.service,
            receipt.transportLabel,
            receipt.provider,
            receipt.modelLabel || receipt.model,
          ]
            .filter(Boolean)
            .join(" → "),
        },
      ];
    });
  });
  const unique = [...new Map(rows.map((row) => [row.id, row])).values()];
  const byText = new Map<string, number>();
  for (const { text } of unique) byText.set(text, (byText.get(text) ?? 0) + 1);
  return unique.map((row, index) => ({
    ...row,
    number: index + 1,
    link:
      byText.get(row.text) === 1 &&
      row.text.length >= 6 &&
      /\p{L}/u.test(row.text),
  }));
}

type Quote = ReturnType<typeof collectEvidence>[number];
const Evidence = createContext<{
  quotes: Quote[];
  active?: string;
  panel: string;
  toggle: (row: Quote, button: HTMLButtonElement) => void;
} | null>(null);

export function WithoutEvidence({ children }: { children: ReactNode }) {
  return <Evidence.Provider value={null}>{children}</Evidence.Provider>;
}

// Operate on rendered text nodes only. The stored message, Markdown syntax,
// user selections, link destinations and copied answer stay unchanged.
export function EvidenceText({ children }: { children: ReactNode }) {
  const context = useContext(Evidence);
  if (!context) return children;
  return Children.map(children, (text) => {
    if (typeof text !== "string") return text;
    const ranges: { start: number; end: number; row: Quote }[] = [];
    for (const row of context.quotes) {
      if (!row.link) continue;
      const start = text.indexOf(row.text);
      if (start < 0) continue;
      const end = start + row.text.length;
      // Avoid partial values such as 20 in -20, 20.5 or 20%.
      if (
        /(?:\w\w|[+−-]\d|\d[.,]\d)$/.test(
          text.slice(Math.max(0, start - 2), start + 1),
        ) ||
        /^(?:\w\w|\d[%％]|\d[.,]\d)/.test(text.slice(end - 1, end + 2))
      )
        continue;
      ranges.push({ start, end, row });
    }
    if (!ranges.length) return text;
    ranges.sort((a, b) => a.start - b.start || b.end - a.end);
    const parts: ReactNode[] = [];
    let cursor = 0;
    for (const { start, end, row } of ranges) {
      if (start < cursor) continue;
      parts.push(text.slice(cursor, start));
      parts.push(
        <button
          type="button"
          key={row.id}
          data-flow="citation"
          data-number={row.number}
          aria-expanded={context.active === row.id}
          aria-controls={context.active ? context.panel : undefined}
          aria-label={row.text + "，查看原文 " + row.number}
          onClick={(e) => {
            if (e.detail && window.getSelection()?.isCollapsed === false)
              return;
            context.toggle(row, e.currentTarget);
          }}
        >
          {row.text}
        </button>,
      );
      cursor = end;
    }
    parts.push(text.slice(cursor));
    return parts;
  });
}

export function AnswerEvidence({
  steps,
  children,
}: {
  steps: ToolStep[];
  children: ReactNode;
}) {
  const quotes = useMemo(() => collectEvidence(steps), [steps]);
  const panel = useId();
  const [id, setId] = useState<string>();
  const opener = useRef<HTMLButtonElement>(null);
  const detail = useRef<HTMLDivElement>(null);
  const row = quotes.find((q) => q.id === id);
  useEffect(() => {
    if (id && detail.current) {
      detail.current.scrollIntoView({ block: "nearest" });
      if (!detail.current.contains(document.activeElement))
        detail.current.focus({ preventScroll: true });
    }
  }, [id]);
  if (!quotes.length) return children;
  const close = () => {
    setId(undefined);
    opener.current?.focus();
  };
  const toggle = (quote: Quote, button: HTMLButtonElement) => {
    opener.current = button;
    setId(quote.id === id ? undefined : quote.id);
  };
  return (
    <Evidence.Provider value={{ quotes, active: row?.id, panel, toggle }}>
      {children}
      <button
        type="button"
        data-flow="sources"
        aria-expanded={!!row}
        onClick={(e) => (row ? close() : toggle(quotes[0]!, e.currentTarget))}
      >
        <FileText />
        原文摘录 · {quotes.length}
        <ChevronRight className="flow-chevron" />
      </button>
      {row && (
        <div
          ref={detail}
          role="region"
          tabIndex={-1}
          aria-label="原文摘录"
          data-flow="evidence"
          id={panel}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <header>
            <FileText />
            <strong title={row.source?.id}>
              {row.source?.id
                ? "知识库原文"
                : row.source?.kind === "message"
                  ? "本轮消息"
                  : row.source?.kind === "web"
                    ? "网页原文"
                    : row.source?.kind === "pdf"
                      ? "PDF 原文"
                      : "输入片段"}
            </strong>
            {row.source?.version != null && (
              <span>第 {row.source.version} 版</span>
            )}
            <span>
              第 {row.line} 行{row.source?.truncated ? " · 节选" : ""}
            </span>
            {row.source?.kind === "web" &&
              row.source.url?.startsWith("https://") && (
                <a
                  href={row.source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  打开原文
                </a>
              )}
            <button type="button" aria-label="关闭原文" onClick={close}>
              <X />
            </button>
          </header>
          <blockquote>{row.quote}</blockquote>
          <footer>
            <span>
              {row.title} · {row.channel}
            </span>
            {quotes.length > 1 && (
              <div>
                <button
                  type="button"
                  aria-label="上一条原文"
                  disabled={row.number === 1}
                  onClick={() => setId(quotes[row.number - 2]?.id)}
                >
                  <ChevronLeft />
                </button>
                {row.number} / {quotes.length}
                <button
                  type="button"
                  aria-label="下一条原文"
                  disabled={row.number === quotes.length}
                  onClick={() => setId(quotes[row.number]?.id)}
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </footer>
        </div>
      )}
    </Evidence.Provider>
  );
}
