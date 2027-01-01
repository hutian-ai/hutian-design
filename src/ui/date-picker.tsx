"use client";

import * as React from "react";
import {
  CalendarDays,
  CalendarIcon,
  CalendarX2,
  Sun,
  Sunrise,
} from "lucide-react";
import { zhCN } from "react-day-picker/locale";
import { cn } from "../lib/utils.js";
import { Button } from "./button.js";
import { Calendar } from "./calendar.js";
import { Popover, PopoverContent, PopoverTrigger } from "./popover.js";

// A date-only value identifies a calendar day, independent of the UTC offset.
function localDay(value?: string) {
  if (!value) return undefined;
  const day = new Date(value + "T00:00:00");
  return !Number.isNaN(day.getTime()) && dateKey(day) === value
    ? day
    : undefined;
}

function dateKey(day: Date) {
  return [
    String(day.getFullYear()).padStart(4, "0"),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-");
}

function displayDay(day: Date, today: Date) {
  return day.toLocaleDateString("zh-CN", {
    year: day.getFullYear() === today.getFullYear() ? undefined : "numeric",
    month: "long",
    day: "numeric",
  });
}

function dateShortcuts(today: Date) {
  // Calendar increments follow local midnight even across daylight-saving changes.
  const nextMonday = (8 - today.getDay()) % 7 || 7;
  return [
    { label: "今天", icon: Sun, offset: 0 },
    { label: "明天", icon: Sunrise, offset: 1 },
    ...(nextMonday === 1
      ? []
      : [{ label: "下周一", icon: CalendarDays, offset: nextMonday }]),
  ].map(({ offset, ...item }) => ({
    ...item,
    date: new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + offset,
    ),
  }));
}

function DatePicker({
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled,
  clearable,
  defaultOpen = false,
  inline = false,
  shortcuts = inline,
  max,
  placeholder = "选择日期",
  className,
  ...trigger
}: Omit<
  React.ComponentProps<typeof Button>,
  "value" | "defaultValue" | "children" | "onChange"
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  clearable?: boolean;
  defaultOpen?: boolean;
  /** A compact date action for use next to the content it changes. */
  inline?: boolean;
  /** Offer relative dates above the calendar. Defaults to the inline setting. */
  shortcuts?: boolean;
  max?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen && !disabled);
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value ?? internal;
  const selected = localDay(current);
  const last = localDay(max);
  const today = new Date();
  const label =
    inline && selected ? displayDay(selected, today) : current || placeholder;
  function choose(next: string) {
    if (disabled || (last && next > dateKey(last))) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    setOpen(false);
  }
  return (
    <>
      {name && (
        <input type="hidden" name={name} value={current} disabled={disabled} />
      )}
      <Popover open={open && !disabled} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={inline ? "ghost" : "outline"}
            size={inline ? "sm" : "default"}
            data-inline-date={inline || undefined}
            className={cn(
              "min-w-0 font-normal",
              inline
                ? "text-muted-foreground data-[state=open]:bg-control-selected data-[state=open]:text-primary"
                : "w-full justify-between",
              !current && "text-muted-foreground",
              className,
            )}
            {...trigger}
            type="button"
            disabled={disabled}
          >
            {inline && <CalendarIcon aria-hidden />}
            <span className="truncate">{label}</span>
            {!inline && <CalendarIcon aria-hidden />}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align={inline ? "end" : "start"}
          collisionPadding={inline ? 8 : undefined}
          data-date-picker=""
          aria-label={placeholder}
          className="max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto p-0"
        >
          {shortcuts && (
            <div data-date-shortcuts="" className="grid border-b p-1">
              {dateShortcuts(today).map(({ label, icon: Icon, date }) => (
                <Button
                  key={label}
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={!!last && date > last}
                  className="justify-start"
                  onClick={() => choose(dateKey(date))}
                >
                  <Icon aria-hidden />
                  {label}
                  <span className="ms-auto text-xs text-muted-foreground">
                    {displayDay(date, today)}
                  </span>
                </Button>
              ))}
            </div>
          )}
          <Calendar
            mode="single"
            locale={zhCN}
            autoFocus
            required
            defaultMonth={selected}
            selected={selected}
            endMonth={last}
            disabled={last && { after: last }}
            onSelect={(day) => choose(dateKey(day))}
          />
          {clearable && current && (
            <div data-date-clear="" className="flex justify-end border-t p-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => choose("")}
              >
                {inline && <CalendarX2 aria-hidden />}
                清除日期
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    </>
  );
}

export { DatePicker };
