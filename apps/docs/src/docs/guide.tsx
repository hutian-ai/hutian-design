import { lazy, useEffect, useState, useRef } from "react";
import { layoutChange } from "../../../../src/hooks/use-workbench-layout";
import { toast } from "sonner";
import { Button } from "../../../../src/ui/button";
import { contrastRatio } from "../../../../src/ui/palette";
import { useTheme } from "next-themes";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../../../src/ui/table";
import {
  Copy,
  ArrowRight,
  ListChecks,
  Inbox,
  MessageCircle,
  Settings2,
} from "lucide-react";
import type { DocPage } from "./catalog";
import { Badge } from "../../../../src/ui/badge";
import { Alert, AlertDescription } from "../../../../src/ui/alert";
import { CodeBlock, PreviewTools, Stage } from "./parts";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../../../src/ui/tabs";
import {
  blueGlassFamily,
  hutianGreenFamily,
} from "../../../../src/ui/appearance-themes";

const WorkspaceScene = lazy(() => import("./workspace-scene"));
const swatches = [
  ["background", "画布"],
  ["card", "内容表面"],
  ["popover", "纯色阅读底"],
  ["surface-raised", "抬升表面"],
  ["surface-active", "活动表面"],
  ["border", "默认边线"],
  ["desktop-paper", "阅读区"],
  ["desktop-panel", "浮层表面"],
  ["desktop-line", "内容分隔"],
  ["desktop-rim", "玻璃边缘"],
  ["desktop-track", "分段控件底色"],
  ["desktop-inset", "嵌入式输入"],
  ["control-surface", "次要按钮底色"],
  ["control-border", "控件边线"],
  ["control-hover", "悬停"],
  ["control-selected", "已选中"],
  ["control-focus", "焦点外圈"],
  ["layer-fill", "弹层底色"],
  ["layer-scrim", "模态遮罩"],
  ["foreground", "正文"],
  ["desktop-secondary", "次级文字"],
  ["desktop-tertiary", "可读弱提示"],
  ["brand", "工作台强调色"],
  ["button-primary", "主操作底色"],
  ["primary-text", "交互文字"],
  ["button-primary-foreground", "主操作文字"],
  ["tone-jade", "青绿标识"],
  ["tone-blue", "蓝色标识"],
  ["tone-indigo", "靛蓝标识"],
  ["tone-violet", "紫色标识"],
  ["tone-amber", "琥珀标识"],
  ["tone-rose", "玫红标识"],
  ["tone-ink", "标识上的图文"],
  ["positive-text", "成功"],
  ["warning", "等待"],
  ["destructive", "失败"],
] as const;

const contrastPairs = [
  ["正文", "foreground", "popover"],
  ["次级文字", "desktop-secondary", "popover"],
  ["弱提示", "desktop-tertiary", "popover"],
  ["交互文字", "primary-text", "popover"],
  ["主按钮", "button-primary-foreground", "button-primary"],
] as const;

