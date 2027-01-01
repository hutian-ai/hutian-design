import { useId, useRef, useState } from "react";
import { zhCN } from "react-day-picker/locale";
import { toast } from "sonner";
import { cn } from "../../../../src/lib/utils";
import { Avatar, AvatarFallback } from "../../../../src/ui/avatar";
import { Button } from "../../../../src/ui/button";
import { Calendar } from "../../../../src/ui/calendar";
import { Checkbox } from "../../../../src/ui/checkbox";
import { DatePicker } from "../../../../src/ui/date-picker";
import { Input } from "../../../../src/ui/input";
import { ToggleGroup, ToggleGroupItem } from "../../../../src/ui/toggle-group";

export function GalleryIcon({ className }: { className?: string }) {
  const sky = useId();
  const water = useId();
  return (
    <svg
      viewBox="0 0 72 72"
      aria-hidden
      className={cn(
        "size-11 shrink-0 overflow-hidden rounded-[13px] shadow-sm",
        className,
      )}
    >
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stopColor="#90cafe" />
          <stop offset=".65" stopColor="#ffdec1" />
          <stop offset="1" stopColor="#ffb59b" />
        </linearGradient>
        <linearGradient id={water} x2="0" y2="1">
          <stop stopColor="#9ae1fa" />
          <stop offset="1" stopColor="#3578c5" />
        </linearGradient>
      </defs>
      <path fill={`url(#${sky})`} d="M0 0H72V72H0z" />
      <circle cx="45" cy="24" r="10.5" fill="#fff6d7" />
      <path fill="#8599d3" d="M0 35 18 24 36 37Q46 38 57 28L72 18V50H0Z" />
      <path
        fill="#4768aa"
        d="M0 12Q7 25 19 31T40 44H0zm72 17Q61 32 51 41L45 48H72Z"
      />
      <path fill={`url(#${water})`} d="M0 43H72V72H0Z" />
      <path
        stroke="#ffeed7"
        d="M37 46h16M30 50h19M42 55h14M36 58h9M28 62h20M50 64h9"
      />
      <path
        fill="#254e85"
        d="M0 35L28 47l-28 2zm72 4L49 45l23 1zM0 56L43 72H0z"
      />
      <path fill="#f7f5eb" d="M14 32h19v12H14z" />
      <path
        fill="#253864"
        d="M9 33q8-3 14-10 7 7 15 9l-2 2H12zm7 2h2v9h-2zm5 0h5v9h-5zm8 0h2v9h-2zM10 44h27v2H10z"
      />
      <path
        d="M13 15q4-1 6 2 2-4 6-4M30 10q3 0 4 2 1-3 4-3"
        fill="none"
        stroke="#284f78"
        strokeWidth="1.2"
      />
    </svg>
  );
}

const portraits: Record<string, [string, string, string]> = {
  江弈: ["#a6dbd5", "#293c42", "#547882"],
  温砚: ["#f8d6ae", "#673935", "#dc8747"],
  晏迟: ["#c5d7fa", "#ad643b", "#324560"],
  景澄: ["#f9bdc1", "#993e55", "#57243c"],
};

export function DemoPortrait({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const colors = portraits[name];
  return (
    <Avatar aria-hidden className={className}>
      {colors ? (
        <svg viewBox="0 0 36 36" className="size-full">
          <rect width="36" height="36" fill={colors[0]} />
          <circle cx="26" cy="10" r="7" fill="#fff" opacity=".25" />
          <path d="M5 33 7 14C8-1 27-1 28 14L32 34Z" fill={colors[1]} />
          <path d="M1 38q2-10 13-11h8q11 1 13 11" fill={colors[2]} />
          <path d="M14 22v6q4 5 8 0v-7" fill="#efad8e" />
          <path d="M10 10Q7 24 18 26Q28 24 26 10" fill="#ffdabd" />
          <path
            fill={colors[1]}
            d="M8 18Q6 4 17 4q11-1 11 14-6-3-8-10Q19 13 8 18Z"
          />
          <path
            fill="#53352f"
            d="M13 17q1-2 2 0v1a1 1 0 0 1-2 0Zm8 0q1-2 2 0v1a1 1 0 0 1-2 0Z"
          />
          <path
            stroke="#c0725f"
            fill="none"
            strokeLinecap="round"
            d="M16.5 21.6q1.6 1.4 3.5 0"
          />
        </svg>
      ) : (
        <AvatarFallback>{name.slice(0, 1)}</AvatarFallback>
      )}
    </Avatar>
  );
}

function initialTasks() {
  const today = new Date();
  const date = (offset: number) =>
    new Date(
      Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + offset),
    )
      .toISOString()
      .slice(0, 10);
  return [
    {
      title: "确认东、西展厅预约名额",
      owner: "江弈",
      due: date(3),
      done: false,
    },
    { title: "整理讲解员排班", owner: "温砚", due: date(4), done: false },
    { title: "校对预约页文案", owner: "晏迟", due: date(4), done: false },
    { title: "绘制展厅导览图", owner: "景澄", due: date(5), done: false },
    { title: "检查入口核验流程", owner: "江弈", due: date(6), done: false },
    { title: "发布试开放指南", owner: "温砚", due: date(7), done: false },
    { title: "汇总开放时段", owner: "晏迟", due: date(0), done: true },
  ].map((item, id) => ({ ...item, id }));
}

type DemoTask = ReturnType<typeof initialTasks>[number];

