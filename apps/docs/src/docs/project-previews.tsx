import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  Monitor,
  MousePointer2,
  QrCode,
  UserRound,
} from "lucide-react";
import { DemoPortrait } from "./date-demo";
import { members, type Task } from "./workspace-model";
import "./project-previews.css";

const exhibits = [
  ["东厅", "5 月 2 日", 140],
  ["西厅", "5 月 3 日", 95],
] as const;

const steps = [
  [CalendarDays, "场次"],
  [UserRound, "信息"],
  [QrCode, "入场"],
] as const;

function WorkSample({ task }: { task: Task }) {
  const waiting = task.lane === "待开始";
  const working = task.lane === "进行中";
  const reviewed = task.lane === "待确认" || task.lane === "已完成";
  switch (task.id) {
    case "guide-1":
      return (
        <span className="ws-mini-table">
          <span>展厅</span>
          <span>开放日</span>
          <span>名额</span>
          {exhibits.map(([hall, date, limit], i) => (
            <span
              className="ws-mini-row"
              key={hall}
              data-highlight={
                working ? i === 0 : task.lane === "核验中" && i === 1
              }
            >
              <span>{hall}</span>
              <span>{date}</span>
              <strong>
                {limit}
                {reviewed && <Check size={10} />}
              </strong>
            </span>
          ))}
        </span>
      );
    case "guide-2":
      return (
        <span className="ws-mini-flow">
          {steps.map(([Icon, label], i) => (
            <span
              key={label}
              data-active={i === (waiting ? 0 : working ? 1 : 2)}
            >
              <Icon size={15} />
              {label}
              {i < 2 && <ChevronRight size={10} />}
            </span>
          ))}
          <MousePointer2
            size={16}
            fill="currentColor"
            style={{ left: waiting ? "21%" : working ? "56%" : "86%" }}
          />
        </span>
      );
    case "guide-3":
      return (
        <span className="ws-mini-thread">
          <span>
            <DemoPortrait name="江弈" className="size-4" />
            两馆开放日不同
          </span>
          <span>{waiting ? "预约提醒草稿" : "请按预约日期到场"}</span>
          {!waiting && !working && (
            <span>
              <DemoPortrait name="景澄" className="size-4" />
              {task.lane === "已完成"
                ? "已同步预约页"
                : reviewed
                  ? "等你确认"
                  : "核对页面中"}
            </span>
          )}
        </span>
      );
    case "guide-4":
      return (
        <span className="ws-mini-stats">
          <span>
            <strong>235</strong> 个预约名额
          </span>
          {exhibits.map(([hall, , limit], i) => (
            <span key={hall}>
              {hall}
              <i
                style={{ width: (limit / 140) * 62 + "%" }}
                data-checked={reviewed || (!waiting && i === 0)}
              />
              {limit}
            </span>
          ))}
        </span>
      );
    default:
      return (
        <span className="ws-mini-doc">
          <strong>{task.title}</strong>
          {task.result}
        </span>
      );
  }
}

export function ProjectPreviews({
  tasks,
  recent,
  inspect,
}: {
  tasks: Task[];
  recent?: Task;
  inspect: (task: Task) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="ws-previews">
      <button
        className="ws-previews-toggle"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        <Monitor size={14} />
        成员工作预览
        <ChevronDown size={13} />
      </button>
      {expanded && (
        <div className="ws-monitors">
          {members.map(({ name }) => {
            const work = tasks.filter((t) => t.owner === name);
            const task =
              recent?.owner === name
                ? recent
                : (work.find((t) => /^guide-[1-4]$/.test(t.id)) ??
                  work.find((t) => t.lane === "进行中") ??
                  work[0]);
            if (!task) return null;
            const label = name + " · " + task.title + " · " + task.lane;
            return (
              <button
                key={name}
                className="ws-monitor"
                data-recent={task === recent}
                data-monitor={name}
                data-lane={task.lane}
                onClick={() => inspect(task)}
                aria-label={label}
                title={label}
              >
                <span className="ws-mini-screen" aria-hidden>
                  <span className="ws-mini-window">
                    <span className="ws-mini-bar">
                      <i />
                      {task.lane}
                    </span>
                    <WorkSample key={task.id} task={task} />
                  </span>
                </span>
                <span className="ws-monitor-caption">
                  <DemoPortrait className="size-4" name={name} />
                  <strong>{name}</strong>
                  <span>{task.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
