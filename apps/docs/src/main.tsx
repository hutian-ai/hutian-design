import { createRoot } from "react-dom/client";
import { AppearanceProvider } from "../../../src/ui/appearance";
import WorkbenchDemo from "./docs/workbench-demo";
import DocsApp from "./docs/app";
import "../../../src/styles/index.css";
import "./showcase.css";
createRoot(document.getElementById("root")!).render(
  <AppearanceProvider>
    {new URLSearchParams(window.location.search).get("preview") ===
    "workbench" ? (
      <WorkbenchDemo />
    ) : (
      <DocsApp />
    )}
  </AppearanceProvider>,
);
