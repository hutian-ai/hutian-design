"use client";

import { useRef, type ComponentProps, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { Button } from "./button.js";
import { Input } from "./input.js";
import { cn } from "../lib/utils.js";

/** Page and split-pane headings use the same action order. */
export function WorkbenchHeading({
  title,
  eyebrow,
  description,
  action,
  meta,
  icon,
  level = 1,
  compact = false,
  className,
}: {
  title: ReactNode;
  eyebrow?: string;
  description?: ReactNode;
  action?: ReactNode;
  meta?: ReactNode;
  icon?: ReactNode;
  level?: 1 | 2;
  compact?: boolean;
  className?: string;
}) {
  const Title = level === 1 ? "h1" : "h2";
  return (
    <header
      data-slot="workbench-heading"
      data-compact={compact || undefined}
      className={className}
    >
      <div data-slot="workbench-title">
        {icon}
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-xs text-muted-foreground">{eyebrow}</p>
          )}
          <Title>{title}</Title>
        </div>
      </div>
      {action && <div data-slot="workbench-actions">{action}</div>}
      {description && (
        <p className="col-span-full text-[13px] text-muted-foreground">
          {description}
        </p>
      )}
      {meta && <div className="col-span-full flex flex-wrap gap-2">{meta}</div>}
    </header>
  );
}

export function WorkbenchToolbar({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      data-slot="workbench-toolbar"
      className={cn("flex min-w-0 flex-wrap items-center gap-2", className)}
      {...props}
    />
  );
}

export function WorkbenchSurface({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={label}
      data-slot="workbench-surface"
      className={className}
    >
      {children}
    </section>
  );
}

/** Keep the query controlled by the page so URL, debounce and permissions stay local. */
export function WorkbenchSearch({
  value,
  label,
  onValueChange,
  onClear,
  className,
  trailing,
  onKeyDown,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "type" | "ref"> & {
  value: string;
  label: string;
  onValueChange: (value: string) => void;
  onClear?: () => void;
  trailing?: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  const clear = () => {
    if (onClear) onClear();
    else onValueChange("");
    input.current?.focus();
  };
  return (
    <div data-slot="workbench-search" className={className}>
      <Search aria-hidden />
      <Input
        {...props}
        ref={input}
        role="searchbox"
        aria-label={label}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === "Escape" && value && !props.readOnly) {
            event.stopPropagation();
            event.preventDefault();
            clear();
            return;
          }
          onKeyDown?.(event);
        }}
      />
      {trailing}
      {value && !props.readOnly && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`清除${label}`}
          title="清除搜索 (Esc)"
          disabled={props.disabled}
          onClick={clear}
        >
          <X aria-hidden />
        </Button>
      )}
    </div>
  );
}
