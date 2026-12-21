"use client";
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  type ReactFlowProps,
} from "@xyflow/react";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import {
  useWorkbenchSlots,
  useLayoutVariable,
} from "../hooks/use-workbench-layout.js";
import {
  Fragment,
  useRef,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import {
  DirectorySidebar,
  DirectorySearch,
  DirectoryList,
} from "./directory-sidebar.js";
import { Tooltip } from "radix-ui";

export {
  ReactFlowProvider,
  useReactFlow,
  Handle,
  Position,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  useUpdateNodeInternals,
} from "@xyflow/react";

/** The application owns graph changes and validates connections before committing. */
export function MemberCanvas(props: ReactFlowProps) {
  return (
    <ReactFlow
      minZoom={0.18}
      maxZoom={2}
      deleteKeyCode={null}
      nodeDragThreshold={3}
      connectionRadius={24}
      connectionLineStyle={{
        stroke: "var(--accent)",
        strokeWidth: 2,
        strokeDasharray: "5 4",
      }}
      zoomOnDoubleClick={false}
      {...props}
    >
      <Background
        color="var(--grid)"
        variant={BackgroundVariant.Dots}
        gap={19}
        size={1.05}
      />
      {props.children}
    </ReactFlow>
  );
}

/** Outer bounds used for layout before React Flow has measured a card. */
export const memberCardHeights = {
  default: 414,
  compact: 294,
  collapsed: 116,
} as const;

const shelfKey = "hutianOS.memberCanvas.shelfWidth";
function savedShelfWidth() {
  try {
    const saved = Number(localStorage.getItem(shelfKey));
    if (saved >= 240 && saved <= 480) return saved;
  } catch {
    /* storage may be disabled */
  }
  return null;
}

/** A local width override survives tab changes, while reset follows the live default. */
export function MemberShelf({
  heading,
  children,
}: {
  heading: ReactNode;
  children: ReactNode;
}) {
  const [width, setWidth] = useState<number | null>(savedShelfWidth);
  const [maximum, setMax] = useState(480);
  const defaultWidth = parseFloat(useLayoutVariable("--mc-shelf")) || 288;
  const drag = useRef<{
    id: number;
    x: number;
    width: number;
    initial: number | null;
  } | null>(null);
  const pane = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const parent = pane.current?.parentElement;
    if (!parent) return;
    const resize = new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width;
      setMax(
        Math.max(
          240,
          Math.min(
            480,
            Math.floor(
              matchMedia("(max-width: 984px)").matches ? w - 32 : w * 0.46,
            ),
          ),
        ),
      );
    });
    resize.observe(parent);
    return () => resize.disconnect();
  }, []);
  const clamp = (n: number) => Math.min(maximum, Math.max(240, Math.round(n)));
  const current = clamp(width ?? defaultWidth);
  function save(n: number | null) {
    const value = n === null ? null : clamp(n);
    setWidth(value);
    try {
      if (value === null) localStorage.removeItem(shelfKey);
      else localStorage.setItem(shelfKey, String(value));
    } catch {
      /* keep the current session usable */
    }
  }
  return (
    <DirectorySidebar
      aria-label="成员画布侧栏"
      heading={heading}
      ref={pane}
      style={{ width: current }}
    >
      {children}
      <div
        className="shelfResize"
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="调整列表宽度"
        aria-valuemin={240}
        aria-valuemax={maximum}
        aria-valuenow={current}
        aria-valuetext={current + " 像素"}
        title="拖动调整列表宽度，双击恢复默认宽度"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            id: e.pointerId,
            x: e.clientX,
            width: current,
            initial: width,
          };
        }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (start?.id === e.pointerId)
            setWidth(clamp(start.width + e.clientX - start.x));
        }}
        onPointerUp={(e) => {
          const start = drag.current;
          if (start?.id !== e.pointerId) return;
          drag.current = null;
          if (e.clientX !== start.x) save(start.width + e.clientX - start.x);
          else setWidth(start.initial);
        }}
        onLostPointerCapture={() => {
          if (drag.current) setWidth(drag.current.initial);
          drag.current = null;
        }}
        onDoubleClick={() => save(null)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 32 : 8;
          switch (e.key) {
            case "ArrowLeft":
              save(current - step);
              break;
            case "ArrowRight":
              save(current + step);
              break;
            case "Home":
              save(null);
              break;
            default:
              return;
          }
          e.preventDefault();
          e.stopPropagation();
        }}
      />
    </DirectorySidebar>
  );
}

