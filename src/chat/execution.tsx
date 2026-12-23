"use client";
import { useEffect, useId, useRef, useState } from "react";
import {
  supportsOutputPreview,
  useOutputWorkspace,
} from "./output-workspace.js";
import type { ExecutionOutput } from "./types.js";
import { useScrollLock } from "@assistant-ui/react";
import type { ExecutionView, ChatExecutionProps } from "./types.js";
import {
  CornerDownRight,
  Plus,
  Brain,
  ChevronDown,
  Download,
  ShieldAlert,
  FileText,
  Square,
  FileArchive,
} from "lucide-react";
import { Button } from "../ui/button.js";
import { Spinner } from "../ui/spinner.js";
import { Input } from "../ui/input.js";
import { Label } from "../ui/label.js";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../ui/select.js";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog.js";
import { Alert, AlertDescription } from "../ui/alert.js";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible.js";
import ToolChips, { type ToolStep } from "../beautiful-ui/tool-chips.js";
import ThinkingState from "../beautiful-ui/thinking-state.js";
import { ActivityMarkdown } from "../assistant-ui/markdown-text.js";
import { ExecutionStatus, WaitRunDetails } from "./execution-status.js";
import { Textarea } from "../ui/textarea.js";
import type { ExecutionInteraction } from "./types.js";
import { PendingQuestion } from "./question-dock.js";
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};
function commandText(value: unknown): string {
  const text = String(value ?? "");
  try {
    const parsed = JSON.parse(text);
    return typeof parsed === "string" ? parsed : text;
  } catch {
    return text;
  }
}
function OutputPreview(file: ExecutionOutput) {
  const { name, href, loadPreview } = file;
  const workspace = useOutputWorkspace();
  const [content, setContent] = useState<string | null>(null);
  const [error, setError] = useState("");
  const supported = supportsOutputPreview(file);
  const trigger = (
    <Button
      variant="ghost"
      size="sm"
      className="h-auto max-w-full justify-start px-0 text-sm has-[>svg]:px-0"
      onClick={
        workspace
          ? (event) => workspace.show(file, event.currentTarget)
          : undefined
      }
    >
      <FileText className="size-4" />
      <span className="truncate">{name}</span>
    </Button>
  );
  if (workspace) return trigger;
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open && supported && loadPreview && content === null)
          void loadPreview()
            .then((text) => setContent(text.slice(0, 150000)))
            .catch(() => setError("成果暂不可读取，请核对原交付。"));
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription className="sr-only">
            已收回成果的文本预览，可下载原件。
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[65dvh] overflow-auto">
          {error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : supported ? (
            content === null ? (
              <p className="text-sm text-muted-foreground">正在读取原成果…</p>
            ) : (
              <pre className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                {content}
              </pre>
            )
          ) : (
            <p className="text-sm text-muted-foreground">
              这种文件可下载后使用对应应用查看。
            </p>
          )}
        </div>
        <Button asChild variant="outline">
          <a href={href}>下载原件</a>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
