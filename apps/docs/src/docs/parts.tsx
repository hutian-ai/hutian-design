import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  Check,
  Copy,
  RotateCcw,
  ChevronDown,
  Code2,
  PanelsTopLeft,
  Wallpaper,
} from "lucide-react";
import { Button } from "../../../../src/ui/button";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "../../../../src/ui/tabs";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "../../../../src/ui/collapsible";
import { Skeleton } from "../../../../src/ui/skeleton";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "../../../../src/ui/table";
import type { DocPage, PropRow } from "./catalog";
const TaskList = lazy(() =>
  import("./date-demo").then((m) => ({ default: m.DateDemo })),
);
const UiDemo = lazy(() => import("./ui-demos"));
const ChatDemo = lazy(() => import("./chat-demos"));
const rawSources = import.meta.glob("../../../../src/**/*.{ts,tsx,css}", {
  query: "?raw",
  import: "default",
});
class PreviewBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div role="alert" className="space-y-2 text-sm text-muted-foreground">
        <p>组件预览暂不可用。</p>
        <p>可以继续阅读使用方法和源码，核对当前组件的参数。</p>
      </div>
    ) : (
      this.props.children
    );
  }
}
export function CodeBlock({
  code,
  language = "TSX",
}: {
  code: string;
  language?: string;
}) {
  const [copy, setCopy] = useState<"idle" | "done" | "failed">("idle");
  return (
    <div className="docs-code">
      <div className="docs-code-header">
        <span>{language}</span>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="复制代码"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopy("done");
            } catch {
              setCopy("failed");
            }
          }}
        >
          {copy === "done" ? <Check /> : <Copy />}
        </Button>
      </div>
      <pre tabIndex={0} aria-label={`${language} 示例代码`}>
        <code>{code}</code>
      </pre>
      {copy !== "idle" && (
        <span
          role="status"
          className={copy === "failed" ? "docs-copy-message" : "sr-only"}
        >
          {copy === "done"
            ? "代码已复制"
            : "无法自动复制，请选择代码手动复制。"}
        </span>
      )}
    </div>
  );
}
export function ApiTable({ rows }: { rows: PropRow[] }) {
  return (
    <div className="docs-table-wrap">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>属性</TableHead>
            <TableHead>类型 / 默认值</TableHead>
            <TableHead>说明</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.name}>
              <TableCell>
                <code>{r.name}</code>
              </TableCell>
              <TableCell>
                <code>{r.type}</code>
                <span className="mt-1 block text-xs text-faint">
                  默认：{r.default || "—"}
                </span>
              </TableCell>
              <TableCell>{r.description}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <p className="docs-table-note">
        列出当前本地实现的常用属性。原生和上游 primitive
        属性继续透传；完整接口见「源码」。
      </p>
    </div>
  );
}
export function SourceView({
  path,
  initiallyOpen = false,
}: {
  path: string;
  initiallyOpen?: boolean;
}) {
  const [open, toggle] = useState(initiallyOpen);
  return (
    <Collapsible open={open} onOpenChange={toggle}>
      <CollapsibleTrigger asChild>
        <Button variant="outline" className="w-full justify-between gap-3">
          <span className="flex min-w-0 items-center gap-2">
            <Code2 className="size-4 shrink-0" />
            <span className="truncate font-mono text-xs">{path}</span>
          </span>
          <ChevronDown className="size-4 shrink-0" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="mt-3">
        <SourceCode path={path} />
      </CollapsibleContent>
    </Collapsible>
  );
}

