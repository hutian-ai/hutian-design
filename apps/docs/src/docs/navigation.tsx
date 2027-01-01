import { useEffect, useRef } from "react";
import {
  AppWindow,
  BookOpen,
  Box,
  Braces,
  CalendarDays,
  CheckSquare2,
  ChevronDown,
  Command,
  Compass,
  GalleryVerticalEnd,
  Workflow,
  LayoutGrid,
  MessageCircle,
  PanelLeft,
  PencilLine,
  SlidersHorizontal,
  Sparkles,
  SwatchBook,
  TextCursorInput,
  type LucideIcon,
} from "lucide-react";
import { componentPages, chatPages, guidePages, type DocPage } from "./catalog";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "../../../../src/ui/collapsible";
const systemIcons: Record<string, LucideIcon> = {
  introduction: LayoutGrid,
  "scenes/workspace": Workflow,
  principles: Compass,
  installation: Braces,
  "foundations/colors": SwatchBook,
  "foundations/typography": TextCursorInput,
  "foundations/spacing": PanelLeft,
  "foundations/motion": Sparkles,
};
export function nameOf(p: DocPage) {
  if (p.id === "introduction") return "交互总览";
  return p.title.replace(/^[a-zA-Z ]+ (?=[^a-zA-Z])/, "");
}
const categories: [string, LucideIcon, string[]][] = [
  [
    "按钮与输入",
    PencilLine,
    [
      "button",
      "input",
      "textarea",
      "input-group",
      "label",
      "field",
      "markdown-editor",
      "file-upload",
    ],
  ],
  [
    "选择与日期",
    CalendarDays,
    [
      "date-picker",
      "calendar",
      "event-calendar-views",
      "select",
      "multi-select",
      "checkbox",
      "radio-group",
      "toggle",
      "toggle-group",
      "switch",
    ],
  ],
  [
    "弹窗与菜单",
    AppWindow,
    [
      "dialog",
      "alert-dialog",
      "sheet",
      "drawer",
      "popover",
      "dropdown-menu",
      "command",
      "tooltip",
    ],
  ],
  [
    "列表与内容",
    GalleryVerticalEnd,
    [
      "item",
      "selection-bar",
      "grouped-filter",
      "table",
      "avatar",
      "badge",
      "card",
      "collapsible",
      "separator",
    ],
  ],
  [
    "状态与反馈",
    CheckSquare2,
    ["sonner", "alert", "empty", "skeleton", "spinner", "progress"],
  ],
  [
    "导航与布局",
    SlidersHorizontal,
    [
      "settings",
      "tabs",
      "sidebar",
      "workbench",
      "breadcrumb",
      "scroll-area",
      "resizable",
      "connection-canvas",
    ],
  ],
];
const collections = categories.map(([name, Icon, items]) => ({
  name,
  Icon,
  items: items.flatMap((id) => componentPages.filter((p) => p.subtitle === id)),
}));
const extra = componentPages.filter(
  (page) => !collections.some((c) => c.items.includes(page)),
);
if (extra.length)
  collections.push({ name: "其他组件", Icon: Box, items: extra });
const chatGroups = [
  {
    name: "会话与输入",
    Icon: MessageCircle,
    items: chatPages.filter((p) =>
      ["thread", "messages", "markdown", "composer", "attachments"].includes(
        p.subtitle,
      ),
    ),
  },
  {
    name: "过程与操作",
    Icon: Command,
    items: chatPages.filter(
      (p) =>
        !["thread", "messages", "markdown", "composer", "attachments"].includes(
          p.subtitle,
        ),
    ),
  },
];
export const readingOrder = [
  ...guidePages,
  ...[...collections, ...chatGroups].flatMap((g) => g.items),
];
export function categoryFor(page: DocPage) {
  return (
    [...collections, ...chatGroups].find((group) =>
      group.items.some((p) => p.id === page.id),
    )?.name ?? page.group
  );
}
type NavProps = { id: string; onNavigate?: () => void };
function Group({
  group,
  id,
  onNavigate,
}: { group: (typeof collections)[number] } & NavProps) {
  const active = group.items.some((p) => p.id === id);
  // Only expand on entering a new section; users can also browse other groups.
  return (
    <Collapsible
      defaultOpen={active}
      key={String(active)}
      className="docs-fold"
    >
      <CollapsibleTrigger className="docs-nav-link">
        <group.Icon />
        <span>{group.name}</span>
        <ChevronDown className="docs-caret" />
      </CollapsibleTrigger>
      <CollapsibleContent className="docs-subnav">
        {group.items.map((p) => (
          <a
            key={p.id}
            href={"#/" + p.id}
            aria-current={p.id === id ? "page" : undefined}
            onClick={onNavigate}
            className="docs-nav-link"
          >
            <span>{nameOf(p)}</span>
          </a>
        ))}
      </CollapsibleContent>
    </Collapsible>
  );
}
export function Nav({ id, onNavigate }: NavProps) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [id]);
  return (
    <nav ref={nav} aria-label="文档目录" className="docs-nav-list">
      {["开始使用", "设计基础"].map((g, i) => (
        <div className="docs-nav-group" key={g}>
          {i > 0 && <h2>{g}</h2>}
          {guidePages
            .filter((p) => p.group === g)
            .map((p) => {
              const Icon = systemIcons[p.id] ?? BookOpen;
              return (
                <a
                  className="docs-nav-link"
                  key={p.id}
                  onClick={onNavigate}
                  aria-current={id === p.id ? "page" : undefined}
                  href={"#/" + p.id}
                >
                  <Icon />
                  <span>{nameOf(p)}</span>
                </a>
              );
            })}
        </div>
      ))}
      <div className="docs-nav-group">
        <h2>基础组件</h2>
        {collections.map((g) => (
          <Group key={g.name} group={g} id={id} onNavigate={onNavigate} />
        ))}
      </div>
      <div className="docs-nav-group">
        <h2>Chat UI</h2>
        {chatGroups.map((g) => (
          <Group key={g.name} group={g} id={id} onNavigate={onNavigate} />
        ))}
      </div>
    </nav>
  );
}
