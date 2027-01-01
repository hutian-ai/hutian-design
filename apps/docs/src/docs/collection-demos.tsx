import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  CloudOff,
  FileText,
  ListChecks,
  Paperclip,
  Play,
  RotateCcw,
  Star,
  FolderPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "../../../../src/ui/alert";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
} from "../../../../src/ui/avatar";
import { Badge } from "../../../../src/ui/badge";
import { Button } from "../../../../src/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../../../../src/ui/card";
import { Checkbox } from "../../../../src/ui/checkbox";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../../../src/ui/collapsible";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../../../../src/ui/empty";
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadTrigger,
} from "../../../../src/ui/file-upload";
import {
  GroupedFilter,
  type GroupedFilterValue,
} from "../../../../src/ui/grouped-filter";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "../../../../src/ui/item";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../../src/ui/popover";
import { Progress } from "../../../../src/ui/progress";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "../../../../src/ui/resizable";
import { ScrollArea } from "../../../../src/ui/scroll-area";
import { SelectionBar } from "../../../../src/ui/selection-bar";
import { Separator } from "../../../../src/ui/separator";
import { Skeleton } from "../../../../src/ui/skeleton";
import { Spinner } from "../../../../src/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../src/ui/table";
import { ToggleGroup, ToggleGroupItem } from "../../../../src/ui/toggle-group";
import { DemoPortrait, GalleryIcon } from "./date-demo";
import "./collection-demos.css";

const members = [
  { name: "江弈", job: "策略分析", task: "预约名额" },
  { name: "温砚", job: "内容策划", task: "讲解安排" },
  { name: "景澄", job: "视觉设计", task: "导览地图" },
  { name: "晏迟", job: "文案编辑", task: "预约说明" },
];

const messages = [
  {
    title: "东、西展厅开放信息已核对",
    author: "江弈",
    time: "16:40",
    kind: "定时任务",
    icon: Clock3,
    text: "东展厅 5 月 2 日开放，预约上限 140 人。西展厅 5 月 3 日开放，预约上限 95 人。",
  },
  {
    title: "入口导览图等你确认",
    author: "景澄",
    time: "15:26",
    kind: "项目任务",
    icon: ListChecks,
    text: "新版导览图用两种线型区分两个展厅，入口处补充了无障碍路线。",
  },
  {
    title: "试开放讲解词已更新",
    author: "温砚",
    time: "昨天",
    kind: "项目任务",
    icon: ListChecks,
    text: "开场讲解缩短到两分钟，增加了亲子参观提示。",
  },
  {
    title: "预约页文案检查完成",
    author: "晏迟",
    time: "周二",
    kind: "手动运行",
    icon: Play,
    text: "预约页已注明两个展厅不同的开放日期和时段。",
  },
];

function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="hc-heading">
      <strong>{title}</strong>
      {children}
    </div>
  );
}

