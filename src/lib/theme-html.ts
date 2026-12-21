/// <reference types="node" />
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "next-themes";
import { themeOptions } from "./theme.js";
import { readFileSync } from "node:fs";

// Static Vite apps need the provider's initialization script before React loads.
export function themeHtml() {
  return {
    name: "hutian-theme-html",
    generateBundle(this: {
      emitFile(asset: {
        type: "asset";
        fileName: string;
        source: string;
      }): string;
    }) {
      this.emitFile({
        type: "asset",
        fileName: "chat-theme.css",
        source: readFileSync(
          new URL("../../src/styles/chat-tokens.css", import.meta.url),
          "utf8",
        ),
      });
    },
    transformIndexHtml(html: string) {
      const script = renderToStaticMarkup(
        createElement(ThemeProvider, themeOptions),
      );
      return html.replace("<head>", "<head>" + script);
    },
  };
}
