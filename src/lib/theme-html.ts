import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "next-themes";
import { themeOptions } from "./theme.js";

// Static Vite apps need the provider's initialization script before React loads.
export function themeHtml() {
  return {
    name: "hutian-theme-html",
    transformIndexHtml(html: string) {
      const script = renderToStaticMarkup(
        createElement(ThemeProvider, themeOptions),
      );
      return html.replace("<head>", "<head>" + script);
    },
  };
}
