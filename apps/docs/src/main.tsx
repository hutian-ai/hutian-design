import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "../../../src/ui/tooltip";
import { Toaster } from "../../../src/ui/sonner";

import { AppearanceMenu, AppearanceProvider } from "../../../src/ui/appearance";

import DocsApp, { DemoPalette } from "./docs/app";
import "../../../src/styles/index.css";
import "../../../src/styles/desktop.css";
import "./showcase.css";
const MemberDemo = lazy(() => import("./docs/member-demo"));
const WorkbenchDemo = lazy(() => import("./docs/workbench-demo"));
const ChatShowcase = lazy(() =>
  import("./chat-showcase").then((m) => ({ default: m.ChatShowcase })),
);
const preview = new URLSearchParams(window.location.search).get("preview");
createRoot(document.getElementById("root")!).render(
  <AppearanceProvider>
    <Suspense
      fallback={
        <p role="status" className="p-4 text-sm text-muted-foreground">
          正在打开示例…
        </p>
      }
    >
      {preview && ["member", "chat", "workbench"].includes(preview) && (
        <DemoPalette standalone />
      )}
      {preview === "member" ? (
        <MemberDemo />
      ) : preview === "chat" ? (
        <main className="chat-surface flex h-dvh flex-col">
          <div className="flex items-center justify-between border-b px-5 py-2">
            <strong className="text-sm">hutian / design · 聊天演示</strong>
            <AppearanceMenu />
          </div>
          <TooltipProvider>
            <ChatShowcase />
          </TooltipProvider>
          <Toaster />
        </main>
      ) : preview === "workbench" ? (
        <WorkbenchDemo />
      ) : (
        <DocsApp />
      )}
    </Suspense>
  </AppearanceProvider>,
);
