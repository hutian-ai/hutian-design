import { useLayoutEffect, type RefObject } from "react";

const numberText = /^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?%?$/u;

// Apply a visual default only. Inline cell/column styles from the author win,
// and numbers in mixed columns keep the normal document alignment.
function alignTable(table: HTMLTableElement) {
  const rows = Array.from(table.rows, (row) => Array.from(row.cells));
  const plain =
    rows.length > 1 &&
    rows.every((row) =>
      row.every((cell) => cell.colSpan === 1 && cell.rowSpan === 1),
    );
  const numeric = plain
    ? rows[0].map((_, i) => {
        const values = rows
          .map((row) => row[i])
          .filter((cell) => cell?.tagName === "TD")
          .map((cell) => cell.textContent.trim())
          .filter(Boolean);
        return (
          values.length > 0 && values.every((value) => numberText.test(value))
        );
      })
    : [];
  for (const row of rows)
    row.forEach((cell, i) =>
      cell.toggleAttribute("data-wiki-numeric", !!numeric[i]),
    );
}
export function useWikiTableAlignment(host: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const root = host.current;
    if (!root) return;
    root
      .querySelectorAll<HTMLTableElement>("table.editor_table")
      .forEach(alignTable);
    const dirty = new Set<HTMLTableElement>();
    let frame = 0;
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        const el =
          record.target instanceof Element
            ? record.target
            : record.target.parentElement;
        const table = el?.closest<HTMLTableElement>("table.editor_table");
        if (table) dirty.add(table);
        for (const node of record.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (node.matches("table.editor_table"))
            dirty.add(node as HTMLTableElement);
          node
            .querySelectorAll<HTMLTableElement>("table.editor_table")
            .forEach((t) => dirty.add(t));
        }
      }
      if (!frame && dirty.size)
        frame = requestAnimationFrame(() => {
          frame = 0;
          dirty.forEach(alignTable);
          dirty.clear();
        });
    });
    observer.observe(root, {
      childList: true,
      characterData: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["rowspan", "colspan"],
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [host]);
}
