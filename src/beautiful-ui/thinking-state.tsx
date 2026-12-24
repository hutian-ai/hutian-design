"use client";

// Adapted from Beautiful UI ThinkingState, MIT © 2026 Shane Levine.
// Source and changes: ./NOTICE.md. Public-summary behavior follows ZCode 3.17.2.
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useScrollLock } from "@assistant-ui/react";
import { Brain, ChevronDown } from "lucide-react";
import { Button } from "../ui/button.js";
import { ActivityMarkdown } from "../assistant-ui/markdown-text.js";
import ReactMarkdown from "react-markdown";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible.js";

export default function ThinkingState({
  label,
  active,
  summary,
  defaultOpen = false,
}: {
  label: ReactNode;
  active: boolean;
  summary: string;
  defaultOpen?: boolean;
}) {
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const expanded = userOpen ?? (active && defaultOpen);
  const traceRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  const lockScroll = useScrollLock(traceRef, 200);
  const preview =
    active && !expanded
      ? summary
          .split("\n")
          .filter((line) => line.trim())
          .at(-1)
      : undefined;

  useLayoutEffect(() => {
    const node = previewRef.current;
    if (!node) return;
    const follow = () => {
      node.scrollLeft = node.scrollWidth;
      node.style.maskImage =
        node.scrollWidth > node.clientWidth
          ? "linear-gradient(to right, transparent, black 1rem, black)"
          : "none";
    };
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(node);
    return () => observer.disconnect();
  }, [preview]);
  useLayoutEffect(() => {
    const node = contentRef.current;
    if (node && active && following.current) node.scrollTop = node.scrollHeight;
  }, [summary, expanded, active]);

  return (
    <Collapsible
      ref={traceRef}
      open={expanded}
      onOpenChange={(open) => {
        lockScroll();
        following.current = true;
        setUserOpen(open);
      }}
      data-slot="beautiful-thinking"
      className="flex w-full min-w-0 flex-col"
    >
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="group h-auto min-h-6 w-fit max-w-full justify-start gap-2 rounded-none p-0 text-[13px] font-medium leading-5 text-muted-foreground has-[>svg]:px-0 hover:bg-transparent dark:hover:bg-transparent"
        >
          <Brain aria-hidden="true" className="size-4 shrink-0" />
          <span
            className={`shrink-0 tabular-nums ${active ? "shimmer motion-reduce:animate-none" : ""}`}
          >
            {label}
          </span>
          {preview ? (
            <span
              ref={previewRef}
              data-slot="thinking-preview"
              className="min-w-0 overflow-hidden whitespace-nowrap text-left font-normal"
            >
              <ReactMarkdown allowedElements={[]} unwrapDisallowed skipHtml>
                {preview}
              </ReactMarkdown>
            </span>
          ) : null}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 transition-[transform,opacity] duration-200 motion-reduce:transition-none ${expanded ? "" : "-rotate-90 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up motion-reduce:animate-none">
        <div
          ref={contentRef}
          data-slot="thinking-content"
          onScroll={(event) => {
            const node = event.currentTarget;
            following.current =
              node.scrollHeight - node.scrollTop - node.clientHeight < 24;
          }}
          className="relative mt-1 ml-2 max-h-60 overflow-y-auto overscroll-contain border-l py-1 pl-4 pr-1 text-sm font-normal leading-5 text-muted-foreground [overflow-wrap:anywhere] [&_.aui-md-p]:my-2 [&_.aui-md-p]:leading-5 [&_.aui-md-p:first-child]:mt-0 [&_.aui-md-p:last-child]:mb-0"
        >
          <ActivityMarkdown text={summary} />
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
