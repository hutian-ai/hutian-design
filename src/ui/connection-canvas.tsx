"use client";

import {
  Handle,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useNodeId,
  useNodesState,
  useReactFlow,
  useStore,
  useStoreApi,
  useUpdateNodeInternals,
  type Edge,
  type Node,
  type NodeProps,
  type OnConnectEnd,
} from "@xyflow/react";
import { Lock, Maximize, Minus, Plus, Unlock } from "lucide-react";
import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { shallow } from "zustand/shallow";
import { Button } from "./button.js";

export type ConnectionLink = {
  source: string;
  target: string;
  state: "active" | "pending" | "removed" | "offline" | "muted";
};

export type ConnectionCanvasProps = {
  sceneKey: string;
  left: ReactNode[];
  right: ReactNode[];
  links: ConnectionLink[];
  onConnect: (source: string, target: string) => void;
  onDropEmpty?: (source: string) => void;
  disabled?: boolean;
};

const Canvas = createContext<ConnectionCanvasProps | null>(null);

type CardNode = Node<
  { column: "left" | "right"; index: number },
  "connectionCard"
>;

function Card({ id, data }: NodeProps<CardNode>) {
  const canvas = useContext(Canvas);
  const card = canvas?.[data.column][data.index];
  const update = useUpdateNodeInternals();
  // Rows can change order even when the card keeps the same measured height.
  useLayoutEffect(() => {
    update(id);
  }, [card, id, update]);
  return (
    <div className="connection-card" onScrollCapture={() => update(id)}>
      {card}
    </div>
  );
}

const nodeTypes = { connectionCard: Card };

export function ConnectionPort({
  id,
  side,
  active,
  label,
}: {
  id: string;
  side: "left" | "right";
  active?: boolean;
  label: string;
}) {
  const canvas = useContext(Canvas);
  const node = useNodeId();
  // Narrow view renders the same card contents with only their inline controls.
  if (!canvas || !node) return null;
  const source = side === "right";
  const pick = source && !canvas.disabled ? canvas.onDropEmpty : undefined;
  return (
    <Handle
      id={id}
      className="connection-port nodrag"
      position={source ? Position.Right : Position.Left}
      type={source ? "source" : "target"}
      data-active={active || undefined}
      isConnectable={!canvas.disabled}
      isConnectableStart={source && !canvas.disabled}
      isConnectableEnd={!source && !canvas.disabled}
      title={label}
      aria-label={label}
      role={pick ? "button" : undefined}
      tabIndex={pick ? 0 : undefined}
      onClick={pick ? () => pick(id) : undefined}
      onKeyDown={(event) => {
        if (pick && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          pick(id);
        }
      }}
    />
  );
}

function columns(left: ReactNode[], right: ReactNode[]): CardNode[] {
  return (["left", "right"] as const).flatMap((column) =>
    (column === "left" ? left : right).map((_, index) => ({
      id: column + index,
      type: "connectionCard",
      data: { column, index },
      style: { width: column === "left" ? 310 : 280 },
      dragHandle: ".connection-drag",
      position: { x: 0, y: 0 },
    })),
  );
}

function Toolbar({
  reset,
  locked,
  toggle,
}: {
  reset: () => void;
  locked: boolean;
  toggle: () => void;
}) {
  const graph = useReactFlow();
  const zoom = useStore((state) => Math.round(state.transform[2] * 100));
  return (
    <div className="connection-tools" role="group" aria-label="画布视图">
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={locked}
        onClick={() => void graph.zoomOut()}
        aria-label="缩小"
      >
        <Minus />
      </Button>
      <Button
        type="button"
        size="sm"
        variant="ghost"
        disabled={locked}
        onClick={() => void graph.zoomTo(1)}
        title="原始大小"
      >
        {zoom}%
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={locked}
        onClick={() => void graph.zoomIn()}
        aria-label="放大"
      >
        <Plus />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        disabled={locked}
        onClick={reset}
        aria-label="复位并适应画布"
        title="复位并适应画布"
      >
        <Maximize />
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-pressed={locked}
        onClick={toggle}
        title={locked ? "解锁画布" : "锁定画布"}
        aria-label={locked ? "解锁画布" : "锁定画布"}
      >
        {locked ? <Lock /> : <Unlock />}
      </Button>
    </div>
  );
}

// Read the measured handles instead of assuming which port belongs to each card.
// An edge is visible only while both ends are on this canvas.
function useLinks(links: ConnectionLink[]) {
  const owners = useStore((state) => {
    const ports = new Map<string, string>();
    for (const { id, internals } of state.nodeLookup.values()) {
      const bounds = internals.handleBounds;
      for (const list of [bounds?.source, bounds?.target]) {
        for (const handle of list ?? [])
          if (handle.id) ports.set(handle.id, id);
      }
    }
    return ports;
  }, shallow);
  const edges: Edge[] = [];
  for (const { source, target, state } of links) {
    const from = owners.get(source);
    const to = owners.get(target);
    if (!from || !to) continue;
    edges.push({
      id: JSON.stringify([source, target, state]),
      source: from,
      target: to,
      sourceHandle: source,
      targetHandle: target,
      className: "connection-" + state,
      interactionWidth: 0,
    });
  }
  return edges;
}

