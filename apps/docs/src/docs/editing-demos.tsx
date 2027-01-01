import { useId, useState, type ReactNode } from "react";
import {
  Archive,
  ArrowLeft,
  Bold,
  Bookmark,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Circle,
  CircleCheck,
  Columns3,
  Copy,
  Download,
  FileText,
  Folder,
  Grid2X2,
  Italic,
  Link2,
  List,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Pin,
  Search,
  SlidersHorizontal,
  Trash2,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../../../src/ui/button";
import { Input } from "../../../../src/ui/input";
import { Textarea } from "../../../../src/ui/textarea";
import { Label } from "../../../../src/ui/label";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "../../../../src/ui/field";
import {
  SettingsSection,
  SettingsCard,
  SettingsRow,
  SettingsSlider,
} from "../../../../src/ui/settings";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupButton,
} from "../../../../src/ui/input-group";
import {
  OptionSelect,
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
  SelectItem,
} from "../../../../src/ui/select";
import { MultiSelect } from "../../../../src/ui/multi-select";
import { RadioGroup, RadioGroupItem } from "../../../../src/ui/radio-group";
import { Checkbox } from "../../../../src/ui/checkbox";
import { Switch } from "../../../../src/ui/switch";
import { Toggle } from "../../../../src/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../../../../src/ui/toggle-group";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogFooter,
} from "../../../../src/ui/dialog";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogMedia,
} from "../../../../src/ui/alert-dialog";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "../../../../src/ui/sheet";
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
} from "../../../../src/ui/drawer";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "../../../../src/ui/popover";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../../../../src/ui/dropdown-menu";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "../../../../src/ui/command";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../../../src/ui/collapsible";
import { AvatarGroup } from "../../../../src/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../../src/ui/tooltip";
import { DemoPortrait, GalleryIcon } from "./date-demo";
import "./editing-demos.css";

// The rooms, team and collection in this preview are local examples.
const guide = "清溪展馆 · 预约指南";
const text = "东展厅和西展厅的开放日期不同。请按预约日期到场，凭预约码入馆。";
const schedule = [
  {
    day: "5月2日",
    name: "东展厅导览",
    time: "09:00–15:00",
    host: "江弈",
    done: true,
  },
  {
    day: "5月3日",
    name: "西展厅导览",
    time: "10:00–16:00",
    host: "温砚",
    done: false,
  },
  {
    day: "5月4日",
    name: "策展人分享会",
    time: "14:00–15:00",
    host: "景澄",
    done: false,
  },
];
const team = Array.from({ length: 40 }, (_, i) => ({
  value: String(i),
  label:
    ["江弈", "景澄", "温砚", "沈枢", "余珠", "舒简"][i] ??
    "演示成员 " + String(i + 1).padStart(2, "0"),
  description: ["研究协作", "视觉设计", "内容协作", "现场支持"][i % 4],
}));

function Heading({
  title = guide,
  detail,
  children,
}: {
  title?: string;
  detail: string;
  children?: ReactNode;
}) {
  return (
    <header className="ed-heading">
      <GalleryIcon />
      <div className="ed-subject">
        <strong>{title}</strong>
        <span>{detail}</span>
      </div>
      {children}
    </header>
  );
}

function Description() {
  const [body, setBody] = useState(text);
  const [saved, setSaved] = useState(body);
  const changed = saved !== body;
  const id = useId();
  return (
    <>
      <Heading detail="温砚的草稿" />
      <Label htmlFor={id}>入馆提醒</Label>
      <Textarea
        id={id}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        placeholder="写下参观前需要了解的事…"
      />
      <div className="ed-bar">
        <span className="ed-note">{Array.from(body).length} 个字符</span>
        <Button
          size="sm"
          variant="ghost"
          disabled={!changed}
          onClick={() => setBody(saved)}
        >
          还原
        </Button>
        <Button
          size="sm"
          disabled={!changed}
          onClick={() => {
            setSaved(body);
            toast.success("草稿已保存在本页");
          }}
        >
          保存草稿
        </Button>
      </div>
    </>
  );
}

