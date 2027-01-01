import { lazy, Suspense, useRef, useState, useLayoutEffect } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  CircleCheck,
  Columns3,
  GitFork,
  Maximize2,
  Minimize2,
  MessagesSquare,
  Network,
  Radio,
} from "lucide-react";
import { Button } from "../../../../src/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../../src/ui/dropdown-menu";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../../../src/ui/tabs";
import { AnimatePresence } from "motion/react";
import {
  SpatialGroup,
  SpatialItem,
  SpatialLayer,
} from "../../../../src/ui/spatial-motion";
import { PreviewTools } from "./parts";
import { PlaybackControls, usePlayback } from "./playback";
import { OrganizationView, ProjectIcon } from "./organization-view";
import { ProjectBoard } from "./project-board";
import {
  advance,
  executionTaskId,
  initialProjects,
  newProject,
  plan,
  type Move,
  type Lane,
  type Task,
} from "./workspace-model";
import "./workspace-scene.css";

const ChatDemo = lazy(() => import("./chat-demos"));
const views = [
  { id: "organization", name: "组织全景", icon: Network },
  { id: "board", name: "项目看板", icon: Columns3 },
  { id: "execution", name: "执行过程", icon: MessagesSquare },
] as const;
type View = (typeof views)[number]["id"];

function Scene({
  start,
  reset,
  expanded,
  expand,
}: {
  start: View;
  reset: (view: View) => void;
  expanded: boolean;
  expand: () => void;
}) {
  const [view, setView] = useState<View>(start);
  const [chatMounted, setChatMounted] = useState(start === "execution");
  const [projects, update] = useState(initialProjects);
  const [selected, select] = useState(initialProjects[0].id);
  const project = projects.find((p) => p.id === selected) ?? projects[0];
  const [batch, report] = useState<Move[]>([]);
  const latest = batch[0];
  const linked = project.tasks.find((t) => t.id === executionTaskId);
  const recent = project.tasks.find((t) => t.id === latest?.task);
  const [run, prepare] = useState(initialProjects[0]);
  const script = plan(run);
  const workspace = useRef<HTMLDivElement>(null);
  const returnTarget = useRef<string | null>(null);
  const origin = useRef(0);
  const playback = usePlayback({
    length: script.length,
    interval: 1850,
    onStep: (i) => {
      const event = script[i];
      if (!event) return;
      // Replaying only rewinds the current demonstration. Manual edits
      // establish a fresh starting snapshot and never get rolled back.
      update((list) =>
        list.map((p) =>
          p.id === run.id ? advance(i === 0 ? run : p, event) : p,
        ),
      );
      report(event);
    },
  });
  function navigate(next: string) {
    if (next !== "organization" && next !== "board" && next !== "execution")
      return;
    if (next === "execution") {
      playback.pause();
      setChatMounted(true);
    }
    setView(next);
  }
  function enter(id: string) {
    if (id !== selected) {
      const next = projects.find((p) => p.id === id);
      if (!next) return;
      playback.reset();
      select(id);
      prepare(next);
      report([]);
    }
    origin.current =
      workspace.current?.querySelector(".ws-map")?.scrollTop ?? 0;
    returnTarget.current = ".ws-back";
    setView("board");
  }
  function back() {
    returnTarget.current = '[data-project="' + selected + '"]';
    setView("organization");
  }
  function create(name: string) {
    const next = newProject("custom-" + projects.length, name);
    update([...projects, next]);
    select(next.id);
    prepare(next);
    report([]);
    playback.reset();
    returnTarget.current = ".ws-back";
    setView("board");
  }
  function applyMoves(moves: Move[]) {
    const next = advance(project, moves);
    update(projects.map((p) => (p.id === selected ? next : p)));
    report(moves);
    playback.reset();
    prepare(next);
  }
  function move(task: Task, to: Lane) {
    applyMoves([{ task: task.id, to }]);
  }
  useLayoutEffect(() => {
    const root = workspace.current;
    if (!root || !returnTarget.current) return;
    const map = view === "organization" ? root.querySelector(".ws-map") : null;
    if (map) map.scrollTop = origin.current;
    const target = root.querySelector<HTMLElement>(returnTarget.current);
    returnTarget.current = null;
    if (!target) return;
    const raf = requestAnimationFrame(() => {
      target.focus({ preventScroll: true });
      if (map) target.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    return () => cancelAnimationFrame(raf);
  }, [view, selected]);
  const scope =
    view === "organization" ? projects.flatMap((p) => p.tasks) : project.tasks;
  const active = scope.filter(
    (t) => t.lane === "进行中" || t.lane === "核验中",
  ).length;
  const pending = scope.filter((t) => t.lane === "待确认").length;
  const done = project.tasks.filter((t) => t.lane === "已完成").length;
  const playing = playback.status === "playing";
  return (
    <Tabs
      className="docs-preview ws-preview"
      data-expanded={expanded}
      ref={workspace}
      value={view}
      onValueChange={navigate}
    >
      <div className="docs-preview-toolbar">
        <TabsList aria-label="工作场景">
          {views.map(({ id, name, icon: Icon }) => (
            <TabsTrigger value={id} key={id}>
              <Icon />
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="ws-tools">
          <PreviewTools onReset={() => reset(view)} />
          <Button
            size="icon-sm"
            variant="ghost"
            onClick={expand}
            aria-label={expanded ? "退出大屏预览" : "大屏预览"}
            title={expanded ? "退出大屏预览" : "大屏预览"}
          >
            {expanded ? <Minimize2 /> : <Maximize2 />}
          </Button>
        </div>
      </div>
      <SpatialGroup>
        <div className="docs-stage ws-stage">
          {view !== "execution" && (
            <TabsContent
              value={view}
              className="ws-workspace"
              onKeyDown={(e) => {
                if (
                  e.key === "Escape" &&
                  !e.defaultPrevented &&
                  view === "board" &&
                  e.currentTarget.contains(e.target as Node)
                ) {
                  e.preventDefault();
                  back();
                }
              }}
            >
              <div className="ws-header">
                {view === "board" ? (
                  <>
                    <Button
                      className="ws-back"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="返回组织全景"
                      title="返回组织全景"
                      onClick={back}
                    >
                      <ArrowLeft />
                    </Button>
                    <DropdownMenu
                      onOpenChange={(open) => {
                        if (open) playback.pause();
                      }}
                    >
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ws-switch"
                          title={project.name}
                        >
                          <ProjectIcon id={project.id} />
                          <strong>{project.name}</strong>
                          <ChevronDown />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="max-w-72">
                        {projects.map((p) => (
                          <DropdownMenuItem
                            key={p.id}
                            onSelect={() => enter(p.id)}
                          >
                            <ProjectIcon id={p.id} />
                            <span className="truncate">{p.name}</span>
                            {p.id === selected && <Check className="ml-auto" />}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </>
                ) : (
                  <>
                    <GitFork className="ws-fork" size={16} />
                    <strong>协作全景</strong>
                  </>
                )}
                <span className="ws-header-note">
                  {view === "board"
                    ? done + "/" + project.tasks.length + " 已完成"
                    : "本地演示 · " + project.name}
                </span>
                <div className="ws-header-end">
                  {view === "board" && pending > 0 && (
                    <Button
                      variant="outline"
                      className="ws-approve"
                      size="sm"
                      onClick={() =>
                        applyMoves(
                          project.tasks
                            .filter((t) => t.lane === "待确认")
                            .map((t) => ({ task: t.id, to: "已完成" })),
                        )
                      }
                    >
                      <Check />
                      全部确认 {pending}
                    </Button>
                  )}
                  {script.length ? (
                    <PlaybackControls playback={playback} />
                  ) : (
                    <span>
                      {project.tasks.some((t) => t.lane === "待确认")
                        ? "等待确认"
                        : "项目完成"}
                    </span>
                  )}
                </div>
              </div>
              <AnimatePresence initial={false}>
                {view === "organization" ? (
                  <SpatialLayer key="map" className="ws-surface">
                    <OrganizationView
                      batch={batch}
                      projects={projects}
                      recent={recent}
                      openProject={enter}
                      create={create}
                      pause={playback.pause}
                    />
                  </SpatialLayer>
                ) : (
                  <SpatialLayer
                    key="board"
                    className="ws-surface ws-front"
                    foreground
                  >
                    <SpatialItem
                      key={project.id}
                      identity={"project-" + project.id}
                      resize
                      className="ws-board-wrap"
                    >
                      <ProjectBoard
                        project={project}
                        recent={recent}
                        batch={batch}
                        move={move}
                        pause={playback.pause}
                        showExecution={() => {
                          returnTarget.current =
                            '[data-state="active"][role="tab"]';
                          navigate("execution");
                        }}
                      />
                    </SpatialItem>
                  </SpatialLayer>
                )}
              </AnimatePresence>
              <div className="ws-footer">
                <span className="ws-event" role="status" title={recent?.title}>
                  {playing ? <Radio size={14} /> : <CircleCheck size={14} />}
                  <span key={latest?.task + ":" + latest?.to}>
                    {recent
                      ? recent.owner +
                        " · " +
                        recent.title +
                        " · " +
                        recent.lane
                      : view === "organization"
                        ? "选择项目进入看板"
                        : "点击任务查看详情，或拖到下一列"}
                  </span>
                </span>
                {playing && (
                  <span className="ws-counter">
                    {playback.index + 1} / {script.length}
                  </span>
                )}
                <span className="ws-counts">
                  {active} 处理中{" "}
                  <span data-lane="待确认">{pending} 待确认</span>
                </span>
              </div>
            </TabsContent>
          )}
          {chatMounted && (
            <TabsContent
              value="execution"
              forceMount
              hidden={view !== "execution"}
              className="docs-demo-paper docs-chat"
            >
              <Suspense fallback={<p role="status">正在打开执行演示…</p>}>
                <ChatDemo
                  id="execution"
                  afterPlayback={
                    linked && (
                      <Button
                        className="mt-3"
                        size="sm"
                        variant="subtle"
                        onClick={() => {
                          if (
                            linked.lane === "进行中" ||
                            linked.lane === "核验中"
                          )
                            move(linked, "待确认");
                          returnTarget.current =
                            '[data-task="' + linked.id + '"]';
                          navigate("board");
                        }}
                      >
                        <Columns3 />
                        {linked.lane === "进行中" || linked.lane === "核验中"
                          ? "提交到看板待确认"
                          : "在看板中查看任务"}
                      </Button>
                    )
                  }
                />
              </Suspense>
            </TabsContent>
          )}
        </div>
      </SpatialGroup>
      <div className="docs-scene-meta">
        <span>
          {view === "organization"
            ? "点击成员查看分工，点击项目卡进入看板。也可以从一句目标新建项目。"
            : view === "board"
              ? "演示只推进到待确认。打开任务可确认或退回，按 Esc 返回全景。"
              : "播放演示查看分工与回执，展开任一分支查看详情。"}
        </span>
        <a
          href={
            view === "execution" ? "#/chat/execution" : "#/foundations/motion"
          }
        >
          {view === "execution" ? "执行组件" : "动效规范"} →
        </a>
      </div>
    </Tabs>
  );
}

export default function WorkspaceScene({
  section,
}: {
  section?: string | null;
}) {
  const start = views.find((item) => item.id === section)?.id ?? "organization";
  const [snapshot, setSnapshot] = useState({ view: start, revision: 0 });
  const [expanded, setExpanded] = useState(section === "preview");
  return (
    <Scene
      key={snapshot.revision}
      start={snapshot.view}
      expanded={expanded}
      expand={() => setExpanded(!expanded)}
      reset={(view) => setSnapshot({ view, revision: snapshot.revision + 1 })}
    />
  );
}
