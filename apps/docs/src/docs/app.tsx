import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Menu,
  PanelLeft,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { Button } from "../../../../src/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "../../../../src/ui/dropdown-menu";
import { Nav, nameOf, categoryFor, readingOrder as pages } from "./navigation";
import {
  themeFamilies,
  defaultFamily,
} from "../../../../src/ui/appearance-themes";
import { applyPalette } from "../../../../src/ui/palette";
import { layoutChange } from "../../../../src/hooks/use-workbench-layout";
import {
  AppearanceMenu,
  useAppearanceMode,
} from "../../../../src/ui/appearance";

import { TooltipProvider } from "../../../../src/ui/tooltip";
import { Toaster } from "../../../../src/ui/sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "../../../../src/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerDescription,
} from "../../../../src/ui/drawer";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "../../../../src/ui/command";
import { groups } from "./catalog";
import { Preview, SourceView } from "./parts";
const Guide = lazy(() => import("./guide"));
const readRoute = () => {
  const [id = "introduction", query = ""] = location.hash
    .replace(/^#\/?/, "")
    .split("?");
  return {
    id: id || "introduction",
    section: new URLSearchParams(query).get("section"),
  };
};
const demoThemes = themeFamilies.filter(
  (family) => family.light && family.dark,
);
export function DemoPalette({ standalone = false }: { standalone?: boolean }) {
  const [family, setFamily] = useState(
    () =>
      demoThemes.find(
        (item) => item.id === sessionStorage.getItem("docs-family"),
      )?.id ?? defaultFamily.id,
  );
  const selected =
    demoThemes.find((item) => item.id === family) ?? defaultFamily;
  const mode = useAppearanceMode();
  useLayoutEffect(() => {
    const theme = selected;
    applyPalette(
      document.documentElement,
      theme,
      mode === "dark" ? "dark" : "light",
    );
    window.dispatchEvent(new Event(layoutChange));
  }, [selected, mode]);
  useEffect(() => {
    if (!standalone) return;
    const sync = (e: StorageEvent) => {
      if (e.key === "docs-family" && e.newValue) setFamily(e.newValue);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [standalone]);
  if (standalone) return null;
  const sample = (item: typeof selected) => {
    const colors = mode === "dark" ? item.dark! : item.light!;
    const glass = item.glass?.[mode === "dark" ? "dark" : "light"];
    return (
      <span
        className="docs-sample"
        style={{
          background: glass
            ? "linear-gradient(135deg," +
              glass.start +
              " 12%," +
              glass.end +
              " 58%," +
              glass.glow +
              ")"
            : "linear-gradient(135deg," +
              colors.accent +
              " 50%," +
              colors.canvas +
              " 50%)",
        }}
      />
    );
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="docs-palette"
          aria-label={"预览主题，" + selected.name}
        >
          {sample(selected)}
          <span>{selected.name}</span>
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="min-w-44"
        aria-label="预览主题"
      >
        <DropdownMenuRadioGroup
          value={family}
          onValueChange={(v) => {
            setFamily(v);
            sessionStorage.setItem("docs-family", v);
          }}
        >
          {demoThemes.map((item) => (
            <DropdownMenuRadioItem key={item.id} value={item.id}>
              {sample(item)}
              {item.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
export default function DocsApp() {
  const [route, setRoute] = useState(readRoute);
  const [search, setSearch] = useState(false);
  const [mobile, setMobile] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const previous = useRef(route.id);
  useEffect(() => {
    const listener = () => setRoute(readRoute());
    window.addEventListener("hashchange", listener);
    return () => window.removeEventListener("hashchange", listener);
  }, []);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (
        !e.isComposing &&
        !e.repeat &&
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "k"
      ) {
        e.preventDefault();
        setSearch((v) => !v);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);
  const page = pages.find((p) => p.id === route.id);
  const index = pages.findIndex((p) => p.id === route.id);
  useEffect(() => {
    document.title = `${page ? nameOf(page) : "页面不存在"} · Hutian Design`;
    if (previous.current !== route.id) {
      document.getElementById("main-content")?.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
      previous.current = route.id;
    }
    if (
      route.section &&
      page?.group !== "基础组件" &&
      page?.group !== "Chat UI"
    ) {
      requestAnimationFrame(() =>
        document
          .getElementById(route.section!)
          ?.scrollIntoView({ behavior: "auto", block: "start" }),
      );
    }
  }, [route.id, route.section, page?.title]);
  const example =
    page && (page.group === "基础组件" || page.group === "Chat UI");
  const intro = page?.id === "introduction";
  const navigate = (id: string) => {
    location.hash = `/${id}`;
    setSearch(false);
    setMobile(false);
  };
  return (
    <TooltipProvider delayDuration={350}>
      <a
        href="#main-content"
        className="docs-skip"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main-content")?.focus();
        }}
      >
        跳转到文档正文
      </a>
      <div className="docs-layout" data-collapsed={collapsed}>
        <aside className="docs-sidebar" aria-label="设计系统">
          <a className="docs-brand" href="#/introduction">
            <img
              src={import.meta.env.BASE_URL + "brand/hutian-mark.png"}
              width="26"
              height="26"
              alt=""
            />
            <span>
              hutian<span> Design</span>
            </span>
          </a>
          <Button
            variant="ghost"
            size="sm"
            className="docs-search-trigger"
            onClick={() => setSearch(true)}
          >
            <Search />
            <span>搜索组件与文档</span>
            <kbd>⌘ K</kbd>
          </Button>
          <Nav id={route.id} />
        </aside>
        <main id="main-content" tabIndex={-1} className="docs-main">
          <header className="docs-header">
            <Button
              variant="ghost"
              size="icon-sm"
              className="docs-mobile-button"
              aria-label="打开文档目录"
              onClick={() => setMobile(true)}
            >
              <Menu />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              className="docs-collapse-button"
              aria-label={collapsed ? "展开目录" : "收起目录"}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((v) => !v)}
            >
              <PanelLeft />
            </Button>
            <nav className="docs-path" aria-label="当前位置">
              <a href="#/introduction">Hutian Design</a>
              {page && !intro && (
                <>
                  <ChevronRight />
                  <span>
                    {page.id === "scenes/workspace"
                      ? "协作动效"
                      : categoryFor(page)}
                  </span>
                </>
              )}
            </nav>
            <div className="docs-tools">
              <Button
                variant="ghost"
                size="icon-sm"
                className="docs-tool-search"
                onClick={() => setSearch(true)}
                aria-label="搜索文档"
              >
                <Search />
              </Button>
              <DemoPalette />
              <AppearanceMenu />
            </div>
          </header>
          <div className="docs-main-inner">
            {!page ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  没有找到这个文档
                </h1>
                <p>可以从目录选择组件，或搜索现有文档。</p>
                <Button onClick={() => setSearch(true)}>搜索文档</Button>
              </>
            ) : (
              <>
                <div
                  className={intro ? "sr-only" : "docs-page-header"}
                  id={example ? "overview" : undefined}
                >
                  <h1 ref={heading} tabIndex={-1}>
                    {nameOf(page)}
                    {example && (
                      <span>
                        {page.title.slice(0, -nameOf(page).length).trim()}
                      </span>
                    )}
                  </h1>
                  {!intro && (
                    <p className="docs-page-description">{page.description}</p>
                  )}
                </div>
                <article className="docs-article" key={page.id}>
                  {example ? (
                    <Preview page={page} section={route.section} />
                  ) : (
                    <Suspense fallback={<p>正在读取文档…</p>}>
                      <Guide page={page} section={route.section} />
                      {page.source && (
                        <section id="source">
                          <h2>组件源码</h2>
                          <SourceView path={page.source} />
                        </section>
                      )}
                    </Suspense>
                  )}
                </article>
                <footer className="docs-page-footer">
                  {!intro && (
                    <div className="docs-pagination">
                      {index > 0 ? (
                        <a href={`#/${pages[index - 1].id}`}>
                          <span>
                            <ArrowLeft className="size-3" />
                            上一篇
                          </span>
                          <strong>{pages[index - 1].title}</strong>
                        </a>
                      ) : (
                        <span />
                      )}
                      {index < pages.length - 1 && (
                        <a
                          href={`#/${pages[index + 1].id}`}
                          className="text-right"
                        >
                          <span className="justify-end">
                            下一篇
                            <ArrowRight className="size-3" />
                          </span>
                          <strong>{pages[index + 1].title}</strong>
                        </a>
                      )}
                    </div>
                  )}
                  <div className="docs-footer-note">
                    <span>Hutian Design · 本地交互示例</span>
                    <span>MIT · 开源项目</span>
                  </div>
                </footer>
              </>
            )}
          </div>
        </main>
      </div>
      <Dialog open={search} onOpenChange={setSearch}>
        <DialogContent
          className="docs-search-dialog p-0"
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">搜索设计系统文档</DialogTitle>
          <DialogDescription className="sr-only">
            按组件名称、中文用途搜索，使用方向键选择，Enter 打开。
          </DialogDescription>
          <Command loop>
            <CommandInput
              placeholder="搜索组件、规范或 Chat UI…"
              aria-label="搜索文档"
            />
            <CommandList className="max-h-[60dvh]">
              <CommandEmpty>
                没有匹配的文档。试试“按钮”“工具”或“颜色”。
              </CommandEmpty>
              {groups.map((group) => (
                <CommandGroup key={group} heading={group}>
                  {pages
                    .filter((p) => p.group === group)
                    .map((p) => (
                      <CommandItem
                        key={p.id}
                        value={`${nameOf(p)} ${p.title} ${p.subtitle} ${p.description}`}
                        onSelect={() => navigate(p.id)}
                      >
                        <span className="flex-1">{nameOf(p)}</span>
                        <span className="text-xs text-muted-foreground">
                          {p.subtitle}
                        </span>
                        <ChevronRight className="size-3 text-faint" />
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
            </CommandList>
            <div className="docs-search-footer">
              <span>↑ ↓ 选择</span>
              <span>↵ 打开</span>
              <span>Esc 关闭</span>
            </div>
          </Command>
        </DialogContent>
      </Dialog>
      <Drawer open={mobile} onOpenChange={setMobile} direction="left">
        <DrawerContent className="h-full w-[min(320px,88vw)] rounded-none">
          <DrawerTitle className="px-5 pt-5 text-base font-semibold">
            文档目录
          </DrawerTitle>
          <DrawerDescription className="px-5 pb-3 text-xs">
            Hutian Design
          </DrawerDescription>
          <div className="overflow-y-auto px-4 pb-8">
            <Nav id={route.id} onNavigate={() => setMobile(false)} />
          </div>
        </DrawerContent>
      </Drawer>
      <Toaster />
    </TooltipProvider>
  );
}
