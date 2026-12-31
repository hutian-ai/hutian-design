"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Handle,
  Position,
  useReactFlow,
  type NodeProps,
  type Node,
} from "@xyflow/react";
import {
  ChevronDown,
  ChevronUp,
  Circle,
  Eye,
  Lock,
  Maximize,
  Minus,
  Pause,
  Play,
  Plus,
  Search,
  Unlock,
} from "lucide-react";
import { Button } from "./button.js";
import {
  DirectorySidebar,
  DirectoryList,
  useDirectoryResize,
  useDirectoryCollapse,
} from "./directory-sidebar.js";
import { useLayoutVariable } from "../hooks/use-workbench-layout.js";
import { WorkbenchSearch } from "./workbench-page.js";

export type CanvasCard = {
  id: string;
  title: string;
  icon: ReactNode;
  body: ReactNode;
  footer: ReactNode;
  detail: () => void;
  tools?: ReactNode;
  caption?: string;
  selected?: boolean;
};
export type CanvasEvent = {
  id: string;
  label: string;
  note: string;
  time: string;
  node?: string;
  open?: () => void;
};

type FlowCard = Node<{ root: boolean }, "card">;
const Cards = createContext<{ items: CanvasCard[]; highlight?: string }>({
  items: [],
});

function GraphNode({ id, data }: NodeProps<FlowCard>) {
  const { items, highlight } = useContext(Cards);
  const item = items.find((n) => n.id === id);
  if (!item) return null;
  return (
    <article
      className="relation-card"
      data-main={data.root || undefined}
      data-highlight={highlight === id || undefined}
      data-current={item.selected || undefined}
    >
      {!data.root && (
        <Handle type="target" position={Position.Top} isConnectable={false} />
      )}
      <header>
        {item.icon}
        <strong title={item.title}>{item.title}</strong>
        <div className="nodrag">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`查看${item.title}详情`}
            title="查看详情"
            onClick={item.detail}
          >
            <Eye />
          </Button>
          {item.tools}
        </div>
      </header>
      <div className="relation-info nodrag nowheel">{item.body}</div>
      <footer className="nodrag">{item.footer}</footer>
      {data.root && items.length > 1 && (
        <Handle
          type="source"
          position={Position.Bottom}
          isConnectable={false}
        />
      )}
    </article>
  );
}
const types = { card: GraphNode };

