import { useEffect, useState, useRef } from "react";
import { layoutChange } from "../../../../src/hooks/use-workbench-layout";
import { useTheme } from "next-themes";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../../../src/ui/table";
import { ArrowRight, Layers, MessageSquare, Palette } from "lucide-react";
import { componentPages, chatPages, type DocPage } from "./catalog";
import { Badge } from "../../../../src/ui/badge";
import { Alert, AlertDescription } from "../../../../src/ui/alert";
import { CodeBlock } from "./parts";
import {
  defaultFamily,
  blueGlassFamily,
} from "../../../../src/ui/appearance-themes";

const swatches = [
  ["background", "画布"],
  ["card", "内容表面"],
  ["surface-raised", "抬升表面"],
  ["surface-active", "活动表面"],
  ["border", "默认边线"],
  ["foreground", "正文"],
  ["muted-foreground", "次要正文"],
  ["faint", "元数据"],
  ["brand", "工作台强调色"],
  ["button-primary", "主操作底色"],
  ["primary-text", "交互文字"],
  ["button-primary-foreground", "主操作文字"],
  ["tone-jade", "青绿标识"],
  ["tone-blue", "蓝色标识"],
  ["tone-violet", "紫色标识"],
  ["tone-amber", "琥珀标识"],
  ["tone-rose", "玫红标识"],
  ["tone-ink", "标识上的图文"],
  ["positive-text", "成功"],
  ["warning", "等待"],
  ["destructive", "失败"],
] as const;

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
          Array.from(colors, (el) => [
            el.dataset.swatch,
            getComputedStyle(el).backgroundColor,
          ]),
        ),
      );
    };
    const frame = requestAnimationFrame(update);
    window.addEventListener(layoutChange, update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(layoutChange, update);
    };
  }, [resolvedTheme]);
  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        {[defaultFamily, blueGlassFamily].map((family) => {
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
                style={{ background: palette.panel, color: palette.text }}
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
      <div ref={preview} className="docs-swatches">
        {swatches.map(([token, label]) => (
          <div key={token} className="docs-swatch">
            <div
              data-swatch={token}
              style={{ background: `var(--${token})` }}
            />
            <strong>{label}</strong>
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
  ["label", "目录行标题", "medium"],
  ["detail", "来源、状态与辅助说明", null],
  ["time", "时间与日期 · 16:40", null],
] as const;

export default function Guide({ page }: { page: DocPage }) {
  switch (page.id) {
    case "introduction":
      return (
        <>
          <div className="docs-intro-note">
            <span className="docs-status-dot" />
            Hutian Design · MIT 开源项目
          </div>
          <section id="overview">
            <h2>从界面到持续协作</h2>
            <p>
              这里集中维护 Hutian
              的主题、基础控件与聊天交互。文档中的预览直接使用组件源码，可以查看状态、操作控件和复制用法。
            </p>
            <div className="docs-entry-grid">
              {[
                {
                  title: "设计基础",
                  desc: "颜色、排版、密度与可访问性。",
                  href: "foundations/colors",
                  icon: Palette,
                  label: "4 篇规范",
                },
                {
                  title: "基础组件",
                  desc: "输入、导航、浮层与反馈。",
                  href: "components/button",
                  icon: Layers,
                  label: `${componentPages.length} 个组件`,
                },
                {
                  title: "Chat UI",
                  desc: "消息、工具、思考、审批与交付。",
                  href: "chat/thread",
                  icon: MessageSquare,
                  label: `${chatPages.length} 篇组件文档`,
                },
              ].map((c) => (
                <a key={c.href} href={`#/${c.href}`} className="docs-entry">
                  <c.icon className="size-5 text-primary" />
                  <span className="mt-5 text-base font-medium">{c.title}</span>
                  <span className="mt-2 text-sm leading-6 text-muted-foreground">
                    {c.desc}
                  </span>
                  <span className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                    {c.label}
                    <ArrowRight className="size-4" />
                  </span>
                </a>
              ))}
            </div>
          </section>
          <section id="usage">
            <h2>如何使用这份文档</h2>
            <ol>
              <li>先了解颜色、排版和密度，再按任务选择组件。</li>
              <li>在组件页操作预览，核对普通、加载、禁用和异常状态。</li>
              <li>
                复制用法，从属性说明定位接口；需要修改时按需打开组件源码。
              </li>
              <li>
                涉及 Matrix、Dock、权限或资源数据时，回到 Hutian 应用接入。
              </li>
            </ol>
            <CodeBlock
              code={
                'import { Button } from "@hutian-ai/design/ui/button";\nimport { Thread } from "@hutian-ai/design/assistant-ui/thread.aui";\n\n<Button variant="outline">查看资料</Button>'
              }
            />
          </section>
          <section id="guidelines">
            <h2>组件与业务各自负责什么</h2>
            <div className="docs-table-wrap">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>设计系统</TableHead>
                    <TableHead>消费应用</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>主题、控件、消息阅读与执行呈现</TableCell>
                    <TableCell>成员、会话、资源、权限与业务动作</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>通过 props、slots 和回调接入</TableCell>
                    <TableCell>提供真实数据、原生回执和授权资源</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>维护通用交互与可访问性</TableCell>
                    <TableCell>验证真实后端与跨设备使用路径</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </section>
        </>
      );
    case "installation":
      return (
        <>
          <section id="overview">
            <h2>准备本地项目</h2>
            <p>
              当前包名为 <code>@hutian-ai/design</code>，尚未发布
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
            <h2>清晰、紧凑、可信</h2>
            <p>
              Hutian
              面向长时间阅读与持续协作。以稳定网格、字号、明度和薄边线建立层级，让内容和下一步动作容易找到。
            </p>
            <div className="docs-principles">
              {[
                [
                  "秩序优先",
                  "同类对象保持可预测的阅读顺序，用排版与间距组织信息。",
                ],
                [
                  "状态有来源",
                  "组件呈现应用提供的事实；不从动画、文本或等待时间推测成功。",
                ],
                [
                  "单一强调色",
                  "主操作和当前入口使用蓝紫色。状态同时提供文字，标识保留青绿色。",
                ],
                [
                  "组合已有组件",
                  "基础交互由 Radix / shadcn 提供，聊天上下文与滚动由 assistant-ui 承担。",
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
              上方两组色样比较预设的渐变取色、阅读区和强调色。下方显示文档当前使用的基础变量。可在右上角切换浅色和深色。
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
                      color: weight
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
                    ["列表标题", "13.5px", "普通行 500，未读行 600"],
                    ["辅助信息", "12px", "来源、状态和说明"],
                    ["时间", "11.5px", "日期和时间使用等宽数字"],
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
            <div className="space-y-5 rounded-md border p-6">
              {[4, 8, 12, 18, 24, 32].map((n) => (
                <div key={n} className="flex items-center gap-5">
                  <span className="w-12 text-right font-mono text-xs text-muted-foreground">
                    {n}px
                  </span>
                  <div
                    className="h-3 rounded-sm bg-primary/70"
                    style={{ width: n * 6 }}
                  />
                  <span className="text-xs text-muted-foreground">
                    {n <= 8 ? "组件内部" : n <= 18 ? "相关内容" : "区块分隔"}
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
                    ["常用圆角", "6–8px"],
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
            <h2>让状态可理解</h2>
            <div className="flex flex-wrap gap-3">
              <Badge>已完成</Badge>
              <Badge variant="secondary">等待确认</Badge>
              <Badge variant="destructive">未完成</Badge>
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
              控件 hover/focus 约 120–160ms；面板展开约 160–220ms。遵守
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