function Inbox() {
  const inbox = useRef<HTMLDivElement>(null);
  // A null selection leaves normal browsing intact. An empty array is still selection mode.
  const [selection, setSelection] = useState<number[] | null>(null);
  const [handled, setHandled] = useState<number[]>([]);
  const selected = selection ?? [];
  const pending = selected.filter((i) => !handled.includes(i));
  function selectAll(value: boolean) {
    setSelection(value ? messages.map((_, i) => i) : []);
  }
  function changeMode(active: boolean) {
    // The mode buttons unmount on activation. Return keyboard focus to the stable control.
    inbox.current
      ?.querySelector<HTMLElement>(
        '[data-slot="selection-bar"] [role="checkbox"]',
      )
      ?.focus({ preventScroll: true });
    setSelection(active ? [] : null);
  }
  function apply() {
    const next = pending.length
      ? [...handled, ...pending]
      : handled.filter((i) => !selected.includes(i));
    setHandled(next);
    changeMode(false);
    toast.success(
      pending.length
        ? `已处理 ${pending.length} 条通知`
        : `已恢复 ${selected.length} 条通知`,
      {
        id: "demo-inbox-batch",
        action: { label: "撤销", onClick: () => setHandled(handled) },
      },
    );
  }
  return (
    <div
      ref={inbox}
      className="hc-inbox"
      onKeyDown={(e) => {
        if (selection === null || e.defaultPrevented) return;
        if (e.key === "Escape") {
          e.stopPropagation();
          changeMode(false);
        } else if ((e.metaKey || e.ctrlKey) && e.key === "a") {
          e.preventDefault();
          e.stopPropagation();
          selectAll(true);
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          const boxes = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>('[role="checkbox"]'),
          );
          const index = boxes.findIndex((box) => box === e.target);
          if (index < 0) return;
          e.preventDefault();
          boxes[index + (e.key === "ArrowDown" ? 1 : -1)]?.focus();
        }
      }}
    >
      <Heading title="收件箱">
        <span className="hc-note" aria-live="polite">
          {messages.length - handled.length} 项待处理
        </span>
      </Heading>
      <SelectionBar
        mode={{ active: selection !== null, onEnter: () => changeMode(true) }}
        selectedCount={selected.length}
        totalCount={messages.length}
        onClear={() => changeMode(false)}
        onSelectAll={selectAll}
      >
        <Button variant="ghost" size="sm" className="hc-action" onClick={apply}>
          {pending.length === 0
            ? "恢复待处理"
            : pending.length === selected.length
              ? "标为已处理"
              : `处理 ${pending.length} 项`}
        </Button>
      </SelectionBar>
      {messages.map(({ title, author, time, kind, icon: Icon, text }, i) => {
        const checked = selected.includes(i);
        const row = (
          <>
            <span className="hc-marker">
              {selection === null ? (
                <>
                  <DemoPortrait name={author} className="size-8" />
                  <AvatarBadge className="hc-source">
                    <Icon />
                  </AvatarBadge>
                </>
              ) : (
                <Checkbox
                  checked={checked}
                  aria-label={`选择${title}`}
                  onCheckedChange={(next) =>
                    setSelection(
                      next
                        ? [...selected, i]
                        : selected.filter((id) => id !== i),
                    )
                  }
                />
              )}
            </span>
            <span className="hc-summary">
              <span className="hc-line">
                <span className="truncate">{title}</span>
                <span className="hc-time">{time}</span>
              </span>
              <span className="hc-note truncate">
                {author} · {kind}
                {handled.includes(i) && (
                  <span className="hc-handled"> · 已处理</span>
                )}
              </span>
            </span>
          </>
        );
        return selection !== null ? (
          <label key={title} className="hc-inbox-row" data-checked={checked}>
            {row}
          </label>
        ) : (
          <Popover key={title}>
            <PopoverTrigger className="hc-inbox-row">{row}</PopoverTrigger>
            <PopoverContent
              aria-label={title}
              align="start"
              className="hc-preview max-w-[calc(100vw-2rem)]"
            >
              <div className="hc-note">
                {author} · {kind}
              </div>
              <strong>{title}</strong>
              <p>{text}</p>
            </PopoverContent>
          </Popover>
        );
      })}
    </div>
  );
}

const docs = [
  {
    title: "预约须知",
    version: 2,
    author: "江弈",
    body: "两个展厅在不同日期开放。请按预约时段入场，提前十分钟到达入口。",
  },
  {
    title: "展厅导览图",
    version: 3,
    author: "景澄",
    body: "东展厅从南门入场，沿河岸步道离场。西展厅由北门进入，无障碍通道在右侧。",
  },
  {
    title: "讲解安排",
    version: 2,
    author: "温砚",
    body: "每天安排两场讲解，上午 10 点、下午 2 点在服务台集合，每场约 30 分钟。",
  },
  {
    title: "入馆提示",
    version: 1,
    author: "晏迟",
    body: "请提前打开预约码。需要寄存行李时，可以先前往入口旁的服务台。",
  },
];
const groups = [
  {
    value: "plan",
    label: "策展组",
    options: ["江弈", "景澄"].map((label) => ({ value: label, label })),
  },
  {
    value: "copy",
    label: "内容组",
    options: ["温砚", "晏迟"].map((label) => ({ value: label, label })),
  },
];

