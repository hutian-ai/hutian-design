"use client";
import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "./button.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import { Command, CommandInput, CommandList, CommandItem } from "./command.js";
import { cn } from "../lib/utils.js";

export type MultiSelectOption = {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
};
/** A finite selection of IDs. Selecting all never grants access to future options. */
export function MultiSelect({
  options,
  value,
  onChange,
  label = "选择",
  emptyLabel = "尚未选择",
  disabled = false,
  maxSelected,
  description,
  canSelect,
}: {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: string;
  emptyLabel?: string;
  disabled?: boolean;
  maxSelected?: number;
  description?: string;
  canSelect?: (ids: string[]) => boolean;
}) {
  const [query, setQuery] = useState("");
  const [onlySelected, setOnlySelected] = useState(false);
  const [open, setOpen] = useState(false);
  const selected = new Set(value);
  const visible = options.filter(
    (o) =>
      (!onlySelected || selected.has(o.value)) &&
      `${o.label} ${o.description ?? ""}`
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
  );
  const selectable = visible.filter((o) => !o.disabled);
  const allVisibleSelected =
    selectable.length > 0 && selectable.every((o) => selected.has(o.value));
  const limit = maxSelected ?? Infinity;
  const names = value.map(
    (id) => options.find((o) => o.value === id)?.label ?? "",
  );
  function toggle(id: string) {
    onChange(selected.has(id) ? value.filter((v) => v !== id) : [...value, id]);
  }
  function bulk() {
    if (allVisibleSelected)
      onChange(value.filter((id) => !selectable.some((o) => o.value === id)));
    else onChange([...new Set([...value, ...selectable.map((o) => o.value)])]);
  }
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
          setOnlySelected(false);
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={label}
          aria-expanded={open}
          className="max-w-full justify-between gap-3"
        >
          <span className="min-w-0 truncate">
            {names.some((name) => !name)
              ? `已选 ${value.length} 项`
              : names.length
                ? `${names.slice(0, 2).join("、")}${names.length > 2 ? ` 等 ${names.length} 项` : ""}`
                : emptyLabel}
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(25rem,calc(100vw-2rem))] p-0"
        aria-label={label}
      >
        <Command shouldFilter={false}>
          <CommandInput
            aria-label={`搜索${label}`}
            placeholder="搜索名称或说明…"
            value={query}
            onValueChange={setQuery}
          />
          <div className="flex items-center justify-between gap-2 border-b px-3 py-2 text-xs">
            <span>
              已选 {value.length}
              {maxSelected ? ` / ${maxSelected}` : ""}
            </span>
            <Button
              type="button"
              size="xs"
              variant={onlySelected ? "secondary" : "ghost"}
              aria-pressed={onlySelected}
              onClick={() => setOnlySelected((v) => !v)}
            >
              仅看已选
            </Button>
          </div>
          <CommandList className="max-h-64">
            {!visible.length && (
              <p className="p-6 text-center text-sm text-muted-foreground">
                {query
                  ? "没有匹配的选项。"
                  : onlySelected
                    ? "尚未选择。"
                    : "暂无可选项。"}
              </p>
            )}
            {visible.map((o) => (
              <CommandItem
                key={o.value}
                value={o.value}
                disabled={
                  disabled ||
                  o.disabled ||
                  (!selected.has(o.value) &&
                    (value.length >= limit ||
                      canSelect?.([...value, o.value]) === false))
                }
                onSelect={() => toggle(o.value)}
                className="gap-3 px-3 py-2"
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-[4px] border border-control-outline bg-control-surface",
                    selected.has(o.value) &&
                      "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {selected.has(o.value) && <Check className="size-3" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block break-words">{o.label}</span>
                  {o.description && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {o.description}
                    </span>
                  )}
                </span>
                <span className="sr-only">
                  {selected.has(o.value) ? "已选" : "未选"}
                </span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
        <div className="flex flex-wrap items-center gap-1 border-t p-2">
          <Button
            type="button"
            size="xs"
            variant="ghost"
            disabled={
              disabled ||
              !selectable.length ||
              (!allVisibleSelected &&
                (new Set([...value, ...selectable.map((o) => o.value)]).size >
                  limit ||
                  canSelect?.([
                    ...new Set([...value, ...selectable.map((o) => o.value)]),
                  ]) === false))
            }
            onClick={bulk}
          >
            {allVisibleSelected
              ? "取消当前结果选择"
              : query
                ? `全选搜索结果（${selectable.length}）`
                : `全选当前名单（${selectable.length}）`}
          </Button>
          <Button
            type="button"
            size="xs"
            variant="ghost"
            disabled={disabled || !value.length}
            onClick={() => onChange([])}
          >
            清空选择
          </Button>
          <Button
            type="button"
            size="xs"
            className="ml-auto"
            variant="secondary"
            onClick={() => {
              setOpen(false);
              setQuery("");
              setOnlySelected(false);
            }}
          >
            完成
          </Button>
        </div>
        {description && (
          <p className="border-t px-3 py-2 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        )}
      </PopoverContent>
    </Popover>
  );
}
