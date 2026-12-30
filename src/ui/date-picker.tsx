"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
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

function DatePicker({
  value,
  defaultValue = "",
  onValueChange,
  name,
  disabled,
  clearable,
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
  max?: string;
  placeholder?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [internal, setInternal] = React.useState(defaultValue);
  const current = value ?? internal;
  const selected = localDay(current);
  const last = localDay(max);
  function choose(next: string) {
    if (disabled) return;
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
            variant="outline"
            className={cn(
              "w-full min-w-0 justify-between font-normal",
              !current && "text-muted-foreground",
              className,
            )}
            {...trigger}
            type="button"
            disabled={disabled}
          >
            <span className="truncate">{current || placeholder}</span>
            <CalendarIcon aria-hidden />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={placeholder}
          className="max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto p-0"
        >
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
            <div className="flex justify-end border-t p-1">
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => choose("")}
              >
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
