"use client";

import { Search } from "lucide-react";
import { Slot } from "radix-ui";
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react";
import { useIsMobile } from "../hooks/use-mobile.js";
import { useLayoutVariable } from "../hooks/use-workbench-layout.js";
import { cn } from "../lib/utils.js";

/** Use the same width for the directory, its toolbar and the space reserved by the page. */
export function useDirectoryResize({
  storageKey,
  defaultWidth,
  minWidth: minimum,
  maxWidth,
  label = "调整列表宽度",
}: {
  storageKey: string;
  defaultWidth: number;
  minWidth: number;
  maxWidth: number;
  label?: string;
}) {
  const [width, setWidth] = useState<number | null>(() => {
    try {
      const saved = Number(localStorage.getItem(storageKey));
      if (Number.isFinite(saved) && saved >= minimum) return saved;
    } catch {
      // Storage is optional.
    }
    return null;
  });
  // A temporary viewport limit must not replace the user's saved size.
  const maximum = Math.max(minimum, Math.floor(maxWidth));
  const clamp = (n: number) =>
    Math.min(maximum, Math.max(minimum, Math.round(n)));
  const current = clamp(width ?? defaultWidth);
  const drag = useRef<{
    id: number;
    x: number;
    width: number;
    initial: number | null;
  } | null>(null);
  function save(n: number | null) {
    const value = n === null ? null : clamp(n);
    setWidth(value);
    try {
      if (value === null) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, String(value));
    } catch {
      // Keep the in-memory preference.
    }
  }
  const handle = (
    <div
      className="directory-resize"
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={label}
      aria-valuemin={minimum}
      aria-valuemax={maximum}
      aria-valuenow={current}
      aria-valuetext={current + " 像素"}
      title="拖动调整列表宽度，双击恢复默认宽度"
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          width: current,
          initial: width,
        };
      }}
      onPointerMove={(e) => {
        const start = drag.current;
        if (start?.id === e.pointerId)
          setWidth(clamp(start.width + e.clientX - start.x));
      }}
      onPointerUp={(e) => {
        const start = drag.current;
        if (start?.id !== e.pointerId) return;
        drag.current = null;
        const next = clamp(start.width + e.clientX - start.x);
        if (next !== start.width) save(next);
        else setWidth(start.initial);
      }}
      onLostPointerCapture={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        if (drag.current) setWidth(drag.current.initial);
        drag.current = null;
      }}
      onDoubleClick={() => save(null)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 32 : 8;
        switch (e.key) {
          case "ArrowLeft":
            if (current > minimum) save(current - step);
            break;
          case "ArrowRight":
            if (current < maximum) save(current + step);
            break;
          case "Home":
            save(null);
            break;
          default:
            return;
        }
        e.preventDefault();
        e.stopPropagation();
      }}
    />
  );
  return { width: current, handle };
}
export type DirectoryResize = ReturnType<typeof useDirectoryResize>;

export function DirectorySidebar({
  className,
  heading,
  resize,
  style,
  children,
  ...props
}: ComponentProps<"aside"> & { heading: ReactNode; resize?: DirectoryResize }) {
  return (
    <aside
      className={cn("directory-sidebar", className)}
      style={resize ? { ...style, width: resize.width } : style}
      {...props}
    >
      <div className="directory-heading">{heading}</div>
      {children}
      {resize?.handle}
    </aside>
  );
}

/** Two-column pages reserve room for their reader. Narrow screens own their navigation. */
export function WorkbenchDirectory({
  storageKey,
  defaultWidth,
  minWidth = 220,
  className,
  ...props
}: Omit<ComponentProps<typeof DirectorySidebar>, "resize" | "ref"> & {
  storageKey: string;
  defaultWidth?: number;
  minWidth?: number;
  "aria-label": string;
}) {
  const pane = useRef<HTMLElement>(null);
  const mobile = useIsMobile();
  const token = useLayoutVariable("--os-directory");
  const [maximum, setMaximum] = useState(480);
  useLayoutEffect(() => {
    const parent = pane.current?.parentElement;
    if (!parent || mobile) return;
    const observer = new ResizeObserver(([entry]) => {
      setMaximum(Math.min(480, entry.contentRect.width - 460));
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, [mobile]);
  const resize = useDirectoryResize({
    storageKey,
    label: "调整" + props["aria-label"] + "宽度",
    defaultWidth: defaultWidth ?? (parseFloat(token) || 226),
    minWidth,
    maxWidth: maximum,
  });
  return (
    <DirectorySidebar
      {...props}
      ref={pane}
      className={cn("workbench-directory", className)}
      resize={mobile ? undefined : resize}
    />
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
