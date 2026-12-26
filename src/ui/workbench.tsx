"use client";

import { useEffect, useRef, useState } from "react";
import { Lock, LockOpen, Settings, type LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";
import { DirectoryToggleTarget } from "./directory-sidebar.js";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "../lib/utils.js";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "./sidebar.js";

type WorkbenchProps = {
  brand: ReactNode;
  navigation: ReactNode;
  navigationLabel: string;
  navigationControls?: ReactNode;
  footer?: ReactNode;
  location: ReactNode;
  directoryTarget?: HTMLElement | null;
  actions?: ReactNode;
  compactRail?: boolean;
  railPinned?: boolean;
  onRailPinnedChange?: (pinned: boolean) => void;
  expandOnHover?: boolean;
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  persistPreference?: boolean;
};

function WorkbenchFrame({
  brand,
  navigation,
  navigationLabel,
  navigationControls,
  footer,
  location,
  directoryTarget,
  actions,
  compactRail,
  expandOnHover = true,
  railPinned,
  setPreview,
  children,
}: WorkbenchProps & { setPreview: (open: boolean) => void }) {
  const { isMobile, toggleSidebar } = useSidebar();
  const showControls = compactRail && !isMobile && !!navigationControls;
  const canPreview = compactRail && !isMobile && !railPinned;
  const delay = useRef<number | undefined>(undefined);
  const cancelDelay = () => window.clearTimeout(delay.current);
  useEffect(() => {
    setPreview(false);
    return cancelDelay;
  }, [canPreview, expandOnHover, setPreview]);
  const preview = (event: React.PointerEvent) => {
    if (!canPreview || !expandOnHover || event.pointerType !== "mouse") return;
    cancelDelay();
    delay.current = window.setTimeout(() => setPreview(true), 200);
  };
  const dismiss = () => {
    cancelDelay();
    setPreview(false);
  };
  const lockLabel = railPinned ? "取消固定侧栏" : "固定侧栏";
  const LockIcon = railPinned ? Lock : LockOpen;
  const [toggleTarget, setToggleTarget] = useState<HTMLSpanElement | null>(
    null,
  );
  return (
    <>
      {showControls && (
        <div className="workbench-navigation-controls">
          {navigationControls}
        </div>
      )}
      <Sidebar
        collapsible="icon"
        className="z-40 border-r border-sidebar-border"
        onPointerLeave={dismiss}
        onPointerDown={cancelDelay}
        onFocusCapture={(e) => {
          if (
            canPreview &&
            e.currentTarget.contains(e.target) &&
            e.target.matches(":focus-visible") &&
            !e.target.closest("[data-rail-lock]")
          )
            setPreview(true);
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) dismiss();
        }}
      >
        {!showControls && (
          <SidebarHeader
            onPointerEnter={preview}
            className="h-(--workspace-topbar-height) flex-row items-center gap-1 border-b px-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
          >
            <div
              className={
                compactRail
                  ? "flex min-w-0 flex-1"
                  : "flex min-w-0 flex-1 group-data-[collapsible=icon]:hidden"
              }
            >
              {brand}
            </div>
            {!isMobile && !compactRail && <SidebarTrigger className="size-8" />}
            {!isMobile && compactRail && (
              <button
                type="button"
                data-rail-lock=""
                onPointerEnter={cancelDelay}
                title={lockLabel}
                aria-label={lockLabel}
                aria-pressed={railPinned}
                onClick={toggleSidebar}
              >
                <LockIcon aria-hidden="true" size={15} />
              </button>
            )}
          </SidebarHeader>
        )}
        <SidebarContent
          onPointerEnter={preview}
          role="navigation"
          aria-label={navigationLabel}
        >
          {navigation}
        </SidebarContent>
        {footer && (
          <SidebarFooter className="border-t p-3">{footer}</SidebarFooter>
        )}
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="workbench-header sticky top-0 z-20 flex shrink-0 items-center border-b bg-background">
          {isMobile && <SidebarTrigger className="size-[42px]" />}
          <span ref={setToggleTarget} className="flex shrink-0 empty:hidden" />
          {location}
          {actions}
        </header>
        <DirectoryToggleTarget.Provider value={directoryTarget ?? toggleTarget}>
          {children}
        </DirectoryToggleTarget.Provider>
      </SidebarInset>
    </>
  );
}