function TitleEditor() {
  const [name, setName] = useState("春季开放日");
  const [saved, setSaved] = useState(name);
  function save() {
    setName(name.trim());
    setSaved(name.trim());
  }
  const id = useId();
  return (
    <>
      <div className="ed-line">
        <GalleryIcon />
        <Field data-invalid={!name.trim()} className="gap-1.5">
          <FieldLabel className="ed-note" htmlFor={id}>
            清溪展馆 · 活动名称
          </FieldLabel>
          <Input
            id={id}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={36}
            required
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === "Escape") setName(saved);
              if (e.key === "Enter" && name.trim()) {
                save();
                e.currentTarget.blur();
              }
            }}
            placeholder="输入名称"
            aria-invalid={!name.trim()}
            aria-describedby={!name.trim() ? id + "-error" : undefined}
          />
          {!name.trim() && (
            <FieldError id={id + "-error"}>请填写活动名称。</FieldError>
          )}
        </Field>
      </div>
      <Collapsible>
        <div className="ed-bar">
          <CollapsibleTrigger asChild>
            <Button className="group" variant="ghost" size="xs">
              <ChevronRight className="group-data-[state=open]:rotate-90" />
              活动信息
            </Button>
          </CollapsibleTrigger>
          <span className="grow" />
          {name === saved ? (
            <span className="ed-note">草稿</span>
          ) : (
            <Button size="sm" disabled={!name.trim()} onClick={save}>
              完成
            </Button>
          )}
        </div>
        <CollapsibleContent>
          <Label className="ed-row">
            活动编号
            <Input className="max-w-[65%]" value="QX-0502" readOnly />
          </Label>
          <Label className="ed-row">
            公开链接
            <Input className="max-w-[65%]" disabled placeholder="发布后生成" />
          </Label>
        </CollapsibleContent>
      </Collapsible>
    </>
  );
}

function Contact() {
  const [name, setName] = useState("温砚");
  const [email, setEmail] = useState("wen@example.org");
  const [invalid, setInvalid] = useState(false);
  const id = useId();
  return (
    <>
      <div className="ed-line">
        <DemoPortrait name={name.trim() || "访客"} className="size-11" />
        <div className="ed-subject">
          <strong>{name.trim() || "未命名联系人"}</strong>
          <span>清溪展馆 · 预约咨询</span>
        </div>
      </div>
      <Field orientation="horizontal" className="ed-contact">
        <FieldLabel htmlFor={id}>联系人</FieldLabel>
        <Input
          id={id}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="姓名"
          aria-describedby={id + "-hint"}
        />
        <FieldDescription id={id + "-hint"}>
          显示在预约确认函的末尾。
        </FieldDescription>
      </Field>
      <Field
        orientation="horizontal"
        className="ed-contact"
        data-invalid={invalid}
      >
        <FieldLabel htmlFor={id + "-email"}>邮箱</FieldLabel>
        <Input
          type="email"
          required
          id={id + "-email"}
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setInvalid(!e.target.validity.valid);
          }}
          placeholder="name@example.org"
          aria-invalid={invalid}
          aria-describedby={invalid ? id + "-error" : undefined}
        />
        {invalid && (
          <FieldError id={id + "-error"}>
            请输入完整的邮件地址，例如 wen@example.org。
          </FieldError>
        )}
      </Field>
    </>
  );
}

