"use client";

import { useState } from "react";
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
  footer?: ReactNode;
  location: ReactNode;
  directoryTarget?: HTMLElement | null;
  actions?: ReactNode;
  compactRail?: boolean;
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
  directoryTarget,
  actions,
  compactRail,
  children,
}: WorkbenchProps) {
  const { isMobile } = useSidebar();
  const [toggleTarget, setToggleTarget] = useState<HTMLSpanElement | null>(
    null,
  );
  return (
    <>
      <Sidebar
        collapsible="icon"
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
  ...frame
}: WorkbenchProps) {
  return (
    <SidebarProvider
      className={cn(
        "hutian-workbench",
        frame.compactRail && "workbench-compact chat-surface",
        className,
      )}
      open={frame.compactRail ? false : undefined}
      defaultOpen={defaultOpen}
      persistPreference={frame.compactRail ? false : persistPreference}
      style={
        {
          "--sidebar-width": "var(--workspace-nav-width)",
          "--sidebar-width-icon": "var(--workspace-rail-width)",
        } as CSSProperties
      }
    >
      <WorkbenchFrame {...frame} />
    </SidebarProvider>
  );
}

export function WorkbenchPage({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("workbench-page", className)} {...props} />;
}
