"use client";

import { useRef, type ReactNode } from "react";
import { useScrollLock } from "@assistant-ui/react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "../lib/utils.js";
import { Button } from "../ui/button.js";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible.js";

/** Use the same baseline for read-only receipts and expandable notices. */
export function ChatNotice({
  icon: Icon,
  label,
  children,
  className,
}: {
  icon?: LucideIcon;
  label: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lockScroll = useScrollLock(ref, 200);
  const row =
    "flex min-h-6 min-w-0 max-w-full items-start gap-2 py-0.5 text-left text-[13px] font-medium leading-5 whitespace-normal text-muted-foreground [overflow-wrap:anywhere]";
  const summary = (
    <>
      {Icon && <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />}
      <span className="min-w-0">{label}</span>
    </>
  );
  if (!children)
    return (
      <div data-slot="chat-notice" className={cn(row, className)}>
        {summary}
      </div>
    );
  return (
    <Collapsible
      ref={ref}
      data-slot="chat-notice"
      className={cn("min-w-0", className)}
      onOpenChange={lockScroll}
    >
      <CollapsibleTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            row,
            "group/notice h-auto w-fit justify-start px-0 has-[>svg]:px-0 hover:bg-transparent hover:text-foreground dark:hover:bg-transparent",
          )}
        >
          {summary}
          <ChevronDown
            aria-hidden
            className="mt-1 size-3 shrink-0 -rotate-90 transition-transform group-data-[state=open]/notice:rotate-0 motion-reduce:transition-none"
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="overflow-hidden">
        <div
          className={cn(
            "mt-1 max-h-60 overflow-y-auto overscroll-contain py-1 pr-1 text-xs leading-5 text-muted-foreground [overflow-wrap:anywhere]",
            Icon && "ml-2 border-l pl-3.5",
          )}
        >
          {children}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