function Notifications({ simple = false }: { simple?: boolean }) {
  const [on, setOn] = useState(true);
  const [mode, setMode] = useState("sound");
  const [volume, setVolume] = useState(60);
  const id = useId();
  return (
    <SettingsSection
      title={simple ? "消息预览" : "通知与声音"}
      hint="清溪展馆 · 策展组"
    >
      <SettingsCard>
        <SettingsRow title={simple ? "显示消息内容" : "桌面提醒"} htmlFor={id}>
          <Switch id={id} checked={on} onCheckedChange={setOn} />
        </SettingsRow>
        {simple ? (
          <SettingsRow
            title="显示群名"
            hint="由工作区统一开启"
            htmlFor={id + "-group"}
          >
            <Switch id={id + "-group"} checked disabled />
          </SettingsRow>
        ) : (
          on && (
            <>
              <SettingsRow title="提醒方式" wrap>
                <Select value={mode} onValueChange={setMode}>
                  <SelectTrigger aria-label="提醒方式" size="sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="banner">仅横幅</SelectItem>
                    <SelectItem value="sound">横幅和声音</SelectItem>
                  </SelectContent>
                </Select>
              </SettingsRow>
              {mode === "sound" && (
                <SettingsRow title="提示音量" wrap>
                  <div className="flex w-44 max-w-full items-center gap-3 tabular-nums">
                    <SettingsSlider
                      label="提示音量"
                      min={0}
                      max={100}
                      value={volume}
                      valueText={volume + "%"}
                      onValueChange={setVolume}
                    />
                    {volume}%
                  </div>
                </SettingsRow>
              )}
            </>
          )
        )}
      </SettingsCard>
      {simple ? (
        <div className="ed-line" role="status">
          <DemoPortrait name="温砚" />
          <div className="ed-subject">
            <strong>清溪展馆 · 策展组</strong>
            <span>{on ? "温砚发来了预约指南" : "收到一条新消息"}</span>
          </div>
          <span className="ed-note">现在</span>
        </div>
      ) : (
        <span className="ed-note" role="status">
          {on ? "只在有人提到你时提醒。" : "已静音，仍会在收件箱保留通知。"}
        </span>
      )}
    </SettingsSection>
  );
}

async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast.success("已复制演示链接");
  } catch {
    toast.error("无法复制链接", { description: "请检查浏览器的剪贴板权限。" });
  }
}