function Graph({ width, height }: { width: number; height: number }) {
  const props = useContext(Canvas)!;
  const id = useId();
  const [nodes, setNodes, onNodesChange] = useNodesState(
    columns(props.left, props.right),
  );
  const edges = useLinks(props.links);
  const [locked, setLocked] = useState(false);
  const manuallyMoved = useRef(false);
  const graph = useReactFlow<CardNode>();
  const store = useStoreApi();
  const sizes = nodes.map((n) => n.measured?.height ?? 0);
  const ready = sizes.length > 0 && sizes.every(Boolean);

  function reset() {
    if (!ready) return;
    manuallyMoved.current = false;
    const gutter = Math.max(76, Math.min(140, width - 640));
    const h = { left: 0, right: 0 };
    const next = nodes.map((n, i) => {
      const column = n.data.column;
      const y = h[column];
      h[column] += sizes[i] + 20;
      return { ...n, position: { x: column === "left" ? 0 : 310 + gutter, y } };
    });
    const fullHeight = Math.max(h.left, h.right) - 20;
    for (const n of next)
      n.position.y += (fullHeight + 20 - h[n.data.column]) / 2;
    setNodes(next);
    const total = 590 + gutter;
    const zoom = Math.max(
      0.25,
      Math.min(1.12, (width - 32) / total, (height - 20) / fullHeight),
    );
    void graph.setViewport({
      x: (width - total * zoom) / 2,
      y: (height - fullHeight * zoom) / 2,
      zoom,
    });
  }

  useLayoutEffect(() => {
    if (manuallyMoved.current) {
      void graph.fitView({ padding: 0.06, maxZoom: 1.12 });
    } else reset();
  }, [width, height, sizes.join(",")]);

  useLayoutEffect(() => {
    // Escape cancels the live wire before the application handles pending edits.
    function cancel(event: KeyboardEvent) {
      const state = store.getState();
      if (event.key !== "Escape" || !state.connection.inProgress) return;
      event.preventDefault();
      state.cancelConnection();
    }
    window.addEventListener("keydown", cancel, true);
    return () => window.removeEventListener("keydown", cancel, true);
  }, [store]);

  const end: OnConnectEnd = (event, state) => {
    const source = state.fromHandle?.id;
    if (
      props.disabled ||
      !source ||
      event.type === "touchcancel" ||
      !store.getState().connection.inProgress
    )
      return;
    if (state.isValid && state.toHandle?.id) {
      props.onConnect(source, state.toHandle.id);
      return;
    }
    const pointer = "changedTouches" in event ? event.changedTouches[0] : event;
    if (!pointer) return;
    const hit = document.elementFromPoint(pointer.clientX, pointer.clientY);
    if (hit?.closest(".react-flow")?.id !== id) return;
    const target = hit.closest<HTMLElement>("[data-connection-target]")?.dataset
      .connectionTarget;
    if (target) props.onConnect(source, target);
    else if (hit.classList.contains("react-flow__pane"))
      props.onDropEmpty?.(source);
  };

  return (
    <>
      <div
        className="connection-stage"
        style={{ visibility: ready ? "visible" : "hidden" }}
      >
        <ReactFlow<CardNode>
          id={id}
          nodes={nodes}
          onNodesChange={onNodesChange}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodeDragStart={() => {
            manuallyMoved.current = true;
          }}
          nodesDraggable={!locked}
          nodesConnectable={!props.disabled}
          connectOnClick={false}
          connectionDragThreshold={3}
          connectionRadius={14}
          onConnectEnd={end}
          panOnDrag={!locked}
          zoomOnScroll={!locked}
          zoomOnPinch={!locked}
          zoomOnDoubleClick={false}
          onDoubleClick={(event) => {
            if (
              !locked &&
              (event.target as Element).classList.contains("react-flow__pane")
            )
              reset();
          }}
          minZoom={0.25}
          maxZoom={1.85}
          deleteKeyCode={null}
          elementsSelectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          aria-label="连接画布"
        />
      </div>
      <Toolbar
        locked={locked}
        reset={reset}
        toggle={() => setLocked(!locked)}
      />
    </>
  );
}

export function ConnectionCanvas(props: ConnectionCanvasProps) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ width: number; height: number }>();
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      setSize({ width: contentRect.width, height: contentRect.height });
    });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);
  const scene = JSON.stringify([
    props.sceneKey,
    props.left.length,
    props.right.length,
  ]);
  return (
    <div ref={root} className="connection-canvas">
      {size &&
        (size.width < 545 || size.height < 355 ? (
          <div className="connection-stack" key={props.sceneKey}>
            {props.left}
            {props.right}
          </div>
        ) : (
          <Canvas.Provider value={props}>
            <ReactFlowProvider key={scene}>
              <Graph width={size.width} height={size.height - 44} />
            </ReactFlowProvider>
          </Canvas.Provider>
        ))}
    </div>
  );
}
