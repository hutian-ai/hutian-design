import { layoutChange } from "../../../../src/hooks/use-workbench-layout";
import { useSyncExternalStore, useState } from "react";
import { LayoutPanelLeft, Paintbrush, Type } from "lucide-react";
import { AppearanceMenu } from "../../../../src/ui/appearance";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../../../src/ui/breadcrumb";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../../../../src/ui/sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../src/ui/table";
import {
  WorkbenchHeading,
  WorkbenchSearch,
  WorkbenchToolbar,
  WorkbenchSurface,
} from "../../../../src/ui/workbench-page";
import {
  Workbench,
  WorkbenchAccount,
  WorkbenchPage,
} from "../../../../src/ui/workbench";

const sections = [
  {
    title: "布局",
    icon: LayoutPanelLeft,
    columns: ["区域", "尺寸"],
    rows: [
      ["主导航", "--os-rail"],
      ["顶栏", "--os-header"],
      ["目录", "--os-directory"],
      ["资料", "--os-profile"],
      ["入口", "--os-nav-slots"],
      ["顶栏工具", "--os-tools-slots"],
      ["会话分组", "--os-groups-slots"],
      ["对话与资料", "--os-body-slots"],
      ["正文", "最大宽度 1680px"],
      ["搜索框", "桌面 34px，手机 38px，按 Esc 清空"],
      ["列表", "表头 40px，常规行 64px"],
      ["窄屏", "820px 及以下使用抽屉"],
    ],
  },
  {
    title: "颜色",
    icon: Paintbrush,
    columns: ["角色", "主题变量"],
    rows: [
      ["画布", "--background"],
      ["表面", "--card"],
      ["边线", "--border"],
      ["正文", "--foreground"],
      ["品牌", "--brand"],
    ],
  },
  {
    title: "排版",
    icon: Type,
    columns: ["用途", "规则"],
    rows: [
      ["界面标题", "--ui-title"],
      ["分区标题", "--ui-heading"],
      ["目录行标题", "--ui-label"],
      ["说明", "--ui-detail"],
      ["时间", "--ui-time"],
      ["列表和控件", "名称与状态分层，辅助文字使用次要色"],
      ["代码与标识符", "使用等宽字体"],
    ],
  },
];

function SectionNavigation({
  selected,
  select,
}: {
  selected: string;
  select: (title: string) => void;
}) {
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarGroup>
      <SidebarMenu>
        {sections.map(({ title, icon: Icon }) => (
          <SidebarMenuItem key={title}>
            <SidebarMenuButton
              aria-label={title}
              tooltip={title}
              isActive={selected === title}
              aria-pressed={selected === title}
              onClick={() => {
                select(title);
                setOpenMobile(false);
              }}
            >
              <Icon aria-hidden="true" />
              <span>{title}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

function Measurement({ name }: { name: string }) {
  const value = useSyncExternalStore(
    (notify) => {
      window.addEventListener(layoutChange, notify);
      return () => window.removeEventListener(layoutChange, notify);
    },
    () =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
  );
  return (
    <code>
      {value}
      {name.endsWith("-slots") ? "" : " · " + name}
    </code>
  );
}
export default function WorkbenchDemo() {
  const [selected, select] = useState(sections[0]!.title);
  const [query, setQuery] = useState("");
  const section = sections.find((item) => item.title === selected)!;
  const visible = section.rows.filter((row) =>
    row
      .join(" ")
      .toLocaleLowerCase()
      .includes(query.trim().toLocaleLowerCase()),
  );
  return (
    <Workbench
      className="workbench-console"
      compactRail
      persistPreference={false}
      brand={
        <strong
          aria-label="hutian design"
          className="rounded-xl bg-button-primary p-2 text-sm text-button-primary-foreground"
        >
          hd
        </strong>
      }
      footer={
        <WorkbenchAccount
          name="演示用户"
          subtitle="设计系统"
          items={sections.map(({ title, icon, rows }) => ({
            value: title,
            label: title,
            icon,
            ...(title === "布局"
              ? { shortcut: { count: rows.length, label: "布局规范条数" } }
              : title === "颜色"
                ? { shortcut: "icon" as const }
                : {}),
          }))}
          onSelect={(title) => {
            select(title);
            setQuery("");
          }}
        />
      }
      navigationLabel="设计基础"
      navigation={
        <SectionNavigation
          selected={selected}
          select={(next) => {
            select(next);
            setQuery("");
          }}
        />
      }
      location={
        <Breadcrumb aria-label="当前位置" className="flex-1">
          <BreadcrumbList>
            <BreadcrumbItem>设计系统</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{selected}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      }
      actions={<AppearanceMenu />}
    >
      <WorkbenchPage>
        <WorkbenchHeading title={selected + "规范"} />
        <WorkbenchToolbar>
          <WorkbenchSearch
            value={query}
            label="搜索规范"
            placeholder="搜索规范…"
            onValueChange={setQuery}
          />
          <span role="status" className="ml-auto text-xs text-muted-foreground">
            {visible.length} 项
          </span>
        </WorkbenchToolbar>
        <WorkbenchSurface label="工作台样式与布局">
          <Table>
            <TableHeader>
              <TableRow>
                {section.columns.map((label) => (
                  <TableHead key={label}>{label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map(([label, value]) => (
                <TableRow key={label}>
                  <TableCell>{label}</TableCell>
                  <TableCell>
                    {selected === "颜色" ? (
                      <span className="inline-flex items-center gap-2 font-mono">
                        <span
                          aria-hidden="true"
                          className="size-4 rounded-sm border"
                          style={{ background: "var(" + value + ")" }}
                        />
                        {value}
                      </span>
                    ) : value?.startsWith("--ui-") ? (
                      <span style={{ fontSize: "var(" + value + ")" }}>
                        {value}
                      </span>
                    ) : value?.startsWith("--os-") ? (
                      <Measurement name={value} />
                    ) : (
                      value
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {!visible.length && (
            <p className="p-8 text-center text-muted-foreground">
              没有匹配的规范
            </p>
          )}
        </WorkbenchSurface>
      </WorkbenchPage>
    </Workbench>
  );
}