function SourceCode({ path }: { path: string }) {
  const [source, show] = useState<string | null>();
  useEffect(() => {
    let current = true;
    const load = rawSources[`../../../../${path}`];
    if (!load) {
      show(null);
      return;
    }
    load().then(
      (value) => {
        if (current) show(String(value));
      },
      () => {
        if (current) show(null);
      },
    );
    return () => {
      current = false;
    };
  }, [path]);
  return source === undefined ? (
    <p role="status">正在读取源码…</p>
  ) : source === null ? (
    <p role="alert">源码暂不可读取，请核对本地构建。</p>
  ) : (
    <CodeBlock code={source} language={path.endsWith(".css") ? "CSS" : "TSX"} />
  );
}
export function PreviewTools({ onReset }: { onReset: () => void }) {
  const [plain, setPlain] = useState(
    () => sessionStorage.getItem("docs-plain") === "1",
  );
  return (
    <div className="docs-preview-tools">
      <Button
        size="sm"
        variant="ghost"
        title={plain ? "恢复主题背景" : "在纯色背景上查看"}
        aria-label="纯色背景"
        aria-pressed={plain}
        data-plain={plain}
        onClick={() => {
          sessionStorage.setItem("docs-plain", plain ? "0" : "1");
          setPlain(!plain);
        }}
      >
        {plain ? <Wallpaper /> : <PanelsTopLeft />}
        <span>{plain ? "主题背景" : "纯色背景"}</span>
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={onReset}
        className="docs-reset"
        title="重置示例"
        aria-label="重置示例"
      >
        <RotateCcw />
        <span>重置</span>
      </Button>
    </div>
  );
}
export function Stage({ id, chat = false }: { id: string; chat?: boolean }) {
  const full =
    chat &&
    [
      "thread",
      "composer",
      "attachments",
      "execution",
      "approval",
      "questions",
      "states",
    ].includes(id);
  return (
    <div className="docs-stage" data-example={id}>
      <PreviewBoundary>
        <Suspense fallback={<Skeleton className="h-32 w-full max-w-lg" />}>
          {chat ? (
            <div
              className={
                "docs-demo-paper " + (full ? "docs-chat" : "docs-chat-mini")
              }
            >
              <ChatDemo id={id} />
            </div>
          ) : id === "date-picker" ? (
            <TaskList />
          ) : (
            <UiDemo id={id} />
          )}
        </Suspense>
      </PreviewBoundary>
    </div>
  );
}
const views = {
  preview: "预览",
  code: "用法",
  api: "属性",
  guidelines: "交互",
  source: "源码",
};
function viewOf(section?: string | null) {
  if (section === "usage") return "code";
  return section && Object.hasOwn(views, section) ? section : "preview";
}
export function Preview({
  page,
  section,
}: {
  page: DocPage;
  section?: string | null;
}) {
  const [value, setValue] = useState(() => viewOf(section));
  const [rev, reset] = useState(0);
  useEffect(() => setValue(viewOf(section)), [section]);
  return (
    <Tabs value={value} onValueChange={setValue} className="docs-preview">
      <div className="docs-preview-toolbar">
        <TabsList aria-label="组件文档">
          {Object.entries(views).map(([key, title]) => (
            <TabsTrigger key={key} value={key}>
              {title}
            </TabsTrigger>
          ))}
        </TabsList>
        {value === "preview" && (
          <PreviewTools onReset={() => reset((i) => i + 1)} />
        )}
      </div>
      <TabsContent value="preview" forceMount hidden={value !== "preview"}>
        <Stage key={rev} chat={page.group === "Chat UI"} id={page.subtitle} />
      </TabsContent>
      <TabsContent value="code">
        <CodeBlock code={page.code || ""} />
      </TabsContent>
      <TabsContent value="api">
        <ApiTable rows={page.props ?? []} />
      </TabsContent>
      <TabsContent value="guidelines">
        <section className="docs-notes">
          <h2>使用建议</h2>
          <ul>
            {(page.notes?.length
              ? page.notes
              : [
                  page.description,
                  "用 Tab 检查焦点顺序，用键盘完成选择，关闭浮层后回到触发位置。",
                  "切换浅色与深色，核对文字、状态和边界的辨识度。",
                ]
            ).map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <a href="#/principles">查看设计原则</a>
        </section>
      </TabsContent>
      <TabsContent value="source">
        {page.source && <SourceView path={page.source} initiallyOpen />}
      </TabsContent>
    </Tabs>
  );
}
