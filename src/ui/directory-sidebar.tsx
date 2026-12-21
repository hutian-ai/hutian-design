"use client";

import { Search } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps, ReactElement, ReactNode } from "react";
import { cn } from "../lib/utils.js";

export function DirectorySidebar({
  className,
  heading,
  children,
  ...props
}: ComponentProps<"aside"> & { heading: ReactNode }) {
  return (
    <aside className={cn("directory-sidebar", className)} {...props}>
      <div className="directory-heading">{heading}</div>
      {children}
    </aside>
  );
}

export function DirectorySearch({
  placeholder,
  shortcut,
  ...props
}: ComponentProps<"input"> & { placeholder: string; shortcut?: string }) {
  return (
    <label className="directory-search">
      <Search size={14} aria-hidden />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        {...props}
      />
      {shortcut && !props.value && <kbd aria-hidden>{shortcut}</kbd>}
    </label>
  );
}

export function DirectoryList({ className, ...props }: ComponentProps<"nav">) {
  return <nav className={cn("directory-list", className)} {...props} />;
}

/** Keep navigation and the optional trailing action as separate focus targets. */
export function DirectoryRow({
  children,
  action,
  selected,
  compact,
}: {
  children: ReactElement;
  action?: ReactNode;
  selected?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className="directory-row"
      data-selected={selected || undefined}
      data-compact={compact || undefined}
    >
      <Slot.Root className="directory-row-target">{children}</Slot.Root>
      {action}
    </div>
  );
}
