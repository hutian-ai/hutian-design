import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import {
  autoUpdate,
  computePosition,
  flip,
  hide,
  offset,
  shift,
  type VirtualElement,
} from "@floating-ui/dom";
import {
  $getTableColumnAligns,
  $setTableColumnAligns,
  INSERT_TABLE_COLUMN_COMMAND,
  INSERT_TABLE_ROW_COMMAND,
  type IEditor,
} from "@lobehub/editor";
import {
  $computeTableMapSkipCellCheck,
  $deleteTableColumnAtSelection,
  $deleteTableRowAtSelection,
  $getTableCellNodeFromLexicalNode,
  $getNodeTriplet,
  $getTableCellNodeRect,
} from "@lexical/table";
import {
  $addUpdateTag,
  $getNearestNodeFromDOMNode,
  FORMAT_TEXT_COMMAND,
  HISTORY_PUSH_TAG,
} from "lexical";
import { Bold, Columns2, Ellipsis, Italic, Rows2 } from "lucide-react";
import { Button } from "./button.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu.js";

type Focus = HTMLTableCellElement | Range;

// Lobe recalculates resize handles on pointer movement inside its editor.
// Changing a grid from outside, or scrolling its viewport, invalidates them.
function clearResizeHandles(editor: IEditor) {
  editor
    .getRootElement()
    ?.dispatchEvent(new PointerEvent("pointermove", { bubbles: true }));
}

