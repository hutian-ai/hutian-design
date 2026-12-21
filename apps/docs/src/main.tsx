import MemberDemo from "./docs/member-demo";
import { createRoot } from "react-dom/client";
import { TooltipProvider } from "../../../src/ui/tooltip";
import { Toaster } from "../../../src/ui/sonner";
import { ChatShowcase } from "./chat-showcase";
import { AppearanceMenu, AppearanceProvider } from "../../../src/ui/appearance";
import WorkbenchDemo from "./docs/workbench-demo";
import DocsApp from "./docs/app";
import "../../../src/styles/index.css";
import "./showcase.css";
const preview = new URLSearchParams(window.location.search).get("preview");
createRoot(document.getElementById("root")!).render(
  <AppearanceProvider>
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
  </AppearanceProvider>,
);