// Keep inline identifiers readable without turning form text into links or images.
function QuestionText({ text }: { text: string }) {
  return text.split(/(`[^`\n]+`)/g).map((part, index) =>
    index % 2 ? (
      <code
        key={index}
        className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] font-normal"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

function QuestionReceipt({ request }: { request: ExecutionInteraction }) {
  const { form, receiptLabel, selectedOptionIndex, summaryOptions } = request;
  const answer =
    selectedOptionIndex === undefined
      ? undefined
      : summaryOptions?.[selectedOptionIndex];
  const items = request.questionItems ?? [
    { title: form?.message.trim() || request.title, answer },
  ];
  const ref = useRef<HTMLDivElement>(null);
  const lockScroll = useScrollLock(ref, 200);
  const [open, setOpen] = useState(false);
  const hasAnswer = items.some((item) => item.answer);
  const multiple = items.length > 1;
  return (
    <Collapsible
      ref={ref}
      open={open}
      onOpenChange={(next) => {
        lockScroll();
        setOpen(next);
      }}
      data-slot="question-receipt"
      className={`relative w-fit min-w-0 max-w-full rounded-r-lg bg-card [overflow-wrap:anywhere] before:pointer-events-none before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:rounded-full data-[state=open]:max-w-[min(100%,42rem)] ${hasAnswer ? "before:bg-primary/75" : "before:bg-muted-foreground/50"}`}
    >
      <CollapsibleTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          title={open ? "收起原题" : "查看原题"}
          className="h-auto min-h-9 w-full min-w-0 items-start justify-start gap-2.5 rounded-l-none rounded-r-lg px-3 py-2 text-left text-[13px] leading-5 font-normal whitespace-normal text-muted-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/70 has-[>svg]:px-3"
        >
          <span className="shrink-0">
            {hasAnswer ? "你的回答" : receiptLabel}
          </span>
          {!open && hasAnswer ? (
            <span className="min-w-0 space-y-1 text-sm font-medium text-foreground">
              {items.map((item, index) =>
                item.answer ? (
                  <span className="line-clamp-2" key={index}>
                    {multiple && (
                      <span className="mr-1.5 font-normal text-muted-foreground">
                        {index + 1}.
                      </span>
                    )}
                    <QuestionText text={item.answer} />
                  </span>
                ) : null,
              )}
            </span>
          ) : multiple ? (
            <span>{items.length} 个问题</span>
          ) : null}
          <ChevronDown
            aria-hidden
            className={`ml-auto size-3.5 self-center transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
          <span className="sr-only">{open ? "收起原题" : "查看原题"}</span>
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div
          data-conversation-selectable=""
          className="mx-3 divide-y text-sm leading-relaxed whitespace-pre-wrap"
        >
          {items.map((item, index) => (
            <div key={index} className="space-y-1.5 py-2.5 first:pt-1">
              <p className="text-muted-foreground">
                {multiple && `${index + 1}. `}
                <QuestionText text={item.title} />
              </p>
              {item.answer && (
                <p className="flex items-start gap-2 text-[15px] leading-6 font-medium text-foreground">
                  <CornerDownRight
                    aria-hidden
                    className="mt-1 size-4 shrink-0 text-primary"
                  />
                  <span className="min-w-0">
                    <QuestionText text={item.answer} />
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function NativeQuestion({
  continuation,
  decline,
  heading,
  message,
  schema,
  disabled,
  submit,
}: {
  continuation: boolean;
  decline(): void;
  heading: string;
  message: string;
  schema: Record<string, unknown>;
  disabled: boolean;
  submit(value: Record<string, unknown>): void;
}) {
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({});
  const prefix = useId();
  const properties = Object.entries(record(schema.properties));
  // A note is part of its owning question. Leave ordinary MCP forms intact.
  const pages = properties.filter(([, raw]) => !record(raw).noteFor);
  const paged =
    (continuation || schema.requireAnswers === true) && pages.length > 1;
  const [page, setPage] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!paged) return;
    const panel = formRef.current?.closest("[data-question-body]");
    if (panel) panel.scrollTop = 0;
  }, [page, paged]);
  const current = Math.min(page, pages.length - 1);
  const pageKey = pages[current]?.[0];
  const last = !paged || current === pages.length - 1;
  const visible = paged
    ? properties.filter(
        ([key, raw]) => key === pageKey || record(raw).noteFor === pageKey,
      )
    : properties;
  const required = Array.isArray(schema.required) ? schema.required : [];
  const supported = properties.every(([, raw]) => {
    const field = record(raw);
    if (field.oneOf !== undefined)
      return (
        field.type === "string" &&
        Array.isArray(field.oneOf) &&
        field.oneOf.length > 0 &&
        field.oneOf.every(
          (item: unknown) => typeof record(item).const === "string",
        )
      );
    return ["string", "integer", "number", "boolean"].includes(
      String(field.type),
    );
  });
  function incomplete(fields: typeof properties) {
    return fields.some(([key, raw]) => {
      const field = record(raw);
      const value = String(values[key] ?? "").trim();
      if (required.includes(key) && !value) return true;
      if (field.noteFor || (!continuation && schema.requireAnswers !== true))
        return false;
      if (value && value !== field.customValue) return false;
      return !fields.some(
        ([name, item]) =>
          record(item).noteFor === key && String(values[name] ?? "").trim(),
      );
    });
  }
  const blocked = disabled || incomplete(last ? properties : visible);
  const declineButton = (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={disabled}
      onClick={decline}
    >
      {paged
        ? "拒绝整组"
        : continuation || schema.requireAnswers === true
          ? "拒绝回答"
          : "拒绝"}
    </Button>
  );
  if (!supported)
    return (
      <>
        <p className="text-sm text-muted-foreground">
          这份原生表单暂不支持在当前页面回答，请在执行端处理。
        </p>
        {declineButton}
      </>
    );
  return (
    <form
      ref={formRef}
      className="w-full min-w-0 space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (blocked) return;
        if (!last) setPage(current + 1);
        else submit(values);
      }}
    >
      {visible.map(([key, raw]) => {
        const field = record(raw);
        const choices = Array.isArray(field.enum) ? field.enum : undefined;
        const numeric = field.type === "integer" || field.type === "number";
        const id = `${prefix}-${key}`;
        const title = String(field.title ?? key).trim();
        const repeated = !paged && (title === heading || title === message);
        if (typeof field.noteFor === "string" && field.type === "string") {
          const question = record(record(schema.properties)[field.noteFor]);
          const choice = values[field.noteFor];
          const custom =
            typeof question.customValue === "string" &&
            choice === question.customValue;
          const mustFill = custom || required.includes(key);
          if (
            Array.isArray(question.oneOf) &&
            !mustFill &&
            !openNotes[key] &&
            !values[key]
          ) {
            if (choice === undefined) return null;
            return (
              <Button
                key={key}
                type="button"
                variant="ghost"
                size="xs"
                disabled={disabled}
                className="text-muted-foreground"
                onClick={() =>
                  setOpenNotes((prev) => ({ ...prev, [key]: true }))
                }
              >
                <Plus aria-hidden className="size-3.5" />
                补充说明
              </Button>
            );
          }
          return (
            <div key={key} className="space-y-1.5">
              <Label
                htmlFor={id}
                className="text-xs leading-5 text-muted-foreground"
              >
                {custom ? "其他回答" : "补充说明"}
                {mustFill ? "（必填）" : "（选填）"}
              </Label>
              <Textarea
                id={id}
                disabled={disabled}
                required={mustFill}
                minLength={
                  typeof field.minLength === "number"
                    ? field.minLength
                    : undefined
                }
                maxLength={
                  typeof field.maxLength === "number"
                    ? field.maxLength
                    : undefined
                }
                value={String(values[key] ?? "")}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [key]: event.target.value }))
                }
              />
            </div>
          );
        }
        if (Array.isArray(field.oneOf))
          return (
            <fieldset
              key={key}
              disabled={disabled}
              className="min-w-0 space-y-1"
            >
              <legend
                className={repeated ? "sr-only" : "mb-1 text-sm font-medium"}
              >
                <QuestionText text={title} />
                {required.includes(key) ? " *" : ""}
              </legend>
              {typeof field.description === "string" && (
                <p className="text-xs text-muted-foreground">
                  {field.description}
                </p>
              )}
              {field.oneOf.map((rawChoice: unknown) => {
                const choice = record(rawChoice);
                const value = String(choice.const);
                return (
                  <label
                    key={value}
                    className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-sm leading-5 hover:bg-accent has-checked:bg-accent"
                  >
                    <input
                      type="radio"
                      name={id}
                      value={value}
                      required={required.includes(key)}
                      className="mt-1 shrink-0 accent-primary"
                      checked={values[key] === value}
                      onChange={() =>
                        setValues((prev) => ({ ...prev, [key]: value }))
                      }
                    />
                    <span className="min-w-0">
                      <QuestionText text={String(choice.title ?? value)} />
                      {typeof choice.description === "string" && (
                        <span className="block text-xs text-muted-foreground">
                          {choice.description}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </fieldset>
          );
        return (
          <div key={key} className="space-y-1">
            <Label htmlFor={id} className={repeated ? "sr-only" : undefined}>
              {title}
              {required.includes(key) ? " *" : ""}
            </Label>
            {Boolean(field.description) && (
              <p className="text-xs text-muted-foreground">
                {String(field.description)}
              </p>
            )}
            {choices ? (
              <Select
                value={String(values[key] ?? "")}
                onValueChange={(v) =>
                  setValues((p) => ({
                    ...p,
                    [key]: choices.find(
                      (entry: unknown) => String(entry) === v,
                    ),
                  }))
                }
                disabled={disabled}
              >
                <SelectTrigger id={id}>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  {choices.map((v: unknown) => (
                    <SelectItem key={String(v)} value={String(v)}>
                      {String(v)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : field.type === "boolean" ? (
              <Select
                value={values[key] === undefined ? "" : String(values[key])}
                onValueChange={(v) =>
                  setValues((p) => ({ ...p, [key]: v === "true" }))
                }
                disabled={disabled}
              >
                <SelectTrigger id={id}>
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">是</SelectItem>
                  <SelectItem value="false">否</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Input
                id={id}
                required={required.includes(key)}
                disabled={disabled}
                type={numeric ? "number" : "text"}
                min={
                  typeof field.minimum === "number" ? field.minimum : undefined
                }
                max={
                  typeof field.maximum === "number" ? field.maximum : undefined
                }
                minLength={
                  typeof field.minLength === "number"
                    ? field.minLength
                    : undefined
                }
                maxLength={
                  typeof field.maxLength === "number"
                    ? field.maxLength
                    : undefined
                }
                value={String(values[key] ?? "")}
                onChange={(e) =>
                  setValues((p) => ({
                    ...p,
                    [key]: numeric ? Number(e.target.value) : e.target.value,
                  }))
                }
              />
            )}
          </div>
        );
      })}
      {continuation && last && (
        <p className="text-xs leading-5 text-muted-foreground">
          回答将发到当前会话，原成员会继续处理。请勿填写密码或令牌。
        </p>
      )}
      <div
        data-slot="question-actions"
        className="flex flex-wrap items-center justify-end gap-2"
      >
        {paged && (
          <span
            aria-live="polite"
            className="mr-auto text-xs text-muted-foreground"
          >
            第 {current + 1} / {pages.length} 题
          </span>
        )}
        {declineButton}
        {paged && current > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() => setPage(current - 1)}
          >
            上一题
          </Button>
        )}
        <Button size="sm" disabled={blocked} type="submit">
          {!last ? "下一题" : continuation ? "回答并继续" : "提交回答"}
        </Button>
      </div>
    </form>
  );
}
function duration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const parts = [];
  if (hours) parts.push(`${hours} 小时`);
  if (minutes) parts.push(`${minutes} 分`);
  if (seconds % 60 || !seconds) parts.push(`${seconds % 60} 秒`);
  return parts.join(" ");
}

function ThinkingStatus({
  thinking,
  activity,
}: {
  thinking: { startedAt?: string; completedAt?: string; summary?: string };
  activity: ExecutionView;
}) {
  // An empty timestamp means a recorded completion with no clock data.
  const completed = thinking.completedAt !== undefined;
  const interrupted =
    ["cancelled", "failed"].includes(activity.state) && !completed;
  const active =
    !completed &&
    !["completed", "cancelled", "failed", "unknown"].includes(activity.state);
  const elapsed =
    thinking.startedAt && thinking.completedAt
      ? Date.parse(thinking.completedAt) - Date.parse(thinking.startedAt)
      : undefined;
  // This is the observed lifecycle interval, not the model's internal compute time.
  const seconds =
    elapsed !== undefined && Number.isFinite(elapsed) && elapsed >= 0
      ? Math.max(1, Math.ceil(elapsed / 1000))
      : undefined;
  const label = active
    ? "思考中"
    : interrupted
      ? "思考已中断"
      : !completed
        ? "思考状态待核对"
        : seconds === undefined
          ? "思考已结束"
          : `思考 · 持续了 ${seconds} 秒`;
  const status = active
    ? "running"
    : interrupted
      ? "interrupted"
      : completed
        ? "completed"
        : "unknown";
  if (active && !thinking.summary?.trim()) return null;
  if (thinking.summary?.trim())
    return (
      <div data-slot="thinking-status" data-status={status}>
        <ThinkingState
          label={label}
          active={active}
          summary={thinking.summary}
        />
      </div>
    );
  return (
    <div
      data-slot="thinking-status"
      data-status={status}
      className="flex min-h-6 items-center gap-2 text-sm font-medium leading-5 text-muted-foreground"
      role={active ? "status" : undefined}
      title={active ? undefined : "执行端未提供可展示的思考摘要"}
    >
      <Brain aria-hidden="true" className="size-4 shrink-0" />
      <span>{label}</span>
    </div>
  );
}

function SteerAction({
  onSteer,
  member,
}: {
  onSteer: NonNullable<ChatExecutionProps["onSteer"]>;
  member?: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const retry = useRef<{ text: string; id: string } | null>(null);
  async function send() {
    const value = text.trim();
    if (!value || saving) return;
    if (retry.current?.text !== value)
      retry.current = { text: value, id: crypto.randomUUID() };
    setSaving(true);
    setError("");
    try {
      const result = await onSteer(value, retry.current.id);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      retry.current = null;
      setText("");
      setOpen(false);
    } catch {
      setError("补充结果未确认，请重试核对。");
    } finally {
      setSaving(false);
    }
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!saving) setOpen(v);
      }}
    >
      <DialogTrigger asChild>
        <Button
          data-action="steer"
          variant="secondary"
          size="sm"
          className="ml-auto"
        >
          补充指令
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>补充当前工作</DialogTitle>
          <DialogDescription>
            仅发给{member || "这位成员"}，其他成员的工作不变。
          </DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
        >
          <Input
            autoFocus
            value={text}
            disabled={saving}
            onChange={(e) => setText(e.target.value)}
            aria-label="补充指令"
            placeholder="补充当前工作要求"
          />
          {error && (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" disabled={!text.trim() || saving}>
            {saving ? "发送中…" : "发送补充"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ChatExecution({
  activity,
  projection,
  failure,
  runId,
  stopReceipt,
  onControl,
  onRetrieveOutputs,
  onProcessVisibilityChange,
  showStop = true,
  onSteer,
  children,
  hasAnswer = false,
  waitingFor,
  renderBody = (content) => content,
}: ChatExecutionProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lockScroll = useScrollLock(rootRef, 250);
  const terminal = ["completed", "failed", "cancelled"].includes(
    activity.state,
  );
  const stoppedWait =
    activity.state === "cancelled" ? projection.wait : undefined;
  const waitLabel = stopReceipt?.detail
    ? `已停止等待 · ${stopReceipt.detail}`
    : "已停止等待";
  const waitDetails =
    stoppedWait && !stopReceipt?.renderDownloadCard && stopReceipt?.runDetails;
  const [manual, setManual] = useState<boolean | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [errorRequest, setErrorRequest] = useState<string>();
  const [pending, setPending] = useState<Record<string, string>>({});
  const operationIds = useRef<Record<string, string>>({});
  useEffect(() => {
    try {
      const value = localStorage.getItem(`hutian:run-open:${runId}`);
      setManual(value === null ? null : value === "true");
    } catch {
      // Storage can be disabled. Keep the default expansion state.
    }
  }, [runId]);
  const [clock, setClock] = useState(Date.now());
  useEffect(() => {
    if (terminal) return;
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [terminal]);
  const interactions = activity.interactions.filter(
    (r) =>
      r.receiptLabel ||
      !["expired", "delivered", "resolved"].includes(r.status),
  );
  const hasActiveInteraction = interactions.some((r) => !r.receiptLabel);
  const failedQuestion =
    error &&
    interactions.find(
      (r) =>
        r.id === errorRequest &&
        r.status === "pending" &&
        r.form?.mode === "form",
    );
  const hasHistory =
    activity.historyTruncated ||
    activity.historyPending ||
    Boolean(activity.historyError);
  const hasContent =
    terminal ||
    hasAnswer ||
    projection.blocks.length > 0 ||
    interactions.length > 0 ||
    hasHistory ||
    activity.outputs.length > 0 ||
    activity.state === "unknown" ||
    Boolean(error) ||
    activity.commands.some((command) => command.kind === "steer");
  const groups: Array<
    { id: string; steps: ToolStep[] } | (typeof projection.blocks)[number]
  > = [];
  for (const block of projection.blocks) {
    const previous = groups.at(-1);
    if (block.tool) {
      if (previous && "steps" in previous) previous.steps.push(block.tool);
      else groups.push({ id: block.id, steps: [block.tool] });
    } else groups.push(block);
  }
  async function act(
    kind: "stop" | "respond",
    requestId?: string,
    response?: unknown,
  ) {
    const key = requestId ?? kind;
    const id = (operationIds.current[
      JSON.stringify([kind, requestId, response])
    ] ??= crypto.randomUUID());
    setPending((p) => ({ ...p, [key]: id }));
    setBusy(key);
    setErrorRequest(requestId);
    setError("");
    try {
      const result = await onControl({
        operationId: id,
        kind,
        ...(requestId ? { requestId, response } : {}),
      });
      if (!result.ok) {
        setError(result.error);
        setPending((previous) => {
          const next = { ...previous };
          delete next[key];
          return next;
        });
      }
    } catch {
      setError("操作结果未确认，再次提交会核对原操作。");
      setPending((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
    } finally {
      setBusy("");
    }
  }
  // The render clock can measure live work only. A recovered terminal
  // snapshot need not contain a trustworthy end timestamp.
  const end = activity.finishedAt
    ? Date.parse(activity.finishedAt)
    : terminal
      ? undefined
      : clock;
  const elapsed =
    end === undefined ? undefined : end - Date.parse(activity.startedAt);
  const seconds =
    elapsed !== undefined && Number.isFinite(elapsed) && elapsed >= 0
      ? Math.round(elapsed / 1000)
      : undefined;
  const quietMinutes = activity.lastEventAt
    ? Math.floor((clock - Date.parse(activity.lastEventAt)) / 60_000)
    : 0;
  // A completed reply may have only a pair of timing events, with no public
  // steps to inspect. Keep all evidence for interrupted or empty turns.
  const answered = activity.state === "completed" && hasAnswer;
  const hasSteps =
    hasHistory ||
    projection.blocks.some(
      (block) => !block.thinking || Boolean(block.thinking.summary?.trim()),
    );
  const showProcess = !answered || hasSteps;
  const open = !terminal || (showProcess && (manual ?? !answered));
  useEffect(() => {
    onProcessVisibilityChange?.(open);
  }, [onProcessVisibilityChange, open, runId]);
  const label =
    activity.state === "completed"
      ? seconds === undefined
        ? "已完成"
        : `已工作 ${seconds} 秒`
      : activity.state === "cancelled"
        ? stoppedWait
          ? "执行过程"
          : "已停止"
        : failure?.runtimeLabel
          ? `未完成 · ${failure.runtimeLabel}`
          : "未完成";
  return (
    <div
      ref={rootRef}
      data-slot="chat-execution"
      data-run={runId}
      data-state={activity.state}
    >
      <Collapsible
        open={open}
        onOpenChange={(value) => {
          lockScroll();
          setManual(value);
          try {
            localStorage.setItem(`hutian:run-open:${runId}`, String(value));
          } catch {
            // The in-memory selection still applies to this view.
          }
        }}
      >
        {hasContent &&
          renderBody(
            <div data-slot="turn-execution-body" className="space-y-2">
              {terminal &&
                showProcess &&
                (projection.blocks.length > 0 || hasHistory ? (
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      data-slot="turn-work-header"
                      className="h-auto min-h-6 max-w-full gap-1 px-0 text-left text-xs font-normal whitespace-normal text-muted-foreground [overflow-wrap:anywhere] has-[>svg]:px-0 hover:bg-transparent hover:text-foreground dark:hover:bg-transparent"
                    >
                      {label}
                      <ChevronDown
                        className={`size-4 transition-transform ${open ? "" : "-rotate-90"}`}
                      />
                    </Button>
                  </CollapsibleTrigger>
                ) : stoppedWait ? null : (
                  <p
                    data-slot="turn-work-header"
                    className="text-xs text-muted-foreground [overflow-wrap:anywhere]"
                  >
                    {label}
                  </p>
                ))}
              {showProcess && (
                <CollapsibleContent
                  forceMount
                  hidden={
                    !open || (projection.blocks.length === 0 && !hasHistory)
                  }
                  className="space-y-5"
                >
                  {groups.map((block) =>
                    "steps" in block ? (
                      <ToolChips
                        key={block.id}
                        steps={block.steps}
                        inProgress={!terminal && groups.at(-1) === block}
                      />
                    ) : block.thinking ? (
                      <ThinkingStatus
                        key={block.id}
                        thinking={block.thinking}
                        activity={activity}
                      />
                    ) : block.diagnostic ? (
                      <details
                        key={block.id}
                        className="text-xs text-muted-foreground"
                      >
                        <summary className="cursor-pointer">
                          {block.diagnostic.kind === "compaction" && (
                            <FileArchive
                              aria-hidden="true"
                              className="mr-2 inline-block size-4 align-middle"
                            />
                          )}
                          {block.diagnostic.label}
                        </summary>
                        <pre className="mt-2 whitespace-pre-wrap break-all">
                          {block.diagnostic.detail}
                        </pre>
                      </details>
                    ) : block.diff ? (
                      <details key={block.id}>
                        <summary className="cursor-pointer text-xs text-muted-foreground">
                          查看本轮代码差异
                        </summary>
                        <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-all font-mono text-xs">
                          {block.diff}
                        </pre>
                      </details>
                    ) : (
                      <ActivityMarkdown
                        key={block.id}
                        text={block.text ?? ""}
                      />
                    ),
                  )}
                  {(activity.historyTruncated || activity.historyError) && (
                    <p className="text-xs text-muted-foreground">
                      {activity.historyError ||
                        "较早过程已超出保留范围，正式回复仍保留。"}
                    </p>
                  )}
                </CollapsibleContent>
              )}
              {interactions.map((request) => {
                if (request.form?.mode === "form" && request.receiptLabel)
                  return <QuestionReceipt key={request.id} request={request} />;
                const details = record(request.details);
                const input = record(details.rawInput);
                const nativeTool = record(details.nativeMcpToolCall);
                const toolName =
                  [nativeTool.server, nativeTool.tool]
                    .filter(Boolean)
                    .join(".") ||
                  (typeof input.serverName === "string"
                    ? input.serverName
                    : "");
                const question = request.form?.mode === "form";
                const submitting = Boolean(pending[request.id]);
                const readOnly =
                  request.status !== "pending" || (!question && submitting);
                const grouped = request.questionItems && !readOnly;
                const message = grouped ? "" : request.form?.message.trim();
                const heading =
                  toolName || (grouped ? "" : request.title.trim());
                const summaryOptions = readOnly
                  ? request.summaryOptions
                  : undefined;
                const preview =
                  typeof input.command === "string"
                    ? commandText(input.command)
                    : Array.isArray(details.content)
                      ? details.content
                          .map((part: unknown) => record(record(part).content))
                          .filter(
                            (part: Record<string, unknown>) =>
                              part.type === "text" &&
                              typeof part.text === "string",
                          )
                          .map((part: Record<string, unknown>) => part.text)
                          .join("\n\n")
                      : "";
                const content = (
                  <>
                    {heading && (
                      <p className="text-sm font-medium leading-relaxed text-foreground">
                        {!request.form && (
                          <ShieldAlert aria-hidden className="hidden" />
                        )}
                        {request.form?.mode === "form" ? (
                          <QuestionText text={heading} />
                        ) : (
                          heading
                        )}
                      </p>
                    )}
                    {preview && (
                      <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words text-xs">
                        {preview}
                      </pre>
                    )}
                    {typeof input.cwd === "string" && (
                      <p className="break-words text-xs text-muted-foreground">
                        {input.cwd}
                      </p>
                    )}
                    {typeof input.description === "string" &&
                      input.description !== preview && (
                        <p className="text-sm">{input.description}</p>
                      )}
                    {message && message !== heading && (
                      <p className="text-sm leading-relaxed">
                        <QuestionText text={message} />
                      </p>
                    )}
                    {summaryOptions?.length ? (
                      <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed marker:text-muted-foreground">
                        {summaryOptions.map((option, index) => (
                          <li key={index}>
                            <QuestionText text={option} />
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    {readOnly ? (
                      <p className="text-xs text-muted-foreground">
                        {request.continuation === "closed"
                          ? "原提问已结束，未提交回答"
                          : request.continuation === "answered"
                            ? "已回答"
                            : request.continuation === "waiting"
                              ? "正在发送回答…"
                              : request.status === "unknown"
                                ? request.form?.mode === "form"
                                  ? terminal
                                    ? "本轮已结束，无法确认回答是否送达"
                                    : "无法确认回答是否送达"
                                  : "决定送达结果待核对"
                                : "已提交，等待执行端确认"}
                      </p>
                    ) : (
                      <div
                        data-slot="request-actions"
                        className="flex flex-wrap gap-2"
                      >
                        {request.form?.mode === "form" ? (
                          <NativeQuestion
                            continuation={request.continuation === "waiting"}
                            heading={heading}
                            message={message ?? ""}
                            schema={request.form.requestedSchema ?? {}}
                            disabled={
                              Boolean(busy) ||
                              submitting ||
                              request.continuation === "syncing"
                            }
                            submit={(content) =>
                              void act("respond", request.id, {
                                action: "accept",
                                content,
                              })
                            }
                            decline={() =>
                              void act("respond", request.id, {
                                action: "decline",
                              })
                            }
                          />
                        ) : request.form?.mode === "url" ? (
                          <>
                            {/^https?:\/\//.test(request.form.url ?? "") && (
                              <a
                                className="text-sm underline"
                                href={request.form.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                打开授权页面
                              </a>
                            )}
                            <Button
                              size="sm"
                              onClick={() =>
                                void act("respond", request.id, {
                                  action: "accept",
                                })
                              }
                            >
                              已完成，继续核对
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                void act("respond", request.id, {
                                  action: "cancel",
                                })
                              }
                            >
                              取消
                            </Button>
                          </>
                        ) : request.options?.length ? (
                          request.options.map((option) => (
                            <Button
                              key={option.optionId}
                              size="sm"
                              variant={
                                option.kind.startsWith("reject")
                                  ? "outline"
                                  : "default"
                              }
                              disabled={Boolean(busy)}
                              title={option.name}
                              onClick={() =>
                                void act("respond", request.id, {
                                  optionId: option.optionId,
                                })
                              }
                            >
                              {option.kind === "allow_once"
                                ? "允许一次"
                                : option.kind === "reject_once"
                                  ? "拒绝"
                                  : option.kind === "allow_always"
                                    ? "始终允许此范围"
                                    : option.kind === "reject_always"
                                      ? "始终拒绝此范围"
                                      : option.name}
                            </Button>
                          ))
                        ) : (
                          <>
                            {request.canAllow && (
                              <Button
                                size="sm"
                                onClick={() =>
                                  void act("respond", request.id, "allow")
                                }
                              >
                                本次允许
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                void act("respond", request.id, "deny")
                              }
                            >
                              拒绝
                            </Button>
                          </>
                        )}
                      </div>
                    )}
                  </>
                );
                if (
                  request.form?.mode === "form" &&
                  request.status === "pending"
                ) {
                  return (
                    <PendingQuestion
                      key={JSON.stringify([runId, request.id])}
                      member={waitingFor}
                      title={
                        request.questionItems
                          ? `共 ${request.questionItems.length} 个问题`
                          : message || heading
                      }
                    >
                      {failedQuestion && failedQuestion.id === request.id && (
                        <Alert variant="destructive">
                          <AlertDescription>{error}</AlertDescription>
                        </Alert>
                      )}
                      {content}
                      {submitting && (
                        <p
                          role="status"
                          className="text-xs text-muted-foreground"
                        >
                          正在确认回答是否送达…
                        </p>
                      )}
                    </PendingQuestion>
                  );
                }
                return (
                  <div
                    key={request.id}
                    data-slot={request.form ? "chat-question" : "chat-approval"}
                    data-conversation-selectable={
                      summaryOptions ? "" : undefined
                    }
                    className="min-w-0 space-y-2 rounded-md border p-3"
                  >
                    {content}
                  </div>
                );
              })}
              {children}
              {!terminal &&
                hasActiveInteraction &&
                showStop &&
                activity.state === "running" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-0 text-xs text-muted-foreground has-[>svg]:px-0"
                    disabled={Boolean(busy) || Boolean(pending.stop)}
                    onClick={() => void act("stop")}
                  >
                    <Square className="size-3" />
                    {pending.stop ? "停止结果待确认" : "停止"}
                  </Button>
                )}
              {error && !failedQuestion && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              {activity.state === "failed" && (
                <p
                  data-slot="turn-failure"
                  className="text-sm text-destructive [overflow-wrap:anywhere]"
                >
                  {failure?.reason?.trim() || "执行端未提供具体失败原因。"}
                </p>
              )}
              {activity.state === "unknown" && (
                <p className="text-xs text-muted-foreground">
                  原运行结果尚未确认，请核对原记录。
                </p>
              )}
              {activity.commands
                .filter((c) => c.kind === "steer")
                .map((c) => (
                  <p key={c.id} className="text-xs text-muted-foreground">
                    {c.result === "accepted"
                      ? "补充要求已接收"
                      : c.result === "rejected"
                        ? "补充未被接收"
                        : "补充结果待确认"}
                  </p>
                ))}
              {activity.outputs.map((file) => (
                <div data-slot="chat-file" key={file.id}>
                  <OutputPreview {...file} />
                  <a
                    className="hidden"
                    href={file.href}
                    download={file.name}
                    aria-label={`下载 ${file.name}`}
                    title="下载原件"
                  >
                    <Download size={17} />
                  </a>
                </div>
              ))}
              {terminal && activity.outputsState === "unconfirmed" && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span>成果文件待核对</span>
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    className="text-foreground"
                    aria-busy={busy === "outputs"}
                    disabled={Boolean(busy)}
                    onClick={async () => {
                      setBusy("outputs");
                      setErrorRequest(undefined);
                      setError("");
                      try {
                        const result = await onRetrieveOutputs();
                        if (!result.ok) setError(result.error);
                      } catch {
                        setError("成果读取结果未确认，请核对原交付后重试。");
                      } finally {
                        setBusy("");
                      }
                    }}
                  >
                    {busy === "outputs" ? (
                      <>
                        <Spinner aria-hidden className="size-3" />
                        取回中
                      </>
                    ) : (
                      <>
                        <Download aria-hidden />
                        补取原成果
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>,
          )}
      </Collapsible>
      {stoppedWait &&
        (stopReceipt?.renderDownloadCard ? (
          <div data-slot="turn-stop-receipt" className="mt-2 min-w-0">
            {stopReceipt.renderDownloadCard(waitLabel)}
          </div>
        ) : (
          <ExecutionStatus stopped afterContent={hasContent} label={waitLabel}>
            {waitDetails && (
              <WaitRunDetails reason={stoppedWait.label}>
                <p>{waitDetails}</p>
              </WaitRunDetails>
            )}
          </ExecutionStatus>
        ))}
      {!terminal && activity.state !== "unknown" && !hasActiveInteraction && (
        <ExecutionStatus
          afterContent={hasContent}
          label={`${!hasContent && waitingFor ? `${waitingFor} · ` : ""}${projection.wait?.label ?? "工作中"}`}
          detail={
            projection.wait?.detail ??
            (quietMinutes >= 1
              ? `已 ${quietMinutes} 分钟未收到新进展`
              : undefined)
          }
          elapsed={
            seconds !== undefined && seconds >= 1
              ? duration(seconds)
              : undefined
          }
        >
          {showStop &&
            activity.state === "running" &&
            onSteer &&
            !busy &&
            !pending.stop && (
              <SteerAction key={runId} onSteer={onSteer} member={waitingFor} />
            )}
          {showStop && activity.state === "running" && (
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 text-xs"
              disabled={Boolean(busy) || Boolean(pending.stop)}
              onClick={() => void act("stop")}
              data-action="stop"
            >
              <Square className="size-3" />
              {pending.stop ? "停止结果待确认" : "停止"}
            </Button>
          )}
        </ExecutionStatus>
      )}
    </div>
  );
}