function DocumentList({ id }: { id: string }) {
  const [value, setValue] = useState<GroupedFilterValue>({
    items: [],
    groups: [],
  });
  const [saved, setSaved] = useState<string[]>([]);
  const active = value.items.length + value.groups.length > 0;
  const chosen = docs.filter(
    (doc) =>
      !active ||
      value.items.includes(doc.author) ||
      groups.some(
        (g) =>
          value.groups.includes(g.value) &&
          g.options.some((o) => o.value === doc.author),
      ),
  );
  const filter = id === "grouped-filter";
  return (
    <>
      <Heading title={filter ? "团队资料" : "清溪展馆"}>
        {filter ? (
          <GroupedFilter
            label="按成员筛选"
            groups={groups}
            value={value}
            onChange={setValue}
          />
        ) : (
          <span className="hc-note">试开放手册</span>
        )}
      </Heading>
      {filter && (
        <div className="hc-filter-state">
          <span role="status">
            {active
              ? [
                  value.groups.length > 0 && `${value.groups.length} 个分组`,
                  value.items.length > 0 && `${value.items.length} 名成员`,
                  `${chosen.length} 份资料`,
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "全部资料"}
          </span>
          {active && (
            <Button
              size="xs"
              variant="ghost"
              onClick={() => setValue({ groups: [], items: [] })}
            >
              清除筛选
            </Button>
          )}
        </div>
      )}
      <ItemGroup>
        {chosen.map(({ title, author, body, version }, i) => {
          const starred = saved.includes(title);
          return (
            <Collapsible
              key={title}
              defaultOpen={id === "collapsible" && i === 0}
            >
              <Item size="sm" className="hc-doc">
                <ItemMedia>
                  {filter ? (
                    <DemoPortrait name={author} />
                  ) : (
                    <FileText className="size-5 text-muted-foreground" />
                  )}
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    <CollapsibleTrigger className="hc-trigger">
                      {title}
                      <ChevronRight />
                    </CollapsibleTrigger>
                  </ItemTitle>
                  <ItemDescription>
                    {author} · 第 {version} 版
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button
                    className="hc-favorite"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`收藏${title}`}
                    aria-pressed={starred}
                    onClick={() =>
                      setSaved(
                        starred
                          ? saved.filter((v) => v !== title)
                          : [...saved, title],
                      )
                    }
                  >
                    <Star className={starred ? "fill-current" : undefined} />
                  </Button>
                </ItemActions>
              </Item>
              <CollapsibleContent className="hc-excerpt">
                <p>{body}</p>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
      </ItemGroup>
    </>
  );
}

function DocumentsPane() {
  const [current, setCurrent] = useState(docs[0]);
  return (
    <ResizablePanelGroup orientation="horizontal" className="hc-reader">
      <ResizablePanel defaultSize="38%" minSize="28%" maxSize="56%">
        <div className="hc-library">
          <Heading title="目录" />
          {docs.map((doc) => (
            <Button
              key={doc.title}
              variant="ghost"
              size="sm"
              aria-current={doc === current ? "page" : undefined}
              onClick={() => setCurrent(doc)}
            >
              <FileText aria-hidden />
              <span className="truncate">{doc.title}</span>
            </Button>
          ))}
        </div>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="调整目录宽度" />
      <ResizablePanel>
        <div className="hc-page" aria-live="polite">
          <GalleryIcon className="size-10 rounded-xl" />
          <Heading title={current.title} />
          <p className="hc-note">清溪展馆 · {current.author}</p>
          <p className="mt-4">{current.body}</p>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

function Team() {
  const [photos, setPhotos] = useState(true);
  return (
    <>
      <Heading title="策展团队">
        <Button size="sm" variant="ghost" onClick={() => setPhotos(!photos)}>
          {photos ? "隐藏头像" : "显示头像"}
        </Button>
      </Heading>
      <ItemGroup>
        {members.map(({ name, job, task }, i) => (
          <Item key={name} size="sm" className="hc-person">
            {photos && i !== members.length - 1 ? (
              <DemoPortrait name={name} />
            ) : (
              <Avatar>
                {photos && <AvatarImage src="data:," alt="头像加载失败" />}
                <AvatarFallback>{name[0]}</AvatarFallback>
              </Avatar>
            )}
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>{job}</ItemDescription>
            </ItemContent>
            <span className="hc-note">{task}</span>
          </Item>
        ))}
      </ItemGroup>
    </>
  );
}

function GuideCard() {
  const [bookmarked, setBookmarked] = useState(false);
  return (
    <Card className="hc-guide">
      <CardHeader>
        <GalleryIcon className="mb-2 size-14 rounded-2xl" />
        <CardTitle>清溪展馆导览手册</CardTitle>
        <CardDescription>试开放版 · 4 位成员共同编辑</CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="收藏手册"
            aria-pressed={bookmarked}
            onClick={() => setBookmarked(!bookmarked)}
          >
            <Bookmark
              className={
                bookmarked
                  ? "fill-current text-primary"
                  : "text-muted-foreground"
              }
            />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        从展厅地图到入口指引，统一参观路线、预约时段和无障碍标识的表达。
      </CardContent>
      <CardFooter className="flex-wrap justify-between gap-2">
        <AvatarGroup aria-label="编辑成员">
          {members.map(({ name }) => (
            <DemoPortrait key={name} name={name} className="size-7" />
          ))}
        </AvatarGroup>
        <Button size="sm" variant="ghost" className="hc-action" asChild>
          <a href="#/principles">
            阅读设计原则
            <ArrowUpRight />
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}

const sessions = [
  { hall: "东展厅", time: "09:00 – 11:00", capacity: 40 },
  { hall: "东展厅", time: "11:00 – 13:00", capacity: 50 },
  { hall: "东展厅", time: "13:00 – 15:00", capacity: 50 },
  { hall: "西展厅", time: "10:00 – 16:00", capacity: 95 },
];
const states = [
  { name: "已完成", variant: "positive" },
  { name: "等待确认", variant: "warning" },
  { name: "已归档", variant: "outline" },
  { name: "执行失败", variant: "danger" },
] as const;
function DataList({ badges }: { badges: boolean }) {
  const [reverse, setReverse] = useState(false);
  const [openOnly, setOpenOnly] = useState(false);
  const Sort = reverse ? ArrowDown : ArrowUp;
  return (
    <>
      <Heading title={badges ? "交付进展" : "预约安排"}>
        {badges ? (
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={openOnly}
            onClick={() => setOpenOnly(!openOnly)}
          >
            {openOnly ? <Check /> : null}只看待处理
          </Button>
        ) : (
          <span className="hc-note">
            共 {sessions.reduce((sum, s) => sum + s.capacity, 0)} 个名额
          </span>
        )}
      </Heading>
      {badges ? (
        <ItemGroup>
          {members.map(({ name, task }, i) => {
            const { variant, name: status } = states[i];
            return openOnly &&
              variant !== "warning" &&
              variant !== "danger" ? null : (
              <Item key={name} size="sm" className="hc-person">
                <DemoPortrait name={name} />
                <ItemContent>
                  <ItemTitle>{task}</ItemTitle>
                  <ItemDescription>{name}</ItemDescription>
                </ItemContent>
                <Badge variant={variant}>{status}</Badge>
              </Item>
            );
          })}
        </ItemGroup>
      ) : (
        <Table aria-label="展厅预约安排">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">展厅</TableHead>
              <TableHead scope="col">开放时段</TableHead>
              <TableHead
                scope="col"
                aria-sort={reverse ? "descending" : "ascending"}
                className="text-right"
              >
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setReverse(!reverse)}
                >
                  <Sort />
                  名额
                </Button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...sessions]
              .sort((a, b) =>
                reverse ? b.capacity - a.capacity : a.capacity - b.capacity,
              )
              .map(({ time, hall, capacity }) => (
                <TableRow key={time}>
                  <TableCell>{hall}</TableCell>
                  <TableCell>{time}</TableCell>
                  <TableCell className="text-right">{capacity} 人</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      )}
    </>
  );
}

function Files({ empty }: { empty: boolean }) {
  const [files, setFiles] = useState<File[]>([]);
  return (
    <>
      <Heading title="展馆资料">
        <span aria-live="polite" className="hc-note">
          {files.length} 个文件
        </span>
      </Heading>
      <FileUpload
        value={files}
        onValueChange={setFiles}
        label="选择展馆资料"
        multiple
      >
        {empty && !files.length ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BookOpen />
              </EmptyMedia>
              <EmptyTitle>还没有资料</EmptyTitle>
              <EmptyDescription>
                添加地图或预约指南。文件仅在本页保留。
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <FileUploadTrigger asChild>
                <Button size="sm">添加资料</Button>
              </FileUploadTrigger>
            </EmptyContent>
          </Empty>
        ) : (
          <FileUploadDropzone aria-label="拖放或选择本地文件">
            <FolderPlus className="size-7 text-primary" />
            <strong>把资料拖到这里</strong>
            <span className="hc-note">文件仅在当前页面保留</span>
            <FileUploadTrigger asChild>
              <Button variant="subtle" size="sm">
                <Paperclip />
                选择文件
              </Button>
            </FileUploadTrigger>
          </FileUploadDropzone>
        )}
      </FileUpload>
      {files.map((f, i) => (
        <Item key={f.name + i} size="sm" className="hc-person">
          <FileText className="size-4 text-muted-foreground" />
          <ItemContent>
            <span className="truncate">{f.name}</span>
          </ItemContent>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`移除 ${f.name}`}
            onClick={() => setFiles(files.filter((file) => file !== f))}
          >
            <X />
          </Button>
        </Item>
      ))}
    </>
  );
}

function ExportProgress() {
  const [progress, setProgress] = useState(60);
  return (
    <>
      <Heading title="导出手册">
        <span className="hc-note">清溪展馆</span>
      </Heading>
      <div className="hc-line" role="status">
        <span>{progress === 100 ? "已生成 PDF" : "正在生成 PDF"}</span>
        <span>{progress}%</span>
      </div>
      <Progress className="my-4" value={progress} aria-label="导出进度" />
      <ToggleGroup
        type="single"
        aria-label="演示进度"
        value={String(progress)}
        onValueChange={(v) => {
          if (v) setProgress(Number(v));
        }}
        size="sm"
      >
        {["25", "60", "100"].map((v) => (
          <ToggleGroupItem key={v} value={v}>
            {v}%
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </>
  );
}

function GuideSections() {
  const [section, setSection] = useState(0);
  return (
    <>
      <Heading title="试开放手册">
        <span className="hc-note">清溪展馆</span>
      </Heading>
      <div className="hc-sections">
        {["概览", "来源", "版本"].map((label, i) => (
          <span key={label} className="inline-flex h-5 items-center">
            {i > 0 && <Separator orientation="vertical" />}
            <Button
              aria-pressed={i === section}
              variant="ghost"
              size="sm"
              onClick={() => setSection(i)}
            >
              {label}
            </Button>
          </span>
        ))}
      </div>
      <Separator className="my-4" />
      <p role="status">
        {
          [
            "参观须知、导览地图及开放时段。",
            "清溪展馆策展组整理，江弈复核。",
            "第 3 版补充了无障碍通道位置。",
          ][section]
        }
      </p>
    </>
  );
}

function SyncState({ id }: { id: string }) {
  const [finished, setFinished] = useState(false);
  const saving = id === "spinner" && !finished;
  // Only this local demonstration simulates the return of a save receipt.
  useEffect(() => {
    if (!saving) return;
    const timer = window.setTimeout(() => setFinished(true), 3200);
    return () => window.clearTimeout(timer);
  }, [saving]);
  return (
    <>
      <Heading title="试开放手册">
        <Button
          variant="ghost"
          size="sm"
          aria-disabled={saving || undefined}
          className="hc-replay"
          onClick={() => {
            if (!saving) setFinished(!finished);
          }}
        >
          {finished || saving ? (
            <>
              <RotateCcw />
              重新演示
            </>
          ) : id === "alert" ? (
            "核对结果"
          ) : (
            "显示内容"
          )}
        </Button>
      </Heading>
      {id === "alert" ? (
        <Alert variant={finished ? "default" : "destructive"}>
          {finished ? <Check /> : <CloudOff />}
          <AlertTitle>
            {finished ? "已找到保存记录" : "保存结果未确认"}
          </AlertTitle>
          <AlertDescription>
            {finished
              ? "第 3 版已保存，可以继续编辑。"
              : "网络中断，草稿仍在。先核对上次保存结果，避免重复提交。"}
          </AlertDescription>
        </Alert>
      ) : id === "skeleton" && !finished ? (
        <div className="hc-line" role="status" aria-label="正在读取手册">
          <Skeleton className="size-10 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ) : (
        <div className="hc-line">
          <GalleryIcon className="size-10 shrink-0 rounded-xl" />
          <span className="flex-1">
            入口导览图<span className="hc-note block">景澄 · 第 3 版</span>
          </span>
          <span data-slot="save-status" role="status" className="hc-note">
            {saving ? (
              <>
                <Spinner aria-hidden="true" />
                <span className="sr-only">正在保存</span>
              </>
            ) : (
              <span>已保存</span>
            )}
          </span>
        </div>
      )}
    </>
  );
}

const records = [
  "预约须知",
  "入馆路线",
  "场次安排",
  "讲解词",
  "无障碍指引",
  "停车说明",
  "入口导览图",
  "讲解员排班",
  "志愿者名单",
  "开馆检查",
  "亲子参观须知",
  "餐饮地图",
  "安全提示",
  "观展反馈",
  "闭馆提醒",
];
function Activity() {
  return (
    <>
      <Heading title="最近更新">
        <span className="hc-note">{records.length} 条记录</span>
      </Heading>
      <ScrollArea className="h-64" aria-label="资料更新记录">
        {records.map((title, i) => (
          <Item size="sm" className="hc-person" key={title}>
            <DemoPortrait name={members[i % members.length].name} />
            <ItemContent>
              <ItemTitle>{title}</ItemTitle>
              <ItemDescription>
                {members[i % members.length].name} 更新了文档
              </ItemDescription>
            </ItemContent>
            <span className="hc-time">
              {16 - Math.floor(i / 3)}:{50 - (i % 3) * 20}
            </span>
          </Item>
        ))}
      </ScrollArea>
    </>
  );
}

function DemoBody({ id }: { id: string }) {
  switch (id) {
    case "selection-bar":
      return <Inbox />;
    case "grouped-filter":
    case "item":
    case "collapsible":
      return <DocumentList id={id} />;
    case "table":
    case "badge":
      return <DataList badges={id === "badge"} />;
    case "avatar":
      return <Team />;
    case "file-upload":
    case "empty":
      return <Files empty={id === "empty"} />;
    case "scroll-area":
      return <Activity />;
    case "resizable":
      return <DocumentsPane />;
    case "progress":
      return <ExportProgress />;
    case "separator":
      return <GuideSections />;
    case "alert":
    case "spinner":
    case "skeleton":
      return <SyncState id={id} />;
    default:
      return null;
  }
}

export function CollectionDemo({ id }: { id: string }) {
  if (id === "card") return <GuideCard />;
  return (
    <div className="hc-window" data-sample={id} key={id}>
      <DemoBody id={id} />
    </div>
  );
}
