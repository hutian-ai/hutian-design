"use client";
import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "./button.js";
import { Checkbox } from "./checkbox.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";
import {
  Command,
  CommandInput,
  CommandList,
  CommandItem,
  CommandEmpty,
} from "./command.js";
import { cn } from "../lib/utils.js";

export type FilterOption = { value: string; label: string };
export type FilterGroup = {
  value: string;
  label: string;
  options: FilterOption[];
};
export type GroupedFilterValue = { groups: string[]; items: string[] };

/** Groups are predicates, not an eagerly expanded list of every option. */
export function GroupedFilter({
  groups,
  value,
  onChange,
  label = "筛选",
  disabled = false,
}: {
  groups: FilterGroup[];
  value: GroupedFilterValue;
  onChange: (value: GroupedFilterValue) => void;
  label?: string;
  disabled?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  function groupChange(group: FilterGroup, checked: boolean) {
    onChange({
      groups: [
        ...value.groups.filter((g) => g !== group.value),
        ...(checked ? [group.value] : []),
      ],
      items: value.items.filter(
        (i) => !group.options.some((o) => o.value === i),
      ),
    });
  }
  function itemChange(group: FilterGroup, id: string) {
    const all = value.groups.includes(group.value);
    onChange({
      groups: value.groups.filter((g) => g !== group.value),
      items: all
        ? [
            ...value.items.filter(
              (i) => !group.options.some((o) => o.value === i),
            ),
            ...group.options.filter((o) => o.value !== id).map((o) => o.value),
          ]
        : value.items.includes(id)
          ? value.items.filter((i) => i !== id)
          : [...value.items, id],
    });
  }
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={label}
        >
          <SlidersHorizontal className="size-4" />
          {label}
          {value.groups.length + value.items.length > 0 && (
            <span className="text-muted-foreground">
              {value.groups.length + value.items.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(24rem,calc(100vw-2rem))] p-0"
      >
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="搜索名称…"
          />
          <CommandList className="max-h-80">
            {!groups.some(
              (g) =>
                g.label
                  .toLocaleLowerCase()
                  .includes(query.toLocaleLowerCase()) ||
                g.options.some((o) =>
                  o.label
                    .toLocaleLowerCase()
                    .includes(query.toLocaleLowerCase()),
                ),
            ) && <p className="py-6 text-center text-sm">没有匹配的选项。</p>}
            {groups.map((group) => {
              const options = group.options.filter((o) =>
                o.label.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
              );
              if (query && !options.length && !group.label.includes(query))
                return null;
              const all =
                  value.groups.includes(group.value) ||
                  (group.options.length > 0 &&
                    group.options.every((o) => value.items.includes(o.value))),
                some = group.options.some((o) => value.items.includes(o.value)),
                show = !!query || expanded.includes(group.value);
              return (
                <div key={group.value} className="border-b last:border-b-0">
                  <div className="flex items-center gap-2 px-3 py-2">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs">
                      <Checkbox
                        aria-label={`全部${group.label}`}
                        checked={all ? true : some ? "indeterminate" : false}
                        onCheckedChange={(v) => groupChange(group, v === true)}
                      />
                      <span>{group.label} · 全部</span>
                    </label>
                    {group.options.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`展开${group.label}`}
                        aria-expanded={show}
                        onClick={() =>
                          setExpanded((old) =>
                            old.includes(group.value)
                              ? old.filter((g) => g !== group.value)
                              : [...old, group.value],
                          )
                        }
                      >
                        {show ? <ChevronDown /> : <ChevronRight />}
                      </Button>
                    )}
                  </div>
                  {show &&
                    options.map((option) => (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        onSelect={() => itemChange(group, option.value)}
                        className="gap-2 pl-7"
                      >
                        <span
                          className={cn(
                            "flex size-4 items-center justify-center rounded-[4px] border border-control-outline bg-control-surface",
                            (all || value.items.includes(option.value)) &&
                              "border-primary bg-primary text-primary-foreground",
                          )}
                          aria-hidden="true"
                        >
                          {(all || value.items.includes(option.value)) && (
                            <Check className="size-3" />
                          )}
                        </span>
                        <span className="min-w-0 whitespace-normal break-words">
                          {option.label}
                        </span>
                        <span className="sr-only">
                          {all || value.items.includes(option.value)
                            ? "已选"
                            : "未选"}
                        </span>
                      </CommandItem>
                    ))}
                </div>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function SearchSelect({
  options,
  value,
  onChange,
  label,
  disabled = false,
}: {
  options: (FilterOption & { disabled?: boolean })[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          disabled={disabled}
          variant="outline"
          className="w-full justify-between"
        >
          <span className="truncate">
            {options.find((o) => o.value === value)?.label ?? label}
          </span>
          <ChevronDown className="size-4 shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[min(24rem,calc(100vw-2rem))] p-0"
      >
        <Command>
          <CommandInput placeholder="搜索名称…" />
          <CommandList className="max-h-64">
            <CommandEmpty>没有匹配的选项。</CommandEmpty>
            {options.map((o) => (
              <CommandItem
                key={o.value}
                disabled={o.disabled}
                value={o.value + " " + o.label}
                onSelect={() => {
                  onChange(o.value);
                  setOpen(false);
                }}
              >
                <Check
                  className={cn("size-4", value !== o.value && "invisible")}
                />
                <span className="whitespace-normal break-words">{o.label}</span>
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