// Computed sRGB colors may be serialized as rgb(), rgba() or color(srgb …).
// Preserve straight alpha and leave other color spaces in CSS notation.
function swatchValue(el: HTMLElement) {
  const color = getComputedStyle(el).backgroundColor;
  const srgb = color.startsWith("color(srgb ");
  if (!srgb && !/^rgba?\(/.test(color)) return color;
  const channels = color
    .slice(color.indexOf("(") + 1, -1)
    .replace(/^srgb /, "")
    .split(/[ ,/]+/)
    .map(Number);
  if (
    channels.length < 3 ||
    channels.length > 4 ||
    !channels.every(Number.isFinite)
  )
    return color;
  const bytes = channels.map((n, i) =>
    Math.round(n * (srgb || i === 3 ? 255 : 1)),
  );
  if (bytes.some((n) => n < 0 || n > 255)) return color;
  if (bytes[3] === 255) bytes.pop();
  return "#" + bytes.map((n) => n.toString(16).padStart(2, "0")).join("");
}

function ColorSwatches() {
  const { resolvedTheme } = useTheme();
  const preview = useRef<HTMLDivElement>(null);
  const mode = resolvedTheme === "dark" ? "dark" : "light";
  const [values, setValues] = useState<Record<string, string>>({});
  useEffect(() => {
    const update = () => {
      const colors =
        preview.current?.querySelectorAll<HTMLElement>("[data-swatch]");
      if (!colors) return;
      setValues(
        Object.fromEntries(
          Array.from(colors, (el) => [el.dataset.swatch, swatchValue(el)]),
        ),
      );
    };
    const preferences = [
      "(prefers-contrast: more)",
      "(prefers-reduced-transparency: reduce)",
    ].map((query) => window.matchMedia(query));
    for (const pref of preferences) pref.addEventListener("change", update);
    const frame = requestAnimationFrame(update);
    window.addEventListener(layoutChange, update);
    return () => {
      cancelAnimationFrame(frame);
      for (const pref of preferences)
        pref.removeEventListener("change", update);
      window.removeEventListener(layoutChange, update);
    };
  }, [resolvedTheme]);
  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        {[blueGlassFamily, hutianGreenFamily].map((family) => {
          const glass = family.glass[mode];
          const palette = family[mode];
          return (
            <div key={family.id} className="overflow-hidden rounded-xl border">
              <div
                className="flex items-center gap-3 p-4"
                style={{
                  background:
                    "linear-gradient(120deg, " +
                    [glass.start, glass.end, glass.glow].join(",") +
                    ")",
                  color: palette.text,
                }}
              >
                <strong>{family.name}</strong>
                <span className="ml-auto text-xs">
                  {mode === "light" ? "浅色" : "深色"}
                </span>
              </div>
              <div
                className="flex items-center justify-between gap-2 p-4 text-xs"
                style={{ background: palette.canvas, color: palette.text }}
              >
                <span>阅读区</span>
                <span style={{ color: glass.link }}>交互文字</span>
                <code className="inline-flex items-center gap-1.5">
                  <span
                    className="size-3 rounded-full"
                    style={{ background: palette.accent }}
                  />
                  {palette.accent}
                </code>
              </div>
            </div>
          );
        })}
      </div>
      <div className="docs-contrast">
        {contrastPairs.map(([title, ink, surface]) => {
          const ratio =
            values[ink]?.startsWith("#") &&
            values[surface]?.startsWith("#") &&
            values[ink].length === 7 &&
            values[surface].length === 7
              ? contrastRatio(values[ink], values[surface]).toFixed(2) + "∶1"
              : "—";
          return (
            <div key={ink}>
              <span
                style={{
                  color: `var(--${ink})`,
                  background: `var(--${surface})`,
                }}
              >
                {title}
              </span>
              <strong>{ratio}</strong>
            </div>
          );
        })}
      </div>
      <p className="docs-contrast-note">
        前四项以纯色阅读底计算，主按钮使用自身底色。玻璃叠层的实际对比度会随背景变化。
      </p>
      <div ref={preview} className="docs-swatches">
        {swatches.map(([token, label]) => (
          <div key={token} className="docs-swatch">
            <div
              data-swatch={token}
              style={{ background: `var(--${token})` }}
            />
            <strong>{label}</strong>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={"复制变量 --" + token}
              title={"复制 var(--" + token + ")"}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText("var(--" + token + ")");
                  toast.success("已复制 --" + token);
                } catch {
                  toast.error("无法访问剪贴板，请手动选择变量名。");
                }
              }}
            >
              <Copy />
            </Button>
            <code>--{token}</code>
            <span>{values[token]}</span>
          </div>
        ))}
      </div>
    </>
  );
}

const typeRoles = [
  ["title", "工作台页面标题", "strong"],
  ["heading", "目录和分区标题", "strong"],
  ["body", "一起确认周末的展厅预约。", null],
  ["label", "目录行标题", "medium"],
  ["detail", "来源、状态与辅助说明", null],
  ["time", "时间戳 · 16:40", null],
] as const;