function Scene({
  items,
  highlight,
  locked,
  compact,
}: {
  items: CanvasCard[];
  highlight?: string;
  locked: boolean;
  compact: boolean;
}) {
  const { fitView } = useReactFlow();
  const root = useRef<HTMLDivElement>(null);
  const n = items.length - 1;
  const width = compact ? 166 : n <= 2 ? 226 : n === 3 ? 178 : 170;
  const gap = !compact && n === 2 ? 22 : 14;
  const cols = Math.min(compact ? 2 : 4, n);

  const nodes: FlowCard[] = items.map((item, i) => {
    const index = i - 1,
      row = i ? Math.floor(index / cols) : 0;
    const size = Math.min(cols, n - row * cols);
    return {
      id: item.id,
      type: "card",
      data: { root: i === 0 },
      ariaLabel: item.title,
      style: { width: i ? width : 328 },
      position:
        i === 0
          ? { x: -164, y: 0 }
          : {
              x: ((index % cols) - (size - 1) / 2) * (width + gap) - width / 2,
              y: compact ? 280 + row * 175 : 298 + row * 196,
            },
    };
  });
  const edges = items.slice(1).map((item) => ({
    id: "edge-" + item.id,
    source: items[0].id,
    target: item.id,
    label: item.caption,
    style: {
      stroke:
        highlight === item.id || item.selected
          ? "var(--chat-action)"
          : "var(--muted-foreground)",
      strokeWidth: 1.1,
    },
    labelStyle: { fontSize: 12, fill: "var(--muted-foreground)" },
    labelBgStyle: { fill: "var(--background)" },
  }));
  useEffect(() => {
    if (!root.current) return;
    const observer = new ResizeObserver(() => {
      void fitView({ padding: 0.055, maxZoom: 1.04 });
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [fitView]);
  return (
    <div
      ref={root}
      className="relation-graph"
      data-compact={compact || undefined}
    >
      <Cards.Provider value={{ items, highlight }}>
        <ReactFlow<FlowCard>
          defaultNodes={nodes}
          edges={edges}
          nodeTypes={types}
          minZoom={0.25}
          maxZoom={1.65}
          fitView
          fitViewOptions={{ padding: 0.055, maxZoom: 1.04 }}
          nodesConnectable={false}
          nodesDraggable={!locked}
          panOnDrag={!locked}
          zoomOnScroll={!locked}
          zoomOnPinch={!locked}
          zoomOnDoubleClick={false}
          deleteKeyCode={null}
          elementsSelectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          attributionPosition="bottom-right"
          aria-label="关系画布"
        />
      </Cards.Provider>
    </div>
  );
}
type Props = {
  title: string;
  placeholder: string;
  search: string;
  onSearch: (value: string) => void;
  filters: { id: string; label: string }[];
  filter: string;
  onFilter: (value: string) => void;
  directory: ReactNode;
  /** A stable, page-specific key keeps different canvases independent. */
  directoryStorageKey?: string;
  /** A custom editing surface shares the directory without the playback controls. */
  editor?: ReactNode;
  count: ReactNode;
  items: CanvasCard[];
  actions: ReactNode;
  events: CanvasEvent[];
  eventError?: string;
  empty: ReactNode;
  onHistory: () => void;
};
export function RelationshipCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Explorer {...props} />
    </ReactFlowProvider>
  );
}
function Explorer(props: Props) {
  const {
    title,
    search,
    onSearch,
    placeholder,
    filters,
    filter,
    onFilter,
    directory,
    count,
    items,
    actions,
    events,
    eventError,
    empty,
    onHistory,
  } = props;
  const storageKey =
    props.directoryStorageKey ?? "relationship.directory." + title;
  const collapse = useDirectoryCollapse(storageKey);
  const [hideEvents, setHideEvents] = useState(false);
  const [panel, setPanel] = useState<"list" | "time" | null>(null);
  const [locked, setLocked] = useState(false);
  const [follow, setFollow] = useState(true);
  const [cursor, setCursor] = useState<string>();
  const [playing, setPlaying] = useState(false);
  const [compact, setCompact] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!stage.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setCompact(entry.contentRect.width < 520);
    });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  const scene = JSON.stringify(items.map((n) => n.id));
  const current = events.findIndex((e) => e.id === cursor);
  const event = events[current];
  const timeline = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [canvasWidth, setCanvasWidth] = useState(0);
  useEffect(() => {
    if (!host.current) return;
    const observer = new ResizeObserver(([entry]) =>
      setCanvasWidth(entry.contentRect.width),
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  const resize = useDirectoryResize({
    storageKey,
    defaultWidth: parseFloat(useLayoutVariable("--os-directory")) || 226,
    minWidth: 220,
    // Leave space for the stage and, during playback, the right timeline.
    maxWidth: Math.min(
      480,
      canvasWidth - 460 - (hideEvents || props.editor ? 0 : 276),
    ),
    label: "调整" + title + "宽度",
  });
  const listWidth =
    canvasWidth >= 952 && !collapse.collapsed ? resize.width : 0;
  const graph = useReactFlow();
  function seek(i: number) {
    setPlaying(false);
    setCursor(events[i]?.id);
  }
  useEffect(() => {
    setCursor(undefined);
    setPlaying(false);
  }, [scene]);
  useEffect(() => {
    if (!playing) return;
    if (current < 0 || current === events.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setCursor(events[current + 1].id),
      1450,
    );
    return () => window.clearTimeout(timer);
  }, [playing, current, events]);
  useEffect(() => {
    if (!event) return;
    timeline.current
      ?.querySelector('[aria-current="step"]')
      ?.scrollIntoView({ block: "nearest" });
    if (follow && !locked && event.node) {
      const node = graph.getNode(event.node);
      const area = host.current?.querySelector(".relation-graph");
      if (area && node?.measured?.width && node.measured.height) {
        const { x, y, zoom } = graph.getViewport();
        const left = x + node.position.x * zoom;
        const top = y + node.position.y * zoom;
        if (
          left >= 0 &&
          top >= 0 &&
          left + node.measured.width * zoom <= area.clientWidth &&
          top + node.measured.height * zoom <= area.clientHeight
        )
          return;
        void graph.setCenter(
          node.position.x + node.measured.width / 2,
          node.position.y + node.measured.height / 2,
          { zoom, duration: 240 },
        );
      }
    }
  }, [event?.id, event?.node, follow, locked, graph]);
  function toggle(side: "list" | "time") {
    if ((host.current?.clientWidth ?? 0) < 952)
      setPanel((p) => (p === side ? null : side));
    else if (side === "time") setHideEvents((v) => !v);
  }
  return (
    <section
      className="relation-canvas"
      style={{ "--relation-list-width": `${listWidth}px` } as CSSProperties}
      data-editing={props.editor ? "" : undefined}
      aria-label={title + "关系画布"}
      ref={host}
      data-time={hideEvents || props.editor ? "closed" : "open"}
      data-panel={panel ?? ""}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !e.defaultPrevented) setPanel(null);
      }}
    >
      {panel && (
        <button
          className="relation-backdrop"
          aria-label="返回画布"
          onClick={() => setPanel(null)}
        />
      )}
      <button
        className="relation-tab relation-left"
        onClick={() => toggle("list")}
      >
        <ChevronDown />
        {title}
      </button>
      <DirectorySidebar
        className="relation-directory"
        collapse={canvasWidth >= 952 ? collapse : undefined}
        aria-label={title}
        resize={canvasWidth >= 952 ? resize : undefined}
        heading={
          <>
            {canvasWidth >= 952 ? (
              <strong className="mr-auto pl-2">{title}</strong>
            ) : (
              <button onClick={() => toggle("list")} title="收起目录">
                <ChevronUp />
                {title}
              </button>
            )}
            <button
              aria-label="聚焦搜索"
              onClick={() => host.current?.querySelector("input")?.focus()}
            >
              <Search />
            </button>
          </>
        }
      >
        <WorkbenchSearch
          label={placeholder}
          placeholder={placeholder}
          value={search}
          maxLength={300}
          onValueChange={onSearch}
        />
        <nav aria-label={title + "筛选"}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => onFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </nav>
        <DirectoryList
          aria-label={title + "列表"}
          className="relation-rows"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("[data-pick]"))
              setPanel(null);
          }}
        >
          {directory}
        </DirectoryList>
        <footer>{count}</footer>
      </DirectorySidebar>
      <div className="relation-stage" ref={stage}>
        {props.editor ??
          (items.length ? (
            <>
              <div className="relation-badge" title={items[0].title}>
                {items[0].title}
              </div>
              <Scene
                key={scene + compact}
                compact={compact}
                items={items}
                highlight={event?.node}
                locked={locked}
              />
            </>
          ) : (
            empty
          ))}
      </div>
      {!props.editor && (
        <>
          <button
            className="relation-tab relation-right"
            onClick={() => toggle("time")}
          >
            <ChevronDown />
            时间线
          </button>
          <aside className="relation-events">
            <header>
              <button onClick={() => toggle("time")} title="收起时间线">
                <ChevronUp />
                时间线
              </button>
              <small>{events.length} 条</small>
            </header>
            {events.length > 0 ? (
              <>
                <div className="relation-play">
                  <button onClick={() => seek(0)}>起点</button>
                  <button
                    disabled={events.length < 2}
                    onClick={() => {
                      if (
                        !playing &&
                        (current < 0 || current === events.length - 1)
                      )
                        setCursor(events[0].id);
                      setPlaying(!playing);
                    }}
                  >
                    {playing ? <Pause /> : <Play />}
                    {playing ? "暂停" : "回放"}
                  </button>
                  <button onClick={() => seek(events.length - 1)}>最新</button>
                </div>
                <button
                  className="relation-follow"
                  aria-pressed={follow}
                  onClick={() => setFollow(!follow)}
                >
                  <Maximize />
                  跟随节点 <span>{follow ? "开" : "关"}</span>
                </button>
                <div className="relation-stream" ref={timeline}>
                  {events.map((item, i) => (
                    <button
                      key={item.id}
                      title={item.note}
                      aria-current={i === current ? "step" : undefined}
                      onClick={() => seek(i)}
                    >
                      <Circle />
                      <span>{item.label}</span>
                      <time dateTime={item.time}>
                        {new Date(item.time).toLocaleString("zh-CN", {
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })}
                      </time>
                    </button>
                  ))}
                </div>
                {event && (
                  <div className="relation-note">
                    {event.note}
                    {event.open && (
                      <button onClick={event.open}>打开记录 ↗</button>
                    )}
                  </div>
                )}
              </>
            ) : (
              !eventError && <p>暂无工作记录</p>
            )}
            {eventError && <p role="status">{eventError}</p>}
            <footer>
              <button onClick={onHistory}>查看记录</button>
            </footer>
          </aside>
          {items.length > 0 && (
            <div
              className="relation-zoom"
              style={listWidth ? { left: listWidth + 15 } : undefined}
            >
              <Button
                size="icon-sm"
                variant="ghost"
                title="放大"
                aria-label="放大"
                onClick={() => void graph.zoomIn({ duration: 150 })}
              >
                <Plus />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                title="缩小"
                aria-label="缩小"
                onClick={() => void graph.zoomOut({ duration: 150 })}
              >
                <Minus />
              </Button>
              <Button
                size="icon-sm"
                variant="ghost"
                title="适应画布"
                aria-label="适应画布"
                onClick={() =>
                  void graph.fitView({
                    duration: 200,
                    padding: 0.055,
                    maxZoom: 1.04,
                  })
                }
              >
                <Maximize />
              </Button>

              <Button
                size="icon-sm"
                variant="ghost"
                title={locked ? "解锁画布" : "锁定画布"}
                aria-label={locked ? "解锁画布" : "锁定画布"}
                aria-pressed={locked}
                onClick={() => setLocked(!locked)}
              >
                {locked ? <Lock /> : <Unlock />}
              </Button>
            </div>
          )}
          <div className="relation-actions">{actions}</div>
        </>
      )}
    </section>
  );
}