export function useMemberGeometry() {
  return useLayoutVariable("--mc-geometry");
}
export function memberCardMetrics() {
  const style =
    typeof document === "undefined"
      ? null
      : getComputedStyle(document.documentElement);
  const [width, height] = (
    style?.getPropertyValue("--mc-geometry").trim() || ""
  ).split(/\s+/);
  const order = style?.getPropertyValue("--os-member-rows-slots").trim();
  return {
    width: Number(width) || 328,
    height: Number(height) || memberCardHeights.default,
    order: order ? order.split(/\s+/) : memberRows,
  };
}
export const memberRows = [
  "identity",
  "soul",
  "job",
  "runtime",
  "memory",
  "knowledge",
] as const;
const memberActions = ["chat", "menu", "collapse"] as const;
export function MemberCardRows({
  children,
}: {
  children: (key: (typeof memberRows)[number]) => ReactNode;
}) {
  const rows = useWorkbenchSlots("member-rows", memberRows);
  return (
    <div className="rows">
      {rows.map((key) => (
        <Fragment key={key}>{children(key)}</Fragment>
      ))}
    </div>
  );
}

export function MemberCardHeader({
  cover,
  portrait,
  name,
  role,
  chat,
  menu,
  collapsed,
  onToggle,
  remove,
}: {
  cover: string;
  portrait: ReactNode;
  name: ReactNode;
  role: string;
  chat: ReactNode;
  menu: ReactNode;
  collapsed: boolean;
  onToggle: () => void;
  remove?: ReactNode;
}) {
  const Toggle = collapsed ? ChevronDown : ChevronUp;
  const order = useWorkbenchSlots("member-actions", memberActions);
  const label = collapsed ? "展开成员" : "折叠成员";
  const buttons = {
    chat,
    menu,
    collapse: (
      <button
        type="button"
        className="ib"
        title={label}
        aria-label={label}
        aria-expanded={!collapsed}
        onClick={onToggle}
      >
        <Toggle size={16} />
      </button>
    ),
  };
  return (
    <div className="memberTop">
      <img className="banner" src={cover} draggable={false} alt="" />
      {portrait}
      <div className="identityTitle">
        <strong className="ell">{name}</strong>
        <div className="ell">{role}</div>
      </div>
      <div className="nodeTools nodrag nopan">
        {order.map((key) => (
          <span key={key} data-mc-action={key}>
            {buttons[key]}
          </span>
        ))}
        {remove}
      </div>
    </div>
  );
}

export interface NodeTemplate {
  kind: string;
  label: string;
  hint: string;
  icon: ReactNode;
}

/** A drop transfers the type key alone. Never serialize instance data to the clipboard. */
export function NodePalette({
  templates,
  onAdd,
}: {
  templates: readonly NodeTemplate[];
  onAdd: (key: string) => void;
}) {
  const [q, search] = useState("");
  const visible = templates.filter((t) =>
    (t.label + " " + t.hint).toLowerCase().includes(q.toLowerCase().trim()),
  );
  return (
    <>
      <DirectorySearch
        placeholder="搜索节点模板"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div className="sub">
        节点模板<span>点击或拖入画布</span>
      </div>
      <DirectoryList className="palette" aria-label="节点模板">
        {visible.map(({ kind, label, hint, icon }) => (
          <button
            key={kind}
            className="libRow"
            data-template={kind}
            draggable
            aria-label={"添加" + label + "节点"}
            title={hint}
            onDragStart={(e) => {
              e.dataTransfer.setData("application/x-hutian-template", kind);
              e.dataTransfer.effectAllowed = "copy";
            }}
            onClick={() => onAdd(kind)}
          >
            {icon}
            <div className="ell">
              <b className="ell">{label}</b>
              <small className="ell">{hint}</small>
            </div>
            <GripVertical size={14} />
          </button>
        ))}
        {!visible.length && <p>没有匹配的模板</p>}
      </DirectoryList>
    </>
  );
}

export function PanelToggle({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  const Icon = active ? PanelRightClose : PanelRightOpen;
  const action = (active ? "收起" : "展开") + label + "面板";
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button
          className="ib nodrag nopan rowAction"
          aria-label={action}
          aria-expanded={active}
          onClick={onClick}
        >
          <Icon size={19} aria-hidden="true" />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content
        className="panelTip"
        side="right"
        sideOffset={9}
        collisionPadding={10}
      >
        {action}
        {active && <span> · 保留连接</span>}
      </Tooltip.Content>
    </Tooltip.Root>
  );
}