function Links() {
  const [query, setQuery] = useState("");
  const items = ["东展厅地图", "西展厅地图", "预约指南"];
  const [links, setLinks] = useState([
    "example.org/east",
    "example.org/west",
    "example.org/guide",
  ]);
  const filtered = items
    .map((title, i) => ({ title, i }))
    .filter(({ title, i }) =>
      (title + links[i]).toLowerCase().includes(query.trim().toLowerCase()),
    );
  return (
    <>
      <Heading title="参观链接" detail="清溪展馆 · 3 个链接" />
      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="搜索链接"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索名称或网址"
        />
        {query && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon-xs"
              aria-label="清除搜索"
              title="清除搜索"
              onClick={() => setQuery("")}
            >
              <X />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
      {filtered.map(({ title, i }) => (
        <div key={title} className="ed-line ed-link">
          <span>{title}</span>
          <InputGroup>
            <InputGroupAddon>https://</InputGroupAddon>
            <InputGroupInput
              aria-label={title + "网址"}
              value={links[i]}
              onChange={(e) =>
                setLinks(
                  links.map((link, index) =>
                    index === i ? e.target.value : link,
                  ),
                )
              }
            />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <InputGroupButton
                    size="icon-xs"
                    aria-label={"复制" + title + "地址"}
                    disabled={!links[i].trim()}
                    onClick={() => void copyLink("https://" + links[i].trim())}
                  >
                    <Copy />
                  </InputGroupButton>
                </TooltipTrigger>
                <TooltipContent>复制地址</TooltipContent>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
        </div>
      ))}
      {!filtered.length && (
        <span className="ed-note" role="status">
          没有匹配的链接
        </span>
      )}
    </>
  );
}

function Audience() {
  const [ids, setIds] = useState(["0", "1", "2"]);
  const members = team.filter((person) => ids.includes(person.value));
  return (
    <>
      <Heading title="导览彩排" detail="清溪展馆 · 5月1日 15:00" />
      <div className="ed-bar">
        <span className="mr-auto">参与成员</span>
        <MultiSelect
          label="选择演示成员"
          emptyLabel="选择成员"
          options={team}
          value={ids}
          onChange={setIds}
          maxSelected={50}
          description="全选仅包含当前名单，后续加入的成员不会自动选中。"
        />
      </div>
      <div className="ed-line" role="status">
        <AvatarGroup>
          {members.slice(0, 5).map((person) => (
            <DemoPortrait
              key={person.value}
              className="size-6"
              name={
                person.label.startsWith("演示")
                  ? person.label.slice(-2)
                  : person.label
              }
            />
          ))}
        </AvatarGroup>
        <span className="ed-note">已选择 {members.length} 位成员</span>
      </div>
    </>
  );
}

function Checklist() {
  const [checks, setChecks] = useState([true, false, false]);
  const count = checks.filter(Boolean).length;
  return (
    <>
      <Heading
        title="开放前检查"
        detail={"清溪展馆 · 已完成 " + count + " / " + checks.length}
      />
      <Label className="ed-line">
        <Checkbox
          checked={
            count === checks.length ? true : count ? "indeterminate" : false
          }
          onCheckedChange={(v) => setChecks(checks.map(() => v === true))}
        />
        全部完成
      </Label>
      <div className="ed-list">
        {["确认两馆开放时间", "更新东展厅预约名额", "校对导览地图"].map(
          (label, i) => (
            <Label key={label} className="ed-row">
              <Checkbox
                checked={checks[i]}
                onCheckedChange={(v) =>
                  setChecks(
                    checks.map((item, j) => (j === i ? v === true : item)),
                  )
                }
              />
              <span
                className={
                  checks[i] ? "line-through text-muted-foreground" : ""
                }
              >
                {label}
              </span>
            </Label>
          ),
        )}
        <Label className="ed-row text-muted-foreground">
          <Checkbox disabled />
          发布预约页<span className="ed-note ml-auto">由馆方确认</span>
        </Label>
      </div>
    </>
  );
}

function ScheduleView({ kind }: { kind: string }) {
  const [view, setView] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = schedule.filter(
    (s) => status === "all" || s.done === (status === "done"),
  );
  return (
    <>
      <Heading title="开放日安排" detail="清溪展馆 · 5月2日至4日">
        {kind === "select" && (
          <OptionSelect
            aria-label="阅读视图"
            size="sm"
            value={view}
            onValueChange={setView}
            options={[
              { value: "", label: "默认视图" },
              { value: "list", label: "紧凑列表" },
              { value: "calendar", label: "日历" },
              { value: "timeline", label: "时间线", disabled: true },
            ]}
          />
        )}
      </Heading>
      {kind === "radio-group" && (
        <RadioGroup
          aria-label="布局"
          value={view || "list"}
          onValueChange={setView}
          className="flex flex-wrap gap-5"
        >
          <Label>
            <RadioGroupItem value="list" />
            <List className="size-4" />
            列表
          </Label>
          <Label>
            <RadioGroupItem value="grid" />
            <Grid2X2 className="size-4" />
            网格
          </Label>
          <Label className="text-muted-foreground">
            <RadioGroupItem value="board" disabled />
            <Columns3 className="size-4" />
            看板
          </Label>
        </RadioGroup>
      )}
      {kind === "toggle-group" && (
        <ToggleGroup
          aria-label="活动进度"
          type="single"
          size="sm"
          value={status}
          onValueChange={(v) => {
            if (v) setStatus(v);
          }}
        >
          <ToggleGroupItem value="all">全部</ToggleGroupItem>
          <ToggleGroupItem value="active">进行中</ToggleGroupItem>
          <ToggleGroupItem value="done">已完成</ToggleGroupItem>
        </ToggleGroup>
      )}
      <div className="ed-list" data-view={view} aria-live="polite">
        {filtered.map((item) => (
          <div key={item.day} className="ed-row">
            <span className="ed-note">{item.day}</span>
            <span>{item.name}</span>
            {view !== "list" && (
              <span className="ed-note ml-auto">{item.time}</span>
            )}
            {kind === "toggle-group" ? (
              item.done ? (
                <CircleCheck
                  aria-label="已完成"
                  className="size-4 text-primary"
                />
              ) : (
                <Circle
                  className="size-4 text-muted-foreground"
                  aria-label="进行中"
                />
              )
            ) : (
              <span className="ed-note ml-auto">{item.host}</span>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function Passage({ kind }: { kind: string }) {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [compact, setCompact] = useState(false);
  const [size, setSize] = useState(15);
  return (
    <>
      <Heading detail="参观须知">
        {kind === "toggle" ? (
          <div className="ed-line">
            <Toggle
              size="sm"
              aria-label="加粗"
              title="加粗"
              pressed={bold}
              onPressedChange={setBold}
            >
              <Bold />
            </Toggle>
            <Toggle
              size="sm"
              aria-label="斜体"
              title="斜体"
              pressed={italic}
              onPressedChange={setItalic}
            >
              <Italic />
            </Toggle>
            <Toggle size="sm" aria-label="下划线" title="下划线" disabled>
              <Underline />
            </Toggle>
          </div>
        ) : (
          <Popover>
            <PopoverTrigger asChild>
              <Button size="sm" variant="ghost">
                <SlidersHorizontal />
                调整显示
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              aria-label="阅读偏好"
              className="space-y-3"
            >
              <div className="ed-bar">
                <strong className="mr-auto">阅读偏好</strong>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => {
                    setSize(15);
                    setCompact(false);
                  }}
                >
                  还原
                </Button>
              </div>
              <div className="ed-line">
                <span className="shrink-0">字号</span>
                <SettingsSlider
                  label="字号"
                  min={13}
                  max={20}
                  value={size}
                  onValueChange={setSize}
                />
                <span className="tabular-nums">{size}</span>
              </div>
              <Label className="ed-line justify-between">
                紧凑模式
                <Switch checked={compact} onCheckedChange={setCompact} />
              </Label>
            </PopoverContent>
          </Popover>
        )}
      </Heading>
      <p
        style={{
          fontSize: size,
          lineHeight: compact ? 1.45 : 1.9,
          fontWeight: bold ? 700 : 400,
          fontStyle: italic ? "italic" : "normal",
        }}
      >
        {text}
      </p>
    </>
  );
}

function Rename() {
  const [name, setName] = useState("清溪展馆 · 策展组");
  const [next, setNext] = useState(name);
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <Heading title={name} detail="4 位成员">
      <Dialog
        open={open}
        onOpenChange={(v) => {
          if (v) setNext(name);
          setOpen(v);
        }}
      >
        <DialogTrigger asChild>
          <Button size="sm" variant="subtle">
            <Pencil />
            编辑资料
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader className="ed-dialog-heading">
            <GalleryIcon />
            <DialogTitle>编辑群资料</DialogTitle>
            <DialogDescription>新群名仅在本页预览。</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!next.trim()) return;
              setName(next.trim());
              setOpen(false);
              toast.success("群名已更新");
            }}
          >
            <Field className="gap-2">
              <FieldLabel htmlFor={id}>群名称</FieldLabel>
              <Input
                id={id}
                value={next}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setNext(e.target.value)}
                maxLength={36}
                required
              />
            </Field>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="ghost">
                  取消
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={!next.trim() || next.trim() === name}
              >
                保存
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Heading>
  );
}

function Remove() {
  const [removed, setRemoved] = useState(false);
  const restore = () => setRemoved(false);
  return removed ? (
    <div className="ed-bar">
      <span className="ed-note" role="status">
        已移出我的书签
      </span>
      <Button variant="ghost" size="sm" onClick={restore}>
        <Undo2 />
        撤销
      </Button>
    </div>
  ) : (
    <Heading detail="我的书签">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="sm">
            <Trash2 />
            移除
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-transparent">
              <GalleryIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>从书签中移除指南？</AlertDialogTitle>
            <AlertDialogDescription>
              指南仍保留在团队资料中，其他成员的书签不受影响。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setRemoved(true);
                toast("已移出书签", {
                  action: { label: "撤销", onClick: restore },
                });
              }}
            >
              移除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Heading>
  );
}