function TaskName({
  task,
  onChange,
}: {
  task: DemoTask;
  onChange: (title: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  if (!editing)
    return (
      <button
        type="button"
        ref={trigger}
        aria-label={`修改任务标题，${task.title}`}
        className={cn(
          "block w-full rounded text-start text-sm leading-5 font-medium break-words hover:text-primary focus-visible:outline-2 focus-visible:outline-ring",
          task.done && "text-muted-foreground line-through",
        )}
        onClick={() => setEditing(true)}
      >
        {task.title}
      </button>
    );
  return (
    <Input
      autoFocus
      aria-label="任务标题"
      defaultValue={task.title}
      maxLength={100}
      className="h-5 px-1 text-sm"
      onBlur={(event) => {
        const title = event.currentTarget.value.trim();
        if (title && title !== task.title) onChange(title);
        setEditing(false);
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key !== "Escape" && event.key !== "Enter") return;
        event.preventDefault();
        if (event.key === "Escape") event.currentTarget.value = task.title;
        event.currentTarget.blur();
        requestAnimationFrame(() =>
          trigger.current?.focus({ preventScroll: true }),
        );
      }}
    />
  );
}

export function DateDemo({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [scope, setScope] = useState("open");
  const [showInitial, setShowInitial] = useState(defaultOpen);
  const toastId = useId();
  const shown = tasks.filter((task) => scope === "all" || !task.done);
  function update(id: number, patch: Partial<DemoTask>) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, ...patch } : task)),
    );
  }
  function change<T extends "title" | "due" | "done">(
    task: DemoTask,
    key: T,
    value: DemoTask[T],
  ) {
    if (task[key] === value) return;
    setShowInitial(false);
    update(task.id, { [key]: value });
    const message = {
      due: value ? `截止日期已改为 ${value}` : "已清除截止日期",
      done: value ? "已完成任务" : "已恢复任务",
      title: "已修改任务标题",
    }[key];
    toast.success(message, {
      id: toastId,
      action: {
        label: "撤销",
        onClick: () => update(task.id, { [key]: task[key] }),
      },
    });
  }
  return (
    <div className="docs-demo-paper docs-task-list @container mx-auto max-w-[670px] px-3 pb-5 text-foreground">
      <div className="mx-0 @md:mx-4">
        <div className="flex flex-wrap items-center gap-2 py-[18px] @md:gap-3">
          <GalleryIcon className="size-9 @md:size-11" />
          <div className="flex-1">
            <strong className="block text-[length:var(--ui-heading)] font-semibold tracking-tight @md:text-[length:var(--ui-title)]">
              清溪展馆
            </strong>
            <span className="text-xs text-muted-foreground">
              试开放准备
              <span className="hidden @xs:inline">
                {" "}
                · {shown.length} 项任务
              </span>
            </span>
          </div>
          <ToggleGroup
            type="single"
            size="sm"
            aria-label="任务范围"
            value={scope}
            onValueChange={(next) => {
              if (next) {
                setScope(next);
                setShowInitial(false);
              }
            }}
          >
            {["未完成", "全部"].map((label, i) => (
              <ToggleGroupItem
                key={label}
                value={i ? "all" : "open"}
                className="h-[26px] min-w-[50px] px-1.5 text-muted-foreground @sm:min-w-[62px]"
              >
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <ul aria-label="项目任务" className="m-0 list-none p-0">
          {shown.map((task) => (
            <li
              key={task.id}
              className="relative flex min-h-[67px] items-center gap-2 @md:gap-3"
            >
              <Checkbox
                className="relative size-[18px] rounded-full after:absolute after:-inset-2 after:content-['']"
                aria-label={`完成任务 ${task.title}`}
                checked={task.done}
                onCheckedChange={(value) =>
                  change(task, "done", value === true)
                }
              />
              <div className="flex min-w-0 flex-1 items-center gap-2 self-stretch border-b border-(--desktop-line) py-2 [li:last-child_&]:border-b-0">
                <div className="min-w-0 flex-1">
                  <TaskName
                    task={task}
                    onChange={(title) => change(task, "title", title)}
                  />
                  <span className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <DemoPortrait name={task.owner} className="size-[18px]" />
                    {task.owner}
                  </span>
                </div>
                <DatePicker
                  inline
                  clearable
                  defaultOpen={showInitial && task.id === 0}
                  aria-label={`${task.title}，截止日期，${task.due || "未设置"}`}
                  placeholder="添加日期"
                  value={task.due}
                  onValueChange={(due) => change(task, "due", due)}
                />
              </div>
            </li>
          ))}
        </ul>
        {!shown.length && (
          <p
            role="status"
            className="py-14 text-center text-sm text-muted-foreground"
          >
            任务都完成了
          </p>
        )}
      </div>
    </div>
  );
}

export function CalendarDemo() {
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  const [month, setMonth] = useState(() => new Date());
  return (
    <div className="@container w-full max-w-[283px] rounded-[22px] border border-(--desktop-rim) bg-(--desktop-paper) p-1.5 text-foreground shadow-(--desktop-depth)">
      <Calendar
        locale={zhCN}
        mode="single"
        selected={date}
        onSelect={setDate}
        month={month}
        onMonthChange={setMonth}
        className="bg-transparent"
      />
      <div className="mx-2 flex items-center justify-between gap-2 border-t border-border/60 py-1 ps-1.5">
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {date?.toLocaleDateString("zh-CN", { dateStyle: "full" }) ||
            "选择日期"}
        </span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-primary"
          onClick={() => {
            const today = new Date();
            setMonth(today);
            setDate(today);
          }}
        >
          今天
        </Button>
      </div>
    </div>
  );
}
