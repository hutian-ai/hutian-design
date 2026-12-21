"use client";

import { useState } from "react";
import { Pin, PinOff } from "lucide-react";
import { Button } from "./button.js";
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
  footer?: ReactNode;
  location: ReactNode;
  actions?: ReactNode;
  compactRail?: boolean;
  expandableRail?: boolean;
  children: ReactNode;
  className?: string;
  defaultOpen?: boolean;
  persistPreference?: boolean;
};

function WorkbenchFrame({
  brand,
  navigation,
  navigationLabel,
  footer,
  location,
  actions,
  compactRail,
  expandableRail,
  pinned,
  onPin,
  onHover,
  children,
}: WorkbenchProps & {
  pinned: boolean;
  onPin(): void;
  onHover(value: boolean): void;
}) {
  const { isMobile, open } = useSidebar();
  return (
    <>
      <Sidebar
        collapsible="icon"
        onMouseEnter={() => {
          if (expandableRail) onHover(true);
        }}
        onMouseLeave={() => onHover(false)}
        onFocusCapture={(e) => {
          if (expandableRail && e.target.matches(":focus-visible"))
            onHover(true);
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) onHover(false);
        }}
        className="z-40 border-r border-sidebar-border"
      >
        <SidebarHeader className="h-(--workspace-topbar-height) flex-row items-center gap-1 border-b px-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div
            className={
              compactRail
                ? "flex min-w-0"
                : "flex min-w-0 flex-1 group-data-[collapsible=icon]:hidden"
            }
          >
            {brand}
          </div>
          {!isMobile && expandableRail && open && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={pinned ? "取消固定导航" : "固定导航"}
              title={pinned ? "取消固定导航" : "固定导航"}
              onClick={onPin}
            >
              {pinned ? <PinOff /> : <Pin />}
            </Button>
          )}
          {!isMobile && !compactRail && <SidebarTrigger className="size-8" />}
        </SidebarHeader>
        <SidebarContent role="navigation" aria-label={navigationLabel}>
          {navigation}
        </SidebarContent>
        {footer && (
          <SidebarFooter className="border-t p-3">{footer}</SidebarFooter>
        )}
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="workbench-header sticky top-0 z-20 flex shrink-0 items-center border-b bg-background">
          {isMobile && <SidebarTrigger className="size-[42px]" />}
          {location}
          {actions}
        </header>
        {children}
      </SidebarInset>
    </>
  );
}

export function Workbench({
  className,
  defaultOpen = true,
  persistPreference = true,
  ...frame
}: WorkbenchProps) {
  const [hover, setHover] = useState(false);
  const [pinned, setPinned] = useState(false);
  const expanded = Boolean(frame.expandableRail && (hover || pinned));
  return (
    <SidebarProvider
      data-overlay={(expanded && !pinned) || undefined}
      className={cn(
        "hutian-workbench",
        frame.compactRail && "workbench-compact chat-surface",
        className,
      )}
      {...(frame.compactRail
        ? {
            open: expanded,
            ...(frame.expandableRail ? { onOpenChange: setPinned } : {}),
          }
        : {})}
      defaultOpen={defaultOpen}
      persistPreference={frame.compactRail ? false : persistPreference}
      style={
        {
          "--sidebar-width": "var(--workspace-nav-width)",
          "--sidebar-width-icon": "var(--workspace-rail-width)",
        } as CSSProperties
      }
    >
      <WorkbenchFrame
        {...frame}
        pinned={pinned}
        onPin={() => setPinned(!pinned)}
        onHover={setHover}
      />
    </SidebarProvider>
  );
}

export function WorkbenchPage({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("workbench-page", className)} {...props} />;
}