const scenes = [
  {
    id: "date-picker",
    name: "项目",
    icon: ListChecks,
    hint: "点日期改期，点任务名编辑，勾选完成后可以撤销。",
    link: "日期选择",
  },
  {
    id: "selection-bar",
    name: "收件箱",
    icon: Inbox,
    hint: "进入多选，试试全选、取消和批量处理。",
    link: "多选工具栏",
  },
  {
    id: "settings",
    name: "设置",
    icon: Settings2,
    hint: "关闭桌面提醒，看看哪些通知仍会保留。",
    link: "设置分组",
  },
  {
    id: "thread",
    name: "聊天",
    icon: MessageCircle,
    hint: "切换对话场景，试试回复和消息操作。",
    link: "对话视图",
  },
];
function Overview() {
  const [active, select] = useState(scenes[0].id);
  const scene = scenes.find((s) => s.id === active) ?? scenes[0];
  const [revision, reset] = useState(0);
  return (
    <div id="overview">
      <Tabs value={active} onValueChange={select} className="docs-preview">
        <div className="docs-preview-toolbar">
          <strong className="docs-intro-title" aria-hidden>
            交互总览
          </strong>
          <TabsList aria-label="交互场景">
            {scenes.map(({ id, name, icon: Icon }) => (
              <TabsTrigger key={id} value={id}>
                <Icon />
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
          <PreviewTools onReset={() => reset((i) => i + 1)} />
        </div>
        {scenes.map(({ id }) => (
          <TabsContent value={id} key={id}>
            <Stage key={revision} id={id} chat={id === "thread"} />
          </TabsContent>
        ))}
      </Tabs>
      <div className="docs-scene-meta">
        <span>{scene.hint}</span>
        <a
          href={"#/" + (active === "thread" ? "chat/" : "components/") + active}
        >
          {scene.link}
          <ArrowRight />
        </a>
      </div>
      <div className="docs-quick">
        <a href="#/scenes/workspace">体验协作动效 →</a>
        <span>常用组件</span>
        {[
          ["button", "按钮"],
          ["dialog", "弹窗"],
          ["dropdown-menu", "菜单"],
          ["field", "表单"],
          ["item", "列表"],
          ["sonner", "轻提示"],
        ].map(([id, name]) => (
          <a key={id} href={"#/components/" + id}>
            {name}
          </a>
        ))}
      </div>
    </div>
  );
}
export default function Guide({
  page,
  section,
}: {
  page: DocPage;
  section?: string | null;
}) {
  switch (page.id) {
    case "scenes/workspace":
      return <WorkspaceScene key={section} section={section} />;
    case "introduction":
      return <Overview />;
    case "installation":
      return (
        <>
          <section id="overview">
            <h2>准备本地项目</h2>
            <p>
              本轮玻璃样式在组件站单独启用。消费应用仍使用原有样式。当前包名为{" "}
              <code>@hutian-ai/design</code>，尚未发布
              npm。将设计项目与消费应用放在同一父目录，先安装并构建设计项目。
            </p>
            <CodeBlock
              language="Shell"
              code={
                "# 在 hutian-design 目录\npnpm install --frozen-lockfile\npnpm build\n\n# 开发本文档站（先停止占用同一端口的持续预览）\npnpm showcase:stop\npnpm dev"
              }
            />
          </section>
          <section id="usage">
            <h2>接入 React 应用</h2>
            <p>
              Hutian Web 的 package.json
              已通过下列相对路径引用本地项目。其他应用按各自目录调整路径。
            </p>
            <CodeBlock
              language="JSON"
              code={
                '{\n  "dependencies": {\n    "@hutian-ai/design": "link:../../../hutian-design"\n  }\n}'
              }
            />
            <h3>导入主题与工具类</h3>
            <p>
              项目使用 Tailwind 4，组件的扫描目录已声明在共享 CSS
              中。应用继续构建自己的页面样式。
            </p>
            <CodeBlock
              language="CSS"
              code={
                '/* 应用 CSS 入口 */\n@import "@hutian-ai/design/styles.css";'
              }
            />
            <h3>共享 React 与 assistant-ui 上下文</h3>
            <CodeBlock
              language="TypeScript"
              code={
                '// Vite resolve 配置\nresolve: {\n  dedupe: [\n    "react", "react-dom",\n    "@assistant-ui/react",\n    "@assistant-ui/react-lexical",\n    "@assistant-ui/react-markdown"\n  ]\n}'
              }
            />
          </section>
          <section id="guidelines">
            <h2>修改与验证</h2>
            <p>
              修改库组件后运行 <code>pnpm build</code>
              ，再重建消费应用。文档站开发直接加载源码并热更新。纯文档调整不需要重新派发原生执行。
            </p>
            <CodeBlock
              language="Shell"
              code={
                "pnpm typecheck\npnpm build:showcase\n\n# macOS 上保持本地文档站运行\npnpm showcase:start\npnpm showcase:status"
              }
            />
            <Alert>
              <AlertDescription>
                文档预览使用示例数据。真实消息、原生审批和资源权限仍在消费应用中验收。
              </AlertDescription>
            </Alert>
          </section>
        </>
      );
    case "principles":
      return (
        <>
          <section id="overview">
            <h2>让内容和操作靠在一起</h2>
            <p>
              项目里先看到任务，收件箱里先看到发来消息的人。控制项只占它需要的空间，展开与收起时保持阅读位置。
            </p>
            <div className="docs-principles">
              {[
                [
                  "内容优先",
                  "用字号、留白和对齐组织一组内容。让图标与头像提示对象，状态同时使用文字或图形。",
                ],
                [
                  "操作留在原处",
                  "改期紧贴日期展开，多选沿用原列表。需要确认一件事时才打开弹窗，关闭后把焦点还给触发项。",
                ],
                [
                  "玻璃有分工",
                  "导航和浮层透出环境色，正文使用更实的底色。遵循减少透明度和减少动态效果的偏好。",
                ],
                [
                  "动作可预期",
                  "悬停与键盘聚焦都能找到下一步。可逆操作提供撤销，危险操作说明影响，远程结果以实际回执为准。",
                ],
              ].map(([t, b], i) => (
                <div key={t}>
                  <span className="text-xs text-faint">0{i + 1}</span>
                  <h3>{t}</h3>
                  <p>{b}</p>
                </div>
              ))}
            </div>
          </section>
          <section id="guidelines">
            <h2>从进入到获得结果</h2>
            <p>
              每条路径都应覆盖进入、输入或选择、提交、等待、必要介入、结果和继续工作。加载、空态、失败、断开与结果未知分别表达，不能用一个
              spinner 代替所有状态。
            </p>
            <ul>
              <li>高频动作明确，低频选项按需展开。</li>
              <li>保存失败保留输入，提交未知保留原操作身份。</li>
              <li>没有真实能力与数据，不预留虚假按钮和统计。</li>
              <li>图标操作有可访问名称，键盘可完成同样动作。</li>
            </ul>
          </section>
        </>
      );
    case "foundations/colors":
      return (
        <>
          <section id="overview">
            <h2>语义颜色</h2>
            <p>
              在右上角切换主题和外观，对照下方色板的实际值。点复制图标可直接复用
              CSS 变量。
            </p>
            <ColorSwatches />
          </section>
          <section id="usage">
            <h2>在组件中使用</h2>
            <CodeBlock
              language="TSX"
              code={
                '<div className="border bg-card text-foreground">\n  <p className="text-muted-foreground">补充说明</p>\n  <Button>主要操作</Button>\n</div>'
              }
            />
          </section>
          <section id="guidelines">
            <h2>颜色使用约定</h2>
            <ul>
              <li>
                主操作与焦点随主题取色，浅底交互文字使用
                primary-text。类别颜色独立于当前主题的强调色。
              </li>
              <li>
                渐变用于外框，玻璃用于导航、输入框和浮层。正文保持清晰，避免在每一行叠加模糊和描边。
              </li>
              <li>
                在目录中用 DirectoryFilters 筛选，用{" "}
                <a href="#/components/selection-bar">SelectionBar</a>{" "}
                批量勾选。预览、勾选和键盘焦点需要各自可辨。
              </li>
              <li>失败、等待、取消等状态始终同时提供文字。</li>
              <li>分层优先使用表面明度差与 1px 边线，不堆重阴影。</li>
              <li>
                从右上角「外观」选择浅色、深色或跟随系统。色板显示当前主题的实际值。
              </li>
            </ul>
          </section>
        </>
      );
    case "foundations/typography":
      return (
        <>
          <section id="overview">
            <h2>文字层级</h2>
            <div className="docs-type-specimen">
              {typeRoles.map(([role, label, weight]) => (
                <p
                  key={role}
                  className="flex flex-wrap items-baseline justify-between gap-2"
                >
                  <span
                    style={{
                      fontSize: "var(--ui-" + role + ")",
                      fontWeight: weight ? "var(--ui-" + weight + ")" : 400,
                      color:
                        weight || role === "body"
                          ? "var(--foreground)"
                          : "var(--muted-foreground)",
                    }}
                  >
                    {label}
                  </span>
                  <code className="text-xs">--ui-{role}</code>
                </p>
              ))}
              <p className="font-mono text-xs text-faint">
                run_20261116 · 版本与机器标识使用等宽字体
              </p>
            </div>
          </section>
          <section id="api">
            <h2>默认界面字号下的尺寸参考</h2>
            <div className="docs-table-wrap">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>角色</TableHead>
                    <TableHead>尺寸</TableHead>
                    <TableHead>用途</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ["页面标题", "20px，窄屏 18px", "工作台页面"],
                    ["分区标题", "17px", "紧凑目录和分区"],
                    ["列表标题", "13px", "普通行 500，未读行 600"],
                    ["辅助信息", "12px", "来源、状态和说明"],
                    ["时间", "11px", "时间戳使用等宽数字"],
                    ["聊天正文", "15px", "消息与公开说明"],
                  ].map((r) => (
                    <TableRow key={r[0]}>
                      {r.map((c) => (
                        <TableCell key={c}>{c}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
          <section id="guidelines">
            <h2>阅读约定</h2>
            <p>
              中文正文不使用等宽字体。完整 ID
              按需读取，长链接和命令允许在容器内换行或滚动，不造成页面溢出。
            </p>
          </section>
        </>
      );
    case "foundations/spacing":
      return (
        <>
          <section id="overview">
            <h2>间距节奏</h2>
            <p>两条竖线之间是实际间距，右侧标注常用场景。</p>
            <div className="space-y-5 rounded-md border p-6">
              {[4, 8, 12, 16, 20, 24, 32].map((n) => (
                <div key={n} className="flex items-center gap-5">
                  <span className="w-12 text-right font-mono text-xs text-muted-foreground">
                    {n}px
                  </span>
                  <div className="w-12">
                    <div
                      className="box-content h-5 border-x border-primary bg-control-selected"
                      style={{ width: `var(--space-${n / 4})` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {n <= 8 ? "组件内部" : n <= 16 ? "相关内容" : "区块分隔"}
                  </span>
                </div>
              ))}
            </div>
          </section>
          <section id="api">
            <h2>工作面尺寸</h2>
            <p>
              主侧栏、顶栏与阅读列使用同一套工作台组件。
              <a href="#/components/workbench">查看交互示例与接入方式</a>
            </p>
            <div className="docs-table-wrap">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>元素</TableHead>
                    <TableHead>约定</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    ["桌面命令栏", "45px"],
                    ["桌面主导航", "宽 61px，入口 50px"],
                    ["目录搜索与分段筛选", "32px / 31px"],
                    ["表单控件高度", "32–40px"],
                    ["面板内容边距", "14–18px"],
                    ["同类内容间距", "10–12px"],
                    ["工作台桌面横向留白", "20–36px"],
                    ["聊天阅读列", "随可用宽度和阅读偏好调整"],
                    ["过程图标 / 图文间距", "16px / 8px"],
                    ["菜单项 / 控件 / 分组 / 浮层", "圆角 6 / 8 / 10 / 14px"],
                  ].map((r) => (
                    <TableRow key={r[0]}>
                      {r.map((c) => (
                        <TableCell key={c}>{c}</TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
          <section id="guidelines">
            <h2>布局约定</h2>
            <p>
              常规文档使用自然滚动；聊天和并排工作区才使用有界高度与独立滚动。窄屏改为单列，宽表格和代码只在自身容器内滚动。
            </p>
          </section>
        </>
      );
    default:
      return (
        <>
          <section id="overview">
            <h2>交互反馈</h2>
            <p>
              点「书签」切换收藏状态，点「开放时间」查看浮层，再打开「资料详情」。按
              Esc 关闭后可继续用键盘操作。
            </p>
            <Stage id="motion" />
            <h3>跨区域动效</h3>
            <p>
              <a href="#/scenes/workspace?section=preview">组织全景</a>
              从项目卡的位置展开和返回。
              <a href="#/scenes/workspace?section=board">项目看板</a>
              让任务沿状态移动，旁边的卡片同时让位。
              <a href="#/chat/execution">执行过程</a>
              按回执更新，手动展开时暂停演示。减少动态效果时保留状态、文字和焦点。
            </p>
            <h3>状态提示</h3>
            <div className="flex flex-wrap gap-3">
              <Badge variant="positive">已完成</Badge>
              <Badge variant="warning">等待确认</Badge>
              <Badge variant="danger">保存失败</Badge>
              <Badge variant="outline">已停止</Badge>
            </div>
            <p>
              文字解释状态，颜色辅助识别。结果未知与失败分别表达，提交中不能提前表现为完成。
            </p>
          </section>
          <section id="usage">
            <h2>键盘与焦点</h2>
            <ul>
              <li>用 Tab 在可操作元素间移动，焦点始终可见。</li>
              <li>菜单与选择控件支持方向键、Enter 与 Escape。</li>
              <li>Dialog / Sheet 必须有标题；关闭后焦点回到触发器。</li>
              <li>图标按钮提供 aria-label；Tooltip 只补充简短说明。</li>
            </ul>
          </section>
          <section id="guidelines">
            <h2>克制的动效</h2>
            <p>
              悬停与按下用 110ms，开关、浮层用 170ms，侧边面板用
              220ms。项目卡展开用 420ms，任务跨列用 460ms。同批任务每隔 65ms
              启动，最多错开 260ms。键盘焦点即时出现。遵守
              prefers-reduced-motion，不用动画推断进度，不用装饰性打字机效果模拟真实响应。
            </p>
            <CodeBlock
              language="CSS"
              code={
                "@media (prefers-reduced-motion: reduce) {\n  * {\n    scroll-behavior: auto !important;\n    transition-duration: 0.01ms !important;\n    animation-duration: 0.01ms !important;\n  }\n}"
              }
            />
          </section>
        </>
      );
  }
}
