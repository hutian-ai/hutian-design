import { useState, useRef, useLayoutEffect } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CircleDashed,
  CircleDot,
  Clock3,
  MessagesSquare,
  ScanLine,
  Undo2,
} from "lucide-react";
import { Button } from "../../../../src/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../../../src/ui/dialog";
import { SpatialItem } from "../../../../src/ui/spatial-motion";
import { DemoPortrait } from "./date-demo";
import { ProjectPreviews } from "./project-previews";
import {
  executionTaskId,
  members,
  lanes,
  type Move,
  type Lane,
  type Project,
  type Task,
} from "./workspace-model";

import "./project-board.css";

const laneIcons = [CircleDashed, CircleDot, ScanLine, Clock3, CheckCircle2];
const intentions: Record<Lane, string> = {
  待开始: "等待开始",
  进行中: "制作中",
  核验中: "核对交付内容",
  待确认: "查看结果",
  已完成: "已确认",
};
function travelDelay(batch: Move[], task: Task) {
  return (
    Math.min(
      4,
      Math.max(
        0,
        batch.findIndex((m) => m.task === task.id),
      ),
    ) * 65
  );
}
function nextLane(task: Task) {
  return lanes[lanes.indexOf(task.lane) + 1];
}

export function ProjectBoard({
  project,
  batch,
  recent,
  move,
  pause,
  showExecution,
}: {
  project: Project;
  batch: Move[];
  recent?: Task;
  move: (task: Task, lane: Lane) => void;
  pause: () => void;
  showExecution: () => void;
}) {
  const [opened, open] = useState<Task | null>(null);
  // An update already shown on the map shouldn't lift the same cards again.
  const [entryBatch] = useState(batch);
  const arriving = entryBatch === batch;
  const [dragged, drag] = useState<Task | null>(null);
  const [target, hover] = useState<Lane | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const returnTo = useRef<string>(null);
  const origin = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const scroller = board.current?.querySelector<HTMLElement>(".ws-board");
    const column = scroller?.querySelector<HTMLElement>(
      "section:has([data-recent=true])",
    );
    if (!scroller || !column) return;
    const left = column.offsetLeft - 8;
    const right =
      column.offsetLeft + column.offsetWidth + 8 - scroller.clientWidth;
    scroller.scrollTo({
      top: 0,
      left: Math.max(right, Math.min(left, scroller.scrollLeft)),
      behavior: "auto",
    });
  }, [recent]);
  function inspect(task: Task) {
    pause();
    origin.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    open(task);
  }
  function close() {
    returnTo.current = opened?.id ?? null;
    open(null);
  }
  function update(task: Task, lane: Lane) {
    move(task, lane);
    close();
  }
  function dropEnd() {
    drag(null);
    hover(null);
  }
  return (
    <div ref={board} className="ws-board-content" data-arriving={arriving}>
      <aside className="ws-brief" aria-label="项目信息">
        <small>项目目标</small>
        <strong>
          {project.id === "guide"
            ? "发布一份可核对的两馆预约指南"
            : project.name}
        </strong>
        <small>协作约定</small>
        <span>
          <Check />
          核验后再提交
        </span>
        <span>
          <Check />
          确认后才完成
        </span>
        <small>参与成员 · {members.length}</small>
        {members.map(({ name }) => {
          const work = project.tasks.filter((t) => t.owner === name);
          const task =
            recent?.owner === name
              ? recent
              : (work.find((t) => t.lane === "进行中" || t.lane === "核验中") ??
                work.find((t) => t.lane !== "已完成") ??
                work[0]);
          if (!task) return null;
          return (
            <button
              key={name}
              title={task.title}
              onClick={() => inspect(task)}
              data-lane={task.lane}
            >
              <DemoPortrait name={name} className="size-6" />
              <span>
                <strong>{name}</strong>
                <small key={task.id + task.lane}>{task.title}</small>
              </span>
            </button>
          );
        })}
      </aside>
      <div className="ws-board">
        {lanes.map((lane, index) => {
          const cards = project.tasks.filter((t) => t.lane === lane);
          const canDrop = !!dragged && nextLane(dragged) === lane;
          const Icon = laneIcons[index];
          return (
            <section
              key={lane}
              data-lane={lane}
              aria-label={lane}
              data-target={
                canDrop ? (target === lane ? "hover" : "available") : undefined
              }
              onDragOver={(e) => {
                if (canDrop) {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  hover(lane);
                } else hover(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (dragged && canDrop) move(dragged, lane);
                dropEnd();
              }}
            >
              <header>
                <Icon aria-hidden size={15} />
                {lane}
                <span>{cards.length}</span>
              </header>
              {cards.map((task) => (
                <SpatialItem
                  identity={task.id}
                  className="ws-task-place"
                  key={task.id}
                  delay={travelDelay(batch, task) / 1000}
                >
                  <button
                    className="ws-task"
                    title={task.title}
                    data-task={task.id}
                    data-owner={task.owner}
                    data-moving={
                      !arriving && batch.some((m) => m.task === task.id)
                    }
                    data-recent={task === recent}
                    style={{ animationDelay: travelDelay(batch, task) + "ms" }}
                    onClick={() => inspect(task)}
                    draggable={!!nextLane(task)}
                    onDragStart={(e) => {
                      pause();
                      drag(task);
                      e.dataTransfer.setData("text/plain", task.title);
                      e.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={dropEnd}
                  >
                    <strong>{task.title}</strong>
                    <span>
                      <DemoPortrait className="size-4" name={task.owner} />
                      {task.owner}
                      <small>
                        #{task.id.split("-").at(-1)?.padStart(2, "0")}
                      </small>
                    </span>
                    <small>
                      {task.lane === "已完成" && <Check size={12} />}
                      {intentions[task.lane]}
                      {task.lane === "待确认" && <ArrowRight size={12} />}
                    </small>
                    {(task.lane === "进行中" || task.lane === "核验中") && (
                      <span className="ws-step-track" aria-hidden>
                        <i />
                      </span>
                    )}
                  </button>
                </SpatialItem>
              ))}
              {!cards.length && (
                <div className="ws-no-tasks">
                  {canDrop ? "放在这里" : "暂无任务"}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <ProjectPreviews
        tasks={project.tasks}
        recent={recent}
        inspect={inspect}
      />
      <Dialog
        open={!!opened}
        onOpenChange={(v) => {
          if (!v) close();
        }}
      >
        <DialogContent
          className="ws-task-detail sm:max-w-sm"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            const item =
              origin.current?.isConnected &&
              board.current?.contains(origin.current)
                ? origin.current
                : board.current?.querySelector<HTMLElement>(
                    '[data-task="' + returnTo.current + '"]',
                  );
            item?.focus({ preventScroll: true });
            item?.scrollIntoView({ block: "nearest", inline: "nearest" });
          }}
        >
          {opened && (
            <>
              <DialogHeader>
                <DialogTitle>{opened.title}</DialogTitle>
                <DialogDescription>{project.name} · 本地演示</DialogDescription>
              </DialogHeader>
              <div className="ws-owner">
                <DemoPortrait className="size-7" name={opened.owner} />
                {opened.owner}
                <span data-lane={opened.lane}>{opened.lane}</span>
              </div>
              <p>{opened.result}</p>
              {opened.id === executionTaskId && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="justify-self-start"
                  onClick={showExecution}
                >
                  <MessagesSquare />
                  查看执行演示
                </Button>
              )}
              <DialogFooter>
                {opened.lane === "待确认" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => update(opened, "进行中")}
                  >
                    <Undo2 />
                    退回修改
                  </Button>
                )}
                <Button
                  size="sm"
                  onClick={() =>
                    nextLane(opened)
                      ? update(opened, nextLane(opened))
                      : close()
                  }
                >
                  {opened.lane === "待开始"
                    ? "开始任务"
                    : opened.lane === "进行中"
                      ? "开始核验"
                      : opened.lane === "核验中"
                        ? "提交确认"
                        : opened.lane === "待确认"
                          ? "确认完成"
                          : "关闭"}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
