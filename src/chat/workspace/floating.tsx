// Adapted from zai-org/ZCode 82a618d, side-pane-full-view/{model,ConversationHost} (Apache-2.0).
// See THIRD_PARTY_NOTICES.md. The host keeps a single live thread and composer.
import { useRef, useState, type PointerEvent } from "react";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  LoaderCircle,
  MessageSquareText,
  Minus,
} from "lucide-react";
import { Button } from "../../ui/button.js";
import { Popover, PopoverTrigger, PopoverContent } from "../../ui/popover.js";
type FloatingAnchor = (typeof FLOATING_ANCHORS)[number];
const FLOATING_ANCHORS = [
  "top-left",
  "top-right",
  "left-center",
  "right-center",
  "bottom-left",
  "bottom-center",
  "bottom-right",
] as const;

const DEFAULT_FLOATING_ANCHOR: FloatingAnchor = "bottom-right";
const FLOATING_MARGIN_PX = 16;
/** 指针移动不足该距离时，⠿ 与圆形按钮按点击处理。 */
const FLOATING_DRAG_CLICK_THRESHOLD_PX = 4;
interface FloatingSize {
  readonly width: number;
  readonly height: number;
}

interface FloatingPosition {
  readonly left: number;
  readonly top: number;
}
function clampFloatingPosition(
  position: FloatingPosition,
  slot: DOMRect,
  size: FloatingSize,
): FloatingPosition {
  const maxLeft = slot.left + slot.width - size.width;
  const maxTop = slot.top + slot.height - size.height;
  return {
    left: Math.max(slot.left, Math.min(position.left, maxLeft)),
    top: Math.max(slot.top, Math.min(position.top, maxTop)),
  };
}

function resolveFloatingPosition(
  anchor: FloatingAnchor,
  slot: DOMRect,
  size: FloatingSize,
): FloatingPosition {
  const m = FLOATING_MARGIN_PX;
  const horizontal = anchor.includes("left")
    ? "start"
    : anchor.includes("right")
      ? "end"
      : "center";
  const vertical = anchor.startsWith("top")
    ? "start"
    : anchor.startsWith("bottom")
      ? "end"
      : "center";
  const left =
    horizontal === "start"
      ? slot.left + m
      : horizontal === "end"
        ? slot.left + slot.width - m - size.width
        : slot.left + (slot.width - size.width) / 2;
  const top =
    vertical === "start"
      ? slot.top + m
      : vertical === "end"
        ? slot.top + slot.height - m - size.height
        : slot.top + (slot.height - size.height) / 2;
  return clampFloatingPosition({ left, top }, slot, size);
}
function resolveNearestFloatingAnchor(
  position: FloatingPosition,
  slot: DOMRect,
  size: FloatingSize,
): FloatingAnchor {
  let best: FloatingAnchor = DEFAULT_FLOATING_ANCHOR;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const anchor of FLOATING_ANCHORS) {
    const resting = resolveFloatingPosition(anchor, slot, size);
    const distance = Math.hypot(
      resting.left - position.left,
      resting.top - position.top,
    );
    if (distance < bestDistance) {
      best = anchor;
      bestDistance = distance;
    }
  }
  return best;
}

export type FloatingMode = "composer" | "thread" | "hidden";

/** Project the same conversation onto the nearest of the seven docking points. */
export function FloatingControls({
  mode,
  change,
  onMain,
  busy,
}: {
  mode: FloatingMode;
  change: (mode: FloatingMode) => void;
  onMain: () => void;
  busy?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const drag = useRef<{
    node: HTMLElement;
    origin: DOMRect;
    slot: DOMRect;
    x: number;
    y: number;
    id: number;
    moved: boolean;
  } | null>(null);
  function end(e: PointerEvent, commit: boolean) {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const box = d.node.getBoundingClientRect();
    if (d.moved && commit) {
      const anchor = resolveNearestFloatingAnchor(box, d.slot, box);
      const host = d.node.closest<HTMLElement>("[data-floating]")!;
      host.dataset.anchor = anchor;
    }
    d.node.style.removeProperty("translate");
    delete d.node.dataset.moving;
  }
  const handle = {
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (e.button !== 0) return;
      const node =
        e.currentTarget.closest<HTMLElement>("[data-chat-column]") ??
        e.currentTarget;
      const slot = node.closest("[data-floating]")!.getBoundingClientRect();
      drag.current = {
        id: e.pointerId,
        node,
        origin: node.getBoundingClientRect(),
        slot,
        x: e.clientX,
        y: e.clientY,
        moved: false,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove(e: PointerEvent<HTMLButtonElement>) {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x,
        dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < FLOATING_DRAG_CLICK_THRESHOLD_PX)
        return;
      d.moved = true;
      const p = clampFloatingPosition(
        { left: d.origin.left + dx, top: d.origin.top + dy },
        d.slot,
        d.origin,
      );
      d.node.dataset.moving = "";
      d.node.style.translate =
        p.left - d.origin.left + "px " + (p.top - d.origin.top) + "px";
    },
    onPointerUp(e: PointerEvent<HTMLButtonElement>) {
      if (drag.current?.moved) ignoreClick.current = true;
      end(e, true);
    },
    onPointerCancel(e: PointerEvent<HTMLButtonElement>) {
      end(e, false);
    },
    onClickCapture(e: React.MouseEvent) {
      if (ignoreClick.current && e.detail) {
        e.stopPropagation();
        e.preventDefault();
      }
      ignoreClick.current = false;
    },
  };
  const ignoreClick = useRef(false);
  const minimize = () => change("hidden");
  if (mode === "hidden")
    return (
      <Button
        {...handle}
        variant="secondary"
        size="icon"
        className="chat-floating-restore touch-none"
        aria-label="恢复主对话输入框"
        title="恢复主对话输入框"
        onClick={() => change("composer")}
      >
        {busy ? (
          <LoaderCircle className="motion-safe:animate-spin" />
        ) : (
          <MessageSquareText />
        )}
      </Button>
    );
  const label = mode === "thread" ? "仅显示输入框" : "展开主对话";
  return (
    <div className="chat-floating-controls" data-menu={menu || undefined}>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label="最小化主对话"
        title="最小化主对话"
        onClick={minimize}
      >
        <Minus />
      </Button>
      <Button
        size="icon-xs"
        variant="ghost"
        aria-label={label}
        title={label}
        onClick={() => change(mode === "thread" ? "composer" : "thread")}
      >
        {mode === "thread" ? <ChevronDown /> : <ChevronUp />}
      </Button>
      {busy && (
        <LoaderCircle
          size={14}
          className="motion-safe:animate-spin"
          aria-label="主对话正在运行"
        />
      )}
      <Popover open={menu} onOpenChange={setMenu}>
        <PopoverTrigger asChild>
          <Button
            {...handle}
            className="ml-auto cursor-grab touch-none active:cursor-grabbing"
            size="icon-xs"
            variant="ghost"
            aria-label="移动主对话或打开菜单"
            title="拖动以移动 · 点击查看选项"
          >
            <GripVertical />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-44 p-1 shadow-md">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={onMain}
          >
            在全视图中打开
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={minimize}
          >
            最小化主对话
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  );
}
