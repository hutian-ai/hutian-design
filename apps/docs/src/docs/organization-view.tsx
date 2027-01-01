import { useState } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  CalendarDays,
  BookOpenText,
  FileCheck2,
  Image,
  Clock3,
  Folder,
  Map,
  Megaphone,
  Plus,
  Tickets,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../src/ui/popover";
import { SpatialItem } from "../../../../src/ui/spatial-motion";
import { DemoPortrait, GalleryIcon } from "./date-demo";
import { ProjectBrief } from "./project-brief";
import {
  lanes,
  members,
  type Lane,
  type Move,
  type Task,
  type Project,
} from "./workspace-model";
import "./organization-view.css";

function active(lane: Lane) {
  return lane === "进行中" || lane === "核验中";
}

function MapFigures({ tasks, recent }: { tasks: Task[]; recent?: Task }) {
  const totals = lanes.map((lane) => ({
    lane,
    count: tasks.filter((t) => t.lane === lane).length,
  }));
  const max = Math.max(1, ...totals.map((t) => t.count));
  const done = tasks.filter((t) => t.lane === "已完成").length;
  const figures = [
    [tasks.length, "总任务"],
    [tasks.filter((t) => active(t.lane)).length, "处理中"],
    [Math.round((100 * done) / Math.max(1, tasks.length)) + "%", "完成率"],
  ];
  return (
    <>
      <dl className="ws-figures">
        {figures.map(([value, title]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd key={value}>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="ws-distribution" role="group" aria-label="各阶段任务数">
        {totals.map(({ lane, count }) => (
          <span
            key={lane}
            data-lane={lane}
            data-current={recent?.lane === lane}
          >
            <strong key={count}>{count}</strong>
            <i style={{ height: 2 + (count / max) * 28 }} />
            {lane}
          </span>
        ))}
      </div>
    </>
  );
}

const references = [
  {
    icon: CalendarDays,
    name: "展厅日历",
    type: "开放安排",
    summary: "东厅 5 月 2 日 · 西厅 5 月 3 日",
    detail:
      "东展厅 5 月 2 日开放，09:00–15:00，预约上限 140 人。西展厅 5 月 3 日开放，10:00–16:00，预约上限 95 人。",
  },
  {
    icon: Image,
    name: "导览素材",
    type: "视觉资料",
    summary: "双馆平面图与无障碍路线",
    detail:
      "平面图需保留两馆入口、电梯、服务台和休息区。竖版导览图优先标注无障碍路线。",
  },
  {
    icon: BookOpenText,
    name: "预约须知",
    type: "文案",
    summary: "按预约场次出示入场码",
    detail:
      "请按所选展厅的日期与时段到场，入场时出示预约码。行程有变可在预约页取消预约。",
  },
  {
    icon: FileCheck2,
    name: "发布清单",
    type: "验收",
    summary: "官网与公众号同步核验",
    detail:
      "逐一检查开放时段、剩余名额、满额提示和取消入口，手机端与桌面端均需核验。",
  },
];

function References({ pause }: { pause: () => void }) {
  return (
    <div className="ws-sources" role="group" aria-label="策展资料">
      {references.map(({ icon: Icon, name, type, summary, detail }) => (
        <Popover
          key={name}
          onOpenChange={(open) => {
            if (open) pause();
          }}
        >
          <PopoverTrigger asChild>
            <button className="ws-node ws-reference">
              <span>
                <Icon size={16} />
                <strong>{name}</strong>
                <small>{type}</small>
                <ChevronRight size={13} />
              </span>
              <small>{summary}</small>
            </button>
          </PopoverTrigger>
          <PopoverContent
            aria-label={name}
            className="ws-reference-pop"
            collisionPadding={12}
            side="top"
          >
            <strong>
              <Icon size={16} />
              {name}
            </strong>
            <p>{detail}</p>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  );
}

export function ProjectIcon({ id }: { id: string }) {
  const Icon =
    id === "guide"
      ? Tickets
      : id === "route"
        ? Map
        : id === "poster"
          ? Megaphone
          : Folder;
  return (
    <span className="ws-symbol" data-kind={id}>
      <Icon size={17} aria-hidden />
    </span>
  );
}

function MemberNode({
  person,
  projects,
  recent,
  openProject,
  pause,
}: {
  person: (typeof members)[number];
  projects: Project[];
  recent?: Task;
  openProject: (id: string) => void;
  pause: () => void;
}) {
  const [open, setOpen] = useState(false);
  const queue = projects.flatMap((p) =>
    p.tasks
      .filter((t) => t.owner === person.name && t.lane !== "已完成")
      .map((t) => ({ task: t, project: p })),
  );
  const current =
    recent ??
    queue.find((x) => active(x.task.lane))?.task ??
    queue.find((x) => x.task.lane === "待确认")?.task ??
    queue[0]?.task;
  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        if (v) pause();
        setOpen(v);
      }}
    >
      <PopoverTrigger asChild>
        <button className="ws-person ws-node" data-recent={!!recent}>
          <span className="ws-person-line">
            <DemoPortrait name={person.name} className="size-8" />
            <span>
              <strong>{person.name}</strong>
              <small>{person.role}</small>
            </span>
            <ChevronRight size={14} />
          </span>
          <span className="ws-load">
            <small>{queue.length} 项未完成</small>
            <small data-lane={current?.lane}>{current?.lane ?? "已完成"}</small>
          </span>
          <span
            key={current?.id + ":" + current?.lane}
            className="ws-activity"
            title={current?.title}
          >
            <i data-lane={current?.lane} />
            {current?.title ?? "任务已完成"}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="ws-member-pop"
        aria-label={person.name + "的任务"}
        collisionPadding={12}
      >
        <strong>
          {person.name} · {queue.length} 项未完成
        </strong>
        {queue.length === 0 && <p>当前没有待办任务。</p>}
        {queue.map(({ task, project }) => (
          <button
            key={task.id}
            onClick={() => {
              setOpen(false);
              openProject(project.id);
            }}
          >
            <span>
              {task.title}
              <small>{project.name}</small>
            </span>
            <span data-lane={task.lane}>{task.lane}</span>
            <ChevronRight size={14} />
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

// Each signal follows one actual change, never an independent loop.
function Branches({ changes }: { changes: Task[] }) {
  return (
    <svg
      className="ws-branches"
      viewBox="0 0 800 50"
      preserveAspectRatio="none"
      aria-hidden
    >
      {members.map(({ name }, i) => {
        const item = changes.find((t) => t.owner === name);
        const x = i * 200 + 100,
          direction = i < 2 ? -1 : 1;
        const path =
          "M400 0 V12 Q400 23 " +
          (400 + 11 * direction) +
          " 23 H" +
          (x - 12 * direction) +
          " Q" +
          x +
          " 23 " +
          x +
          " 35 V50";
        return (
          <g key={name}>
            <path
              d={path}
              fill="none"
              stroke="var(--control-border)"
              vectorEffect="non-scaling-stroke"
            />
            {item && (
              <path
                key={item.id + item.lane}
                d={path}
                stroke="currentColor"
                data-lane={item.lane}
                strokeLinecap="round"
                pathLength={100}
                className="ws-packet"
                fill="none"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function OrganizationView({
  projects,
  recent,
  batch,
  openProject,
  create,
  pause,
}: {
  projects: Project[];
  recent?: Task;
  batch?: Move[];
  openProject: (id: string) => void;
  create: (name: string) => void;
  pause: () => void;
}) {
  const all = projects.flatMap((p) => p.tasks);
  const changes = batch
    ? all.filter((t) => batch.some((m) => m.task === t.id))
    : recent
      ? [recent]
      : [];
  const pending = all.filter((t) => t.lane === "待确认").length;
  return (
    <div className="ws-map ws-atlas">
      <div className="ws-map-head">
        <MapFigures tasks={all} recent={recent} />
        <div className="ws-root ws-node">
          <GalleryIcon className="size-10" />
          <span>
            <strong>清溪展馆 · 策展组</strong>
            <small>
              {members.length} 位成员 · {projects.length} 个项目
            </small>
          </span>
          {pending > 0 && (
            <span className="ws-attention">
              <Clock3 size={13} />
              {pending} 待确认
            </span>
          )}
        </div>
      </div>
      <Branches changes={changes} />
      <div className="ws-people">
        {members.map((person) => (
          <MemberNode
            key={person.name}
            person={person}
            projects={projects}
            recent={changes.find((t) => t.owner === person.name)}
            openProject={openProject}
            pause={pause}
          />
        ))}
      </div>
      <div className="ws-projects" role="group" aria-label="项目">
        {projects.map((p) => {
          const done = p.tasks.filter((t) => t.lane === "已完成").length;
          const working = p.tasks.filter((t) => active(t.lane)).length;
          const waiting = p.tasks.filter((t) => t.lane === "待确认").length;
          const people = members.filter((m) =>
            p.tasks.some((t) => t.owner === m.name),
          );
          const current =
            recent && p.tasks.includes(recent)
              ? recent
              : (p.tasks.find((t) => active(t.lane)) ??
                p.tasks.find((t) => t.lane !== "已完成") ??
                p.tasks[0]);
          return (
            <SpatialItem
              key={p.id}
              resize
              identity={"project-" + p.id}
              className="ws-project-wrap"
            >
              <button
                type="button"
                data-project={p.id}
                data-recent={!!recent && p.tasks.includes(recent)}
                className="ws-node ws-project"
                title={p.name}
                onClick={() => openProject(p.id)}
              >
                <span className="ws-project-line">
                  <ProjectIcon id={p.id} />
                  <strong>{p.name}</strong>
                  <ArrowUpRight size={15} />
                </span>
                <span className="ws-cast">
                  {people.map((m) => (
                    <DemoPortrait
                      name={m.name}
                      key={m.name}
                      className="size-5"
                    />
                  ))}
                  <small>{people.length} 位成员</small>
                </span>
                <small className="ws-load">
                  {working
                    ? working + " 处理中"
                    : done === p.tasks.length
                      ? "全部完成"
                      : p.tasks.length - done > waiting
                        ? p.tasks.length - done - waiting + " 待开始"
                        : "等待验收"}
                  {waiting > 0 && (
                    <span data-lane="待确认">{waiting} 待确认</span>
                  )}
                </small>
                <span className="ws-activity" key={current.id + current.lane}>
                  <i data-lane={current.lane} />
                  {current.title}
                </span>
                <span className="ws-track-row">
                  <span className="ws-track">
                    <span
                      style={{ width: (done / p.tasks.length) * 100 + "%" }}
                    />
                  </span>
                  {done}/{p.tasks.length}
                </span>
              </button>
            </SpatialItem>
          );
        })}
        <ProjectBrief
          onCreate={create}
          trigger={
            <button className="ws-create" onClick={pause}>
              <Plus size={18} />
              新建项目
              <small aria-hidden>从一句目标开始</small>
            </button>
          }
        />
      </div>
      <References pause={pause} />
    </div>
  );
}
