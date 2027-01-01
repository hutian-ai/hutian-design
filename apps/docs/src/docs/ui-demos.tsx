import { useState, lazy } from "react";
import {
  Bookmark,
  Check,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  Star,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  X,
} from "lucide-react";
import zhCN from "@fullcalendar/react/locales/zh-cn";
import dayGridPlugin from "@fullcalendar/react/daygrid";
import { toast } from "sonner";
import { EventCalendarViews } from "../../../../src/ui/event-calendar-views";
import {
  ConnectionCanvas,
  ConnectionPort,
} from "../../../../src/ui/connection-canvas";

import { Button } from "../../../../src/ui/button";
import { Label } from "../../../../src/ui/label";
import { Input } from "../../../../src/ui/input";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "../../../../src/ui/tooltip";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbList,
} from "../../../../src/ui/breadcrumb";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "../../../../src/ui/sidebar";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../../../src/ui/tabs";
import { CollectionDemo } from "./collection-demos";
import { EditingDemo } from "./editing-demos";
import { CalendarDemo, DemoPortrait, GalleryIcon } from "./date-demo";

const MarkdownEditor = lazy(() =>
  import("../../../../src/ui/markdown-editor").then((m) => ({
    default: m.MarkdownEditor,
  })),
);
export default function UiDemo({ id }: { id: string }) {
  switch (id) {
    case "calendar":
      return <CalendarDemo />;
    case "button":
      return <Participants />;
    case "label":
    case "markdown-editor":
      return <EditDocument markdown={id === "markdown-editor"} />;
    case "tabs":
    case "sidebar":
    case "tooltip":
    case "breadcrumb":
      return <Documents id={id} />;
    case "event-calendar-views":
      return <Schedule />;
    case "connection-canvas":
      return <ConnectionDemo />;
    case "workbench":
      return (
        <div className="w-full min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Button asChild size="sm" variant="outline">
              <a href="#/scenes/workspace">组织全景</a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="#/scenes/workspace?section=board">项目看板</a>
            </Button>
            <Button asChild size="sm" variant="outline">
              <a href="#/chat/execution">执行过程</a>
            </Button>
          </div>
          <iframe
            title="工作台交互示例"
            className="h-[440px] w-full rounded-2xl shadow-(--desktop-depth)"
            src="?preview=workbench"
          />
          <a
            className="mt-3 inline-block text-xs underline"
            href="?preview=workbench"
            target="_blank"
            rel="noreferrer"
          >
            在独立窗口体验工作台
          </a>
        </div>
      );
    case "table":
    case "item":
    case "card":
    case "selection-bar":
    case "avatar":
    case "grouped-filter":
    case "badge":
    case "empty":
    case "alert":
    case "progress":
    case "skeleton":
    case "spinner":
    case "collapsible":
    case "separator":
    case "scroll-area":
    case "resizable":
    case "file-upload":
      return <CollectionDemo id={id} />;
    default:
      return <EditingDemo id={id} />;
  }
}
const candidates = ["温砚", "晏迟", "景澄"];
function Participants() {
  const [members, commit] = useState(["江弈"]);
  const [draft, edit] = useState<string[] | null>(null);
  const pending = draft?.filter((n) => !members.includes(n)) ?? [];
  const canAdd = candidates.some((n) => !members.includes(n));
  return (
    <div className="docs-demo-paper max-w-md p-5">
      <div className="flex items-center gap-3">
        <GalleryIcon className="size-11" />
        <div>
          <h3>清溪展馆</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            策展组 · {members.length} 位成员
          </p>
        </div>
        {!draft && (
          <Button
            className="ml-auto"
            size="sm"
            disabled={!canAdd}
            onClick={() => edit(members)}
          >
            <UserPlus />
            添加成员
          </Button>
        )}
      </div>
      <ul className="my-4 border-y border-border/70 py-2">
        {(draft ? ["江弈", ...candidates] : members).map((name) => (
          <li key={name} className="flex min-h-12 items-center gap-3">
            <DemoPortrait name={name} className="size-8" />
            <span className="flex-1 font-medium">{name}</span>
            {name === "江弈" ? (
              <span className="text-xs text-muted-foreground">负责人</span>
            ) : members.includes(name) ? (
              draft ? (
                <span className="text-xs text-muted-foreground">已加入</span>
              ) : (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={"移除" + name}
                  onClick={() => {
                    commit((old) => old.filter((m) => m !== name));
                    toast(name + " 已移出策展组", {
                      action: {
                        label: "撤销",
                        onClick: () =>
                          commit((old) =>
                            old.includes(name) ? old : [...old, name],
                          ),
                      },
                    });
                  }}
                >
                  <X />
                </Button>
              )
            ) : (
              draft && (
                <Button
                  size="sm"
                  variant={draft.includes(name) ? "subtle" : "outline"}
                  aria-pressed={draft.includes(name)}
                  aria-label={"选择" + name}
                  onClick={() =>
                    edit(
                      draft.includes(name)
                        ? draft.filter((m) => m !== name)
                        : [...draft, name],
                    )
                  }
                >
                  {draft.includes(name) ? (
                    <>
                      <Check />
                      已选
                    </>
                  ) : (
                    "选择"
                  )}
                </Button>
              )
            )}
          </li>
        ))}
      </ul>
      {draft ? (
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => edit(null)}>
            取消
          </Button>
          <Button
            disabled={!pending.length}
            onClick={() => {
              commit(draft);
              edit(null);
              toast.success("已添加 " + pending.length + " 位成员");
            }}
          >
            确认添加{pending.length ? " · " + pending.length : ""}
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>仅组内成员可以编辑</span>
          <Button variant="link" size="sm" asChild>
            <a href="#/components/avatar">查看团队名册</a>
          </Button>
        </div>
      )}
    </div>
  );
}
function EditDocument({ markdown }: { markdown: boolean }) {
  const [title, setTitle] = useState("清溪展馆预约指南");
  const [saved, save] = useState(title);
  const [text, update] = useState(
    "## 参观须知\n\n请按预约时段入场。\n\n- 东展厅  9:00 – 15:00\n- 西展厅  10:00 – 16:00",
  );
  const [error, warn] = useState("");
  return (
    <div
      className={
        "docs-demo-paper space-y-4 p-5 " + (markdown ? "max-w-2xl" : "max-w-sm")
      }
    >
      <div className="flex items-center gap-3">
        <FileText className="size-6 text-primary" />
        <h3>{markdown ? title : "重命名文档"}</h3>
      </div>
      {markdown ? (
        <>
          <MarkdownEditor
            id="demo-markdown"
            value={text}
            onChange={update}
            onValidationChange={(e) => warn(e ?? "")}
          />
          {error && <span role="alert">{error}</span>}
        </>
      ) : (
        <form
          className="grid gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (title.trim()) {
              save(title.trim());
              setTitle(title.trim());
              toast.success("已重命名");
            }
          }}
        >
          <Label htmlFor="rename-doc">文档名称</Label>
          <Input
            id="rename-doc"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setTitle(saved)}
            >
              还原
            </Button>
            <Button disabled={!title.trim() || title.trim() === saved}>
              保存
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
const docs = ["预约指南", "策展清单", "参观路线"];
function Documents({ id }: { id: string }) {
  const [index, open] = useState(id === "sidebar" ? -1 : 0);
  const [stars, toggle] = useState([1]);
  const [tab, select] = useState("all");
  const name = docs[index];
  const starred = stars.includes(index);
  const choices = [
    { id: "all", label: "全部", icon: FolderOpen },
    { id: "saved", label: "已收藏", icon: Star },
  ];
  const list = (
    <ul className="py-1">
      {docs.map((title, i) =>
        tab === "saved" && !stars.includes(i) ? null : (
          <li key={title}>
            <Button
              variant="ghost"
              className="w-full justify-start"
              onClick={() => open(i)}
            >
              <FileText className="text-primary" />
              {title}
              {stars.includes(i) && (
                <Bookmark
                  aria-label="已收藏"
                  className="ml-auto fill-current text-primary"
                />
              )}
            </Button>
          </li>
        ),
      )}
      {tab === "saved" && !stars.length && (
        <li className="p-4 text-sm text-muted-foreground">
          收藏的文档会显示在这里
        </li>
      )}
    </ul>
  );
  return (
    <div className="docs-demo-paper max-w-xl overflow-hidden">
      <SidebarProvider className="min-h-60">
        {id === "sidebar" && (
          <Sidebar
            collapsible="none"
            className="w-[32%] max-w-40 bg-(--desktop-track) p-1"
          >
            <SidebarHeader className="my-2 text-xs font-medium text-muted-foreground">
              资料库
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {choices.map((c) => (
                  <SidebarMenuItem key={c.id}>
                    <SidebarMenuButton
                      isActive={c.id === tab}
                      onClick={() => {
                        open(-1);
                        select(c.id);
                      }}
                    >
                      <c.icon />
                      {c.label}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarContent>
          </Sidebar>
        )}
        <div className="min-w-0 flex-1 p-4">
          <div className="mb-3 flex min-h-9 items-center justify-between gap-2 border-b border-border/60 pb-3">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  {name ? (
                    <BreadcrumbLink asChild>
                      <button
                        className="flex items-center gap-1"
                        onClick={() => open(-1)}
                      >
                        <Folder className="size-4" />
                        清溪展馆
                      </button>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage>清溪展馆</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
                {name && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>{name}</BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
            {name && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={starred ? "取消收藏" : "收藏文档"}
                    aria-pressed={starred}
                    onClick={() =>
                      toggle(
                        starred
                          ? stars.filter((i) => i !== index)
                          : [...stars, index],
                      )
                    }
                  >
                    <Bookmark className={starred ? "fill-current" : ""} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {starred ? "取消收藏" : "收藏文档"}
                </TooltipContent>
              </Tooltip>
            )}
          </div>
          {name ? (
            <Tabs key={name} defaultValue="body">
              <TabsList variant="line">
                <TabsTrigger value="body">正文</TabsTrigger>
                <TabsTrigger value="activity">修订记录</TabsTrigger>
              </TabsList>
              <TabsContent value="body" className="py-3">
                <h3>{name}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {
                    [
                      "东、西展厅分时段开放。请在参观前预约，每人每次可预约一个时段。",
                      "确认展签、照明与入口标识，开馆前沿参观路线复查一遍。",
                      "从东门进入主展厅，沿廊桥向西抵达临时展厅。",
                    ][index]
                  }
                </p>
              </TabsContent>
              <TabsContent value="activity" className="py-3">
                {["江弈", "景澄"].map((n, i) => (
                  <div
                    key={n}
                    className="flex items-center gap-2 py-1.5 text-sm"
                  >
                    <DemoPortrait name={n} className="size-6" />
                    {n}
                    <span className="text-muted-foreground">
                      {i ? "创建了文档" : "更新了正文"}
                    </span>
                  </div>
                ))}
              </TabsContent>
            </Tabs>
          ) : (
            list
          )}
        </div>
      </SidebarProvider>
    </div>
  );
}
function Schedule() {
  const [selection, choose] = useState("");
  const [month, setMonth] = useState(() => new Date());
  const [today] = useState(() => new Date());
  const current =
    month.getFullYear() === today.getFullYear() &&
    month.getMonth() === today.getMonth();
  function navigate(offset: number) {
    setMonth(
      offset === 0
        ? today
        : new Date(month.getFullYear(), month.getMonth() + offset, 1),
    );
    choose("");
  }
  return (
    <div className="docs-demo-paper p-3 text-sm">
      <div className="flex items-center gap-2 p-2 pb-4">
        <GalleryIcon className="hidden size-9 sm:block" />
        <h3 className="mr-auto" aria-live="polite">
          {month.toLocaleDateString("zh-CN", {
            month: "long",
            year: "numeric",
          })}
        </h3>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="上个月"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={current}
          onClick={() => navigate(0)}
        >
          本月
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="下个月"
          onClick={() => navigate(1)}
        >
          <ChevronRight />
        </Button>
      </div>
      <EventCalendarViews
        key={month.getTime()}
        initialDate={month}
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        locale={zhCN}
        firstDay={1}
        height={395}
        popoverCloseContent="关闭"
        events={["定稿", "策展会", "试开放"].map((title, i) => ({
          id: String(i),
          title,
          allDay: true,
          start: new Date(
            today.getFullYear(),
            today.getMonth(),
            [7, 13, 20][i],
          ),
          color: "var(--button-primary)",
        }))}
        eventClick={(info) => choose(info.event.title)}
      />
      <span
        role="status"
        className="flex items-center gap-2 p-2 text-xs text-muted-foreground"
      >
        <Clock className="size-4" />
        {selection
          ? "清溪展馆 · " + selection
          : current
            ? "清溪展馆 · 本月 3 项安排"
            : "本月暂无安排"}
      </span>
    </div>
  );
}
function ConnectionDemo() {
  const [saved, save] = useState("工作室");
  const [next, choose] = useState(saved);
  const [hint, showHint] = useState(false);
  const changed = saved !== next;
  function pick(target: string) {
    choose(target);
    showHint(false);
  }
  return (
    <section className="docs-demo-paper p-3">
      <div className="h-96 rounded-xl bg-(--desktop-track) overflow-hidden">
        <ConnectionCanvas
          sceneKey="example"
          left={[
            <article key="source" className="rounded-2xl border bg-card">
              <h3 className="connection-drag flex items-center gap-2 border-b px-4 py-3 font-medium">
                <DemoPortrait name="江弈" className="size-7" />
                江弈
              </h3>
              <div className="relative px-4 py-3">
                {saved}
                {changed && " → " + next}
                <ConnectionPort
                  id="member"
                  side="right"
                  label="选择运行环境"
                  active
                />
              </div>
            </article>,
          ]}
          right={[
            <article key="entry" className="rounded-2xl border bg-card">
              <h3 className="connection-drag border-b px-4 py-3 font-medium">
                运行环境
              </h3>
              {["工作室", "移动设备"].map((item) => (
                <div
                  key={item}
                  className="relative"
                  data-connection-target={item}
                >
                  <ConnectionPort
                    id={item}
                    side="left"
                    active={next === item}
                    label={item}
                  />
                  <Button
                    variant="ghost"
                    className="w-full justify-start px-4"
                    aria-pressed={item === next}
                    onClick={() => pick(item)}
                  >
                    {item}
                    {saved === item
                      ? " · 已连接"
                      : next === item
                        ? " · 待确认"
                        : ""}
                  </Button>
                </div>
              ))}
            </article>,
          ]}
          links={
            changed
              ? [
                  { source: "member", target: saved, state: "removed" },
                  { source: "member", target: next, state: "pending" },
                ]
              : [{ source: "member", target: saved, state: "active" }]
          }
          onConnect={(_, target) => pick(target)}
          onDropEmpty={() => showHint(true)}
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        <span role="status" className="mr-auto">
          {hint ? "请选择工作室或移动设备" : "仅在示例内生效"}
        </span>
        <Button
          size="sm"
          variant="outline"
          disabled={!changed}
          onClick={() => pick(saved)}
        >
          取消
        </Button>
        <Button size="sm" disabled={!changed} onClick={() => save(next)}>
          应用
        </Button>
      </div>
    </section>
  );
}