export function WikiSelectionTools({
  editor,
  host,
  onFormat,
  onSelection,
}: {
  editor: IEditor;
  host: RefObject<HTMLDivElement | null>;
  onFormat: (anchor?: HTMLElement) => void;
  onSelection: () => void;
}) {
  const [target, setTarget] = useState<Focus | null>(null);
  const [menu, setMenu] = useState(false);
  const floating = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dragging = false;
    const down = (event: PointerEvent) => {
      dragging =
        event.target instanceof Element &&
        !!event.target.closest(".TableCellResizer__resizer");
    };
    const up = () => {
      if (dragging) {
        dragging = false;
        clearResizeHandles(editor);
      }
    };
    const reset = () => {
      if (!dragging) clearResizeHandles(editor);
    };
    const observer = new ResizeObserver(reset);
    if (host.current) observer.observe(host.current);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", up);
    document.addEventListener("scroll", reset, true);
    window.addEventListener("resize", reset);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      document.removeEventListener("scroll", reset, true);
      window.removeEventListener("resize", reset);
    };
  }, [editor, host]);

  useEffect(() => {
    if (menu) return;
    const sync = () => {
      if (floating.current?.contains(document.activeElement)) return;
      const root = editor.getRootElement();
      const selection = window.getSelection();
      if (
        !root ||
        !root.contains(document.activeElement) ||
        !selection?.rangeCount ||
        !root.contains(selection.anchorNode) ||
        !root.contains(selection.focusNode)
      ) {
        setTarget(null);
        return;
      }
      onSelection();
      const anchor = selection.anchorNode!;
      const cell = (
        anchor instanceof Element ? anchor : anchor.parentElement
      )?.closest("td, th");
      if (cell && !cell.contains(selection.focusNode)) setTarget(null);
      else if (!selection.isCollapsed)
        setTarget(selection.getRangeAt(0).cloneRange());
      else setTarget(cell instanceof HTMLTableCellElement ? cell : null);
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(sync);
    };
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        host.current?.contains(event.target as Node)
      )
        setTarget(null);
    };
    let frame = requestAnimationFrame(sync);
    document.addEventListener("selectionchange", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("pointerup", schedule);
    document.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("selectionchange", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("pointerup", schedule);
      document.removeEventListener("keydown", escape);
    };
  }, [editor, host, menu, onSelection]);

  useLayoutEffect(() => {
    const bar = floating.current;
    if (!target || !bar) return;
    const cell = target instanceof HTMLTableCellElement ? target : null;
    const table = cell?.closest("table");
    const context =
      cell ?? (target as Range).commonAncestorContainer.parentElement;
    if (!context) return;
    cell?.setAttribute("data-wiki-active-cell", "");
    const anchor: VirtualElement = {
      contextElement: context,
      getBoundingClientRect() {
        const rect = target.getBoundingClientRect();
        const row = cell?.parentElement;
        const top =
          table && row instanceof HTMLTableRowElement && row.rowIndex < 2
            ? table.getBoundingClientRect().top
            : rect.top;
        return new DOMRect(rect.left, top, rect.width, rect.bottom - top);
      },
    };
    let active = true;
    const release = autoUpdate(anchor, bar, async () => {
      const { x, y, middlewareData } = await computePosition(anchor, bar, {
        placement: "top",
        middleware: [offset(6), flip(), shift({ padding: 8 }), hide()],
      });
      if (!active) return;
      Object.assign(bar.style, {
        left: x + "px",
        top: y + "px",
        visibility: middlewareData.hide?.referenceHidden ? "hidden" : "visible",
      });
    });
    return () => {
      active = false;
      release();
      cell?.removeAttribute("data-wiki-active-cell");
    };
  }, [target]);

  const changeTable = useCallback(
    (axis: "row" | "column", action: "before" | "after" | "remove") => {
      const lexical = editor.getLexicalEditor();
      if (
        !lexical ||
        !(target instanceof HTMLTableCellElement) ||
        !target.isConnected
      )
        return;
      clearResizeHandles(editor);
      lexical.update(
        () => {
          const node = $getNearestNodeFromDOMNode(target);
          const cell = node && $getTableCellNodeFromLexicalNode(node);
          if (!cell) return;
          const [, , table] = $getNodeTriplet(cell);
          const rect = $getTableCellNodeRect(cell);
          if (!rect) return;
          const { rowIndex, columnIndex, rowSpan, colSpan } = rect;
          const insertAfter = action === "after";
          $addUpdateTag(HISTORY_PUSH_TAG);
          cell.selectStart();
          if (action === "remove") {
            if (axis === "row") $deleteTableRowAtSelection();
            else {
              const aligns = [...$getTableColumnAligns(table)];
              $deleteTableColumnAtSelection();
              if (aligns.length && table.isAttached()) {
                aligns.splice(columnIndex, colSpan);
                $setTableColumnAligns(table, aligns);
              }
            }
            return;
          }
          const row =
            axis === "row" && insertAfter ? rowIndex + rowSpan - 1 : rowIndex;
          const column =
            axis === "column" && insertAfter
              ? columnIndex + colSpan - 1
              : columnIndex;
          if (axis === "row")
            editor.dispatchCommand(INSERT_TABLE_ROW_COMMAND, {
              table: table.getKey(),
              rowIndex: row,
              insertAfter,
            });
          else
            editor.dispatchCommand(INSERT_TABLE_COLUMN_COMMAND, {
              table: table.getKey(),
              columnIndex: column,
              insertAfter,
            });
          const [map] = $computeTableMapSkipCellCheck(table, null, null);
          map[row + Number(axis === "row" && insertAfter)]?.[
            column + Number(axis === "column" && insertAfter)
          ]?.cell.selectStart();
        },
        { discrete: true },
      );
      lexical.focus();
    },
    [editor, target],
  );
  if (!target) return null;
  return (
    <div
      ref={floating}
      className="hutian-wiki-selection-tools"
      role="toolbar"
      aria-label={target instanceof Range ? "选中文字的格式" : "单元格工具"}
      onMouseDown={(e) => e.preventDefault()}
    >
      {target instanceof Range ? (
        <>
          <Button
            aria-label="粗体"
            title="粗体"
            size="icon-sm"
            variant="ghost"
            type="button"
            onClick={() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, "bold")}
          >
            <Bold />
          </Button>
          <Button
            aria-label="斜体"
            title="斜体"
            size="icon-sm"
            variant="ghost"
            type="button"
            onClick={() =>
              editor.dispatchCommand(FORMAT_TEXT_COMMAND, "italic")
            }
          >
            <Italic />
          </Button>
          <Button
            aria-label="格式与插入"
            title="格式与插入"
            size="icon-sm"
            variant="ghost"
            type="button"
            onClick={(e) => onFormat(e.currentTarget)}
          >
            <Ellipsis />
          </Button>
        </>
      ) : (
        <>
          <Button
            type="button"
            size="xs"
            variant="ghost"
            title="在下方插入行"
            onClick={() => changeTable("row", "after")}
          >
            <Rows2 />
            插入行
          </Button>
          <Button
            type="button"
            size="xs"
            variant="ghost"
            title="在右侧插入列"
            onClick={() => changeTable("column", "after")}
          >
            <Columns2 />
            插入列
          </Button>
          <DropdownMenu open={menu} onOpenChange={setMenu} modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="更多表格操作"
                title="更多表格操作"
                type="button"
                size="icon-xs"
                variant="ghost"
              >
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              onCloseAutoFocus={(e) => {
                e.preventDefault();
                editor.focus();
              }}
            >
              <DropdownMenuItem onSelect={() => changeTable("row", "before")}>
                在上方插入行
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => changeTable("column", "before")}
              >
                在左侧插入列
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => changeTable("row", "remove")}
              >
                删除当前行
              </DropdownMenuItem>
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => changeTable("column", "remove")}
              >
                删除当前列
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  );
}