function DocumentInfo({ motion = false }: { motion?: boolean }) {
  const [saved, setSaved] = useState(false);
  return (
    <Heading detail={saved ? "已加入书签" : "温砚 · 今天 16:40"}>
      {motion && (
        <>
          <Button
            size="sm"
            variant="ghost"
            aria-pressed={saved}
            onClick={() => setSaved(!saved)}
          >
            <Bookmark fill={saved ? "currentColor" : "none"} />
            书签
          </Button>
          <Popover>
            <PopoverTrigger asChild>
              <Button size="sm" variant="ghost">
                <CalendarDays />
                开放时间
              </Button>
            </PopoverTrigger>
            <PopoverContent
              aria-label="展厅开放时间"
              className="grid gap-3 text-[length:var(--ui-label)]"
            >
              {schedule.slice(0, 2).map((room) => (
                <div
                  key={room.name}
                  className="flex items-center justify-between gap-3"
                >
                  <strong className="font-medium">{room.name}</strong>
                  <span className="tabular-nums text-muted-foreground">
                    {room.day} · {room.time}
                  </span>
                </div>
              ))}
            </PopoverContent>
          </Popover>
        </>
      )}
      <Sheet>
        <SheetTrigger asChild>
          <Button size="sm" variant="ghost">
            资料详情
            <ChevronRight />
          </Button>
        </SheetTrigger>
        <SheetContent className="overflow-y-auto p-6">
          <SheetHeader className="p-0">
            <GalleryIcon />
            <SheetTitle>{guide}</SheetTitle>
            <SheetDescription>温砚更新于今天 16:40 · 演示</SheetDescription>
          </SheetHeader>
          <p className="text-sm leading-7">{text}</p>
          <div className="ed-list">
            {schedule.slice(0, 2).map((item) => (
              <div key={item.name} className="ed-row flex-wrap">
                <MapPin className="size-4 text-muted-foreground" />
                {item.name}
                <span className="ed-note ml-auto">
                  {item.day} · {item.time}
                </span>
              </div>
            ))}
          </div>
          <Button
            variant="subtle"
            aria-pressed={saved}
            onClick={() => setSaved(!saved)}
          >
            <Bookmark fill={saved ? "currentColor" : "none"} />
            {saved ? "移出书签" : "加入书签"}
          </Button>
        </SheetContent>
      </Sheet>
    </Heading>
  );
}

