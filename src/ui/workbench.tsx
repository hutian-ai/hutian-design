"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Lock, LockOpen, Settings, type LucideIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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

// A portalled menu takes focus out of the rail. Keep its anchor in place
// until dismissal, including when the rail is only temporarily expanded.
const AccountMenuContext = createContext<((open: boolean) => void) | null>(
  null,
);

type WorkbenchProps = {
  brand: ReactNode;
  navigation: ReactNode;
  navigationLabel: string;
  navigationControls?: ReactNode;
  /** A full-width desktop title bar above a compact rail with visible labels. */
  commandBar?: { search: ReactNode; end?: ReactNode };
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
  commandBar,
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
  const bar = compactRail && !isMobile ? commandBar : undefined;
  const showControls = compactRail && !isMobile && !!navigationControls && !bar;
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
            !e.target.closest("[data-rail-lock], [data-account-trigger]")
          )
            setPreview(true);
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) dismiss();
        }}
      >
        {!showControls && !bar && (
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
          {bar ? (
            <>
              <div className="workbench-bar-start">
                <div className="workbench-brand">{brand}</div>
                {navigationControls}
                <span
                  ref={setToggleTarget}
                  className="flex shrink-0 empty:hidden"
                />
                {location}
              </div>
              {bar.search}
              <div className="workbench-bar-end">
                {actions}
                {bar.end}
              </div>
            </>
          ) : (
            <>
              {isMobile && <SidebarTrigger className="size-[42px]" />}
              <span
                ref={setToggleTarget}
                className="flex shrink-0 empty:hidden"
              />
              {location}
              {actions}
            </>
          )}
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
  const [menuPreview, setMenuPreview] = useState(false);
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
      data-command-bar={frame.commandBar ? "" : undefined}
      open={frame.compactRail ? fixed || preview || menuPreview : undefined}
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
      <AccountMenuContext.Provider value={setMenuPreview}>
        <WorkbenchFrame {...frame} railPinned={fixed} setPreview={setPreview} />
      </AccountMenuContext.Provider>
    </SidebarProvider>
  );
}

export function WorkbenchPage({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("workbench-page", className)} {...props} />;
}

export function AccountAvatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | undefined;
  className?: string;
}) {
  const [failed, setFailed] = useState<string>();
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted text-sm font-medium text-foreground",
        className,
      )}
    >
      {src && failed !== src ? (
        <img
          src={src}
          alt=""
          className="size-full object-cover"
          onError={() => setFailed(src)}
        />
      ) : (
        (Array.from(name.trim())[0]?.toUpperCase() ?? "我")
      )}
    </span>
  );
}

type AccountAction<T extends string> = {
  value: T;
  label: string;
  icon: LucideIcon;
  shortcut?: "icon" | { count: number | null; label: string };
};

// Layout adapted from Cindy 0.1.206 UserInfoSection.tsx (XD Inc., Apache-2.0).
// Consumers supply the account details, actions and verified status.
export function WorkbenchAccount<T extends string>({
  name,
  src,
  subtitle,
  onMenuOpen,
  items,
  onSelect,
  inHeader = false,
  showSettingsBadge = false,
}: {
  name: string;
  src?: string | undefined;
  subtitle?: string;
  onMenuOpen?: () => void;
  items: readonly AccountAction<T>[];
  onSelect: (value: T) => void;
  inHeader?: boolean;
  showSettingsBadge?: boolean;
}) {
  const { isMobile, state, setOpenMobile, afterMobileClose } = useSidebar();
  const collapsed = !isMobile && (inHeader || state === "collapsed");
  const keepPreview = useContext(AccountMenuContext);
  const selected = useRef<T | null>(null);
  const [showItems, setShowItems] = useState(false);
  useEffect(() => () => keepPreview?.(false), [isMobile, keepPreview]);

  function toggleMenu(open: boolean) {
    if (isMobile) setShowItems(open);
    else keepPreview?.(open && !collapsed);
    if (open) onMenuOpen?.();
  }
  function choose(value: T) {
    if (!isMobile) return onSelect(value);
    // Release the drawer's focus trap before opening another surface.
    afterMobileClose.current = () => onSelect(value);
    setOpenMobile(false);
  }
  const trigger = (
    <button
      type="button"
      data-account-trigger=""
      aria-expanded={isMobile ? showItems : undefined}
      onClick={isMobile ? () => toggleMenu(!showItems) : undefined}
      aria-label={`个人设置，${name}`}
      title={collapsed ? name + " · 个人设置" : name}
      className="workbench-account-trigger"
    >
      <AccountAvatar
        name={name}
        src={src}
        className="workbench-account-avatar"
      />
      {showSettingsBadge && collapsed && (
        <span className="workbench-account-badge">
          <Settings size={11} aria-hidden />
        </span>
      )}
      {!collapsed && (
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold leading-[18px]">
            {name}
          </span>
          {subtitle && (
            <span
              className="block truncate text-[10px] leading-[13px] opacity-80"
              title={subtitle}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </button>
  );
  const rows = items.map(({ value, label, icon: Icon, shortcut }) => {
    const row = (
      <>
        <Icon
          aria-hidden="true"
          size={16}
          strokeWidth={1.8}
          className="text-current"
        />
        <span className="min-w-0 truncate">{label}</span>
        {typeof shortcut === "object" && (
          <span
            className="workbench-account-count"
            data-online={!!shortcut.count}
            title={shortcut.label}
          >
            {shortcut.count ?? "—"}
          </span>
        )}
      </>
    );
    return isMobile ? (
      <button
        key={value}
        type="button"
        className="workbench-account-row"
        onClick={() => choose(value)}
      >
        {row}
      </button>
    ) : (
      <DropdownMenuItem
        key={value}
        className="workbench-account-row"
        onSelect={() => {
          selected.current = value;
        }}
      >
        {row}
      </DropdownMenuItem>
    );
  });
  return (
    <>
      {isMobile && showItems && (
        <div
          role="group"
          aria-label="个人设置"
          className="workbench-account-menu max-h-[45dvh] overflow-y-auto"
        >
          {rows}
        </div>
      )}
      <div className="workbench-account" data-collapsed={collapsed}>
        {isMobile ? (
          trigger
        ) : (
          <DropdownMenu onOpenChange={toggleMenu}>
            <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
            <DropdownMenuContent
              side={inHeader ? "bottom" : collapsed ? "right" : "top"}
              align={inHeader || collapsed ? "end" : "start"}
              sideOffset={8}
              collisionPadding={6}
              aria-label="个人设置"
              className="workbench-account-menu"
              onCloseAutoFocus={(event) => {
                const value = selected.current;
                if (value === null) return;
                selected.current = null;
                event.preventDefault();
                onSelect(value);
              }}
            >
              {collapsed && (
                <div className="flex items-center gap-3 border-b px-2 py-2 mb-1">
                  <AccountAvatar name={name} src={src} className="size-9" />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{name}</p>
                    {subtitle && (
                      <p className="text-xs text-muted-foreground">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
              )}
              {rows}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {items.map(({ value, label, icon: Icon, shortcut }) => {
          if (!shortcut || (collapsed && shortcut === "icon")) return null;
          const title = shortcut === "icon" ? label : shortcut.label;
          return (
            <button
              type="button"
              key={value}
              className="workbench-account-shortcut"
              aria-label={title}
              title={title}
              onClick={() => choose(value)}
            >
              {shortcut === "icon" ? (
                <Icon size={14} aria-hidden />
              ) : (
                <span
                  className="workbench-account-indicator"
                  data-online={!!shortcut.count}
                >
                  {shortcut.count ?? "—"}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
