import { useState } from "react";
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
import { Workbench, WorkbenchPage } from "../../../../src/ui/workbench";

const sections = [
  {
    title: "布局",
    icon: LayoutPanelLeft,
    columns: ["区域", "尺寸"],
    rows: [
      ["主导航", "208px 展开 · 48px 收起"],
      ["顶栏", "56px"],
      ["正文", "最大宽度 1680px"],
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
      ["界面标题", "使用无衬线字体，随内容列起排"],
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

export default function WorkbenchDemo() {
  const [selected, select] = useState(sections[0]!.title);
  const section = sections.find((item) => item.title === selected)!;
  return (
    <Workbench
      persistPreference={false}
      brand={<strong className="pl-1 text-sm">hutian design</strong>}
      navigationLabel="设计基础"
      navigation={<SectionNavigation selected={selected} select={select} />}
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
        <h1 className="text-2xl font-semibold tracking-tight">{selected}</h1>
        <Table>
          <TableHeader>
            <TableRow>
              {section.columns.map((label) => (
                <TableHead key={label}>{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {section.rows.map(([label, value]) => (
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
                  ) : (
                    value
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </WorkbenchPage>
    </Workbench>
  );
}