function TaskDrawer() {
  const [tasks, setTasks] = useState(schedule.map((s) => s.done));
  const count = tasks.filter(Boolean).length;
  return (
    <Heading
      title="开放日安排"
      detail={"已完成 " + count + " / " + tasks.length}
    >
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="subtle" size="sm">
            查看任务
            <ChevronDown />
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <div className="mx-auto w-full max-w-md overflow-y-auto p-5">
            <DrawerHeader>
              <DrawerTitle>开放日安排</DrawerTitle>
              <DrawerDescription>
                清溪展馆 · 已完成 {count} / {tasks.length} · 演示
              </DrawerDescription>
            </DrawerHeader>
            <div className="ed-list">
              {schedule.map((s, i) => (
                <Label className="ed-row" key={s.name}>
                  <Checkbox
                    checked={tasks[i]}
                    onCheckedChange={(v) =>
                      setTasks(
                        tasks.map((task, j) => (j === i ? v === true : task)),
                      )
                    }
                  />
                  {s.name}
                  <span className="ed-note ml-auto">
                    {s.day} · {s.host}
                  </span>
                </Label>
              ))}
            </div>
            <DrawerClose asChild>
              <Button className="mt-4 w-full" variant="secondary">
                完成
              </Button>
            </DrawerClose>
          </div>
        </DrawerContent>
      </Drawer>
    </Heading>
  );
}

function DocumentMenu() {
  const [archived, setArchived] = useState(false);
  return (
    <Heading detail={archived ? "已归档" : "团队资料 · 温砚"}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="ghost">
            更多操作
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={() => void copyLink("https://example.org/guide")}
            >
              <Link2 />
              复制链接
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <a
                href={
                  "data:text/plain;charset=utf-8," +
                  encodeURIComponent(guide + "\n\n" + text)
                }
                download="清溪展馆预约指南-演示.txt"
              >
                <Download />
                导出资料
              </a>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              onSelect={() => {
                setArchived(!archived);
                toast(archived ? "已移回团队资料" : "已归档", {
                  action: {
                    label: "撤销",
                    onClick: () => setArchived(archived),
                  },
                });
              }}
            >
              <Archive />
              {archived ? "移回团队资料" : "归档"}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </Heading>
  );
}