export function Workbench({
  className,
  defaultOpen = true,
  persistPreference = true,
  railPinned,
  onRailPinnedChange,
  ...frame
}: WorkbenchProps) {
  const [pinned, setPinned] = useState(false);
  const [preview, setPreview] = useState(false);
  const fixed = railPinned ?? pinned;
  useEffect(() => {
    if (!preview || fixed) return;
    // A pointer preview does not take focus away from the page.
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      if (document.querySelector('[role="menu"], [role="dialog"]')) return;
      event.preventDefault();
      event.stopPropagation();
      setPreview(false);
    };
    window.addEventListener("keydown", escape, true);
    return () => window.removeEventListener("keydown", escape, true);
  }, [preview, fixed]);
  function togglePin() {
    setPreview(false);
    setPinned(!fixed);
    onRailPinnedChange?.(!fixed);
  }
  return (
    <SidebarProvider
      className={cn(
        "hutian-workbench",
        frame.compactRail && "workbench-compact chat-surface",
        className,
      )}
      data-rail-pinned={frame.compactRail ? fixed : undefined}
      open={frame.compactRail ? fixed || preview : undefined}
      onOpenChange={frame.compactRail ? togglePin : undefined}
      defaultOpen={defaultOpen}
      persistPreference={frame.compactRail ? false : persistPreference}
      style={
        {
          "--sidebar-width": "var(--workspace-nav-width)",
          "--sidebar-width-icon": "var(--workspace-rail-width)",
        } as CSSProperties
      }
    >
      <WorkbenchFrame {...frame} railPinned={fixed} setPreview={setPreview} />
    </SidebarProvider>
  );
}

export function WorkbenchPage({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("workbench-page", className)} {...props} />;
}

export function AccountAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-emerald-200 via-teal-300 to-emerald-500 text-sm font-semibold text-emerald-950",
        className,
      )}
    >
      {Array.from(name.trim())[0] ?? "我"}
    </span>
  );
}

export function WorkbenchAccount<T extends string>({
  name,
  items,
  onSelect,
}: {
  name: string;
  items: readonly { value: T; label: string; icon: LucideIcon }[];
  onSelect: (value: T) => void;
}) {
  const { isMobile, setOpenMobile, afterMobileClose } = useSidebar();
  const selected = useRef<T | null>(null);
  const [showItems, setShowItems] = useState(false);
  const trigger = (
    <button
      type="button"
      aria-expanded={isMobile ? showItems : undefined}
      onClick={isMobile ? () => setShowItems(!showItems) : undefined}
      aria-label={`个人设置，${name}`}
      title={name}
      className="flex h-10 w-full cursor-pointer items-center gap-2.5 rounded-md px-1.5 text-left hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-sidebar-accent group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
    >
      <AccountAvatar name={name} />
      <span className="min-w-0 flex-1 truncate text-sm font-medium group-data-[collapsible=icon]:hidden">
        {name}
      </span>
      <Settings
        className="mr-1 size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
        aria-hidden="true"
      />
    </button>
  );
  // Keep the drawer's focus trap and avoid stacking a second modal menu.
  if (isMobile) {
    return (
      <div className="flex flex-col-reverse">
        {trigger}
        {showItems && (
          <div
            role="group"
            aria-label="个人设置"
            className="mb-2 max-h-[45dvh] overflow-y-auto rounded-md border bg-popover p-1"
          >
            {items.map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                type="button"
                className="flex h-11 w-full items-center gap-3 rounded-md px-3 text-sm hover:bg-accent"
                onClick={() => {
                  afterMobileClose.current = () => onSelect(value);
                  setOpenMobile(false);
                }}
              >
                <Icon
                  aria-hidden="true"
                  className="size-4 text-muted-foreground"
                />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent
        side="right"
        align="end"
        sideOffset={10}
        aria-label="个人设置"
        className="w-56 rounded-lg p-1.5 shadow-xl"
        onCloseAutoFocus={(event) => {
          const value = selected.current;
          if (value === null) return;
          selected.current = null;
          event.preventDefault();
          onSelect(value);
        }}
      >
        <DropdownMenuLabel className="flex min-w-0 items-center gap-2.5 py-2">
          <AccountAvatar name={name} />
          <span className="truncate font-semibold">{name}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem
            key={value}
            className="cursor-pointer gap-3 py-2"
            onSelect={() => {
              selected.current = value;
            }}
          >
            <Icon aria-hidden="true" />
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