const results = [
  { name: guide, kind: "文档", icon: FileText, content: text },
  {
    name: "清溪展馆 · 策展组",
    kind: "群聊",
    icon: MessageCircle,
    content: "温砚已更新预约指南，东展厅的入口时间已拆分。",
  },
  {
    name: "春季开放日",
    kind: "项目",
    icon: Folder,
    content: "5月2日至4日，安排两场展厅导览和一场策展人分享会。",
  },
  {
    name: "导览彩排",
    kind: "日程",
    icon: CalendarDays,
    content: "5月1日 15:00，在东展厅入口集合。",
  },
];
function QuickFind() {
  const [selected, setSelected] = useState<(typeof results)[number]>();
  const [query, setQuery] = useState("");
  return selected ? (
    <>
      <div className="ed-line">
        <Button
          variant="ghost"
          size="xs"
          onClick={() => setSelected(undefined)}
        >
          <ArrowLeft />
          返回搜索
        </Button>
        <span className="ed-note">{selected.kind}</span>
      </div>
      <strong>{selected.name}</strong>
      <p className="text-sm leading-6">{selected.content}</p>
    </>
  ) : (
    <Command label="搜索工作台" className="h-auto bg-transparent">
      <CommandInput
        placeholder="搜索会话、资料或日程"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>没有匹配的内容</CommandEmpty>
        <CommandGroup heading={query ? "搜索结果" : "最近访问"}>
          {results.map((item) => (
            <CommandItem
              key={item.name}
              value={item.name + " " + item.kind}
              onSelect={() => setSelected(item)}
              className="gap-3 py-2"
            >
              <item.icon />
              {item.name}
              <span className="ed-note ml-auto">{item.kind}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

function Feedback() {
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState(false);
  return (
    <>
      <Heading detail={pinned ? "已置顶 · 团队资料" : "团队资料 · 温砚"} />
      <div className="ed-line flex-wrap">
        <Button
          size="sm"
          variant="subtle"
          onClick={() => {
            setPinned(!pinned);
            toast.success(pinned ? "已取消置顶" : "已置顶指南", {
              action: { label: "撤销", onClick: () => setPinned(pinned) },
            });
          }}
        >
          <Pin />
          {pinned ? "取消置顶" : "置顶"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast("已是最新版本")}>
          检查更新
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() =>
            toast.warning("还有 2 项待确认", {
              description: "请核对两馆开放时间。",
            })
          }
        >
          检查发布条件
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setError(true);
            toast.error("无法同步演示副本", {
              description: "已保留本页草稿。",
            });
          }}
        >
          同步副本
        </Button>
      </div>
      {error && (
        <div className="ed-bar">
          <span className="ed-note" role="alert">
            演示副本离线，草稿保留在本页。
          </span>
          <Button variant="ghost" size="xs" onClick={() => setError(false)}>
            知道了
          </Button>
        </div>
      )}
    </>
  );
}

function Scene({ id }: { id: string }) {
  switch (id) {
    case "input":
      return <TitleEditor />;
    case "textarea":
      return <Description />;
    case "field":
      return <Contact />;
    case "settings":
      return <Notifications />;
    case "input-group":
      return <Links />;
    case "select":
    case "radio-group":
    case "toggle-group":
      return <ScheduleView kind={id} />;
    case "multi-select":
      return <Audience />;
    case "checkbox":
      return <Checklist />;
    case "switch":
      return <Notifications simple />;
    case "toggle":
    case "popover":
      return <Passage kind={id} />;
    case "dialog":
      return <Rename />;
    case "alert-dialog":
      return <Remove />;
    case "sheet":
      return <DocumentInfo />;
    case "motion":
      return <DocumentInfo motion />;
    case "drawer":
      return <TaskDrawer />;
    case "dropdown-menu":
      return <DocumentMenu />;
    case "command":
      return <QuickFind />;
    case "sonner":
      return <Feedback />;
    default:
      return null;
  }
}

export function EditingDemo({ id }: { id: string }) {
  return (
    <div className="ed-window" data-example={id}>
      <Scene key={id} id={id} />
    </div>
  );
}
