"use client";

// Adapted from Cindy v0.1.206, components/ui/settings-rows.tsx.
// Copyright 2026 XD Inc. (Apache-2.0). Use Hutian fields and theme tokens.
import { useId, type ComponentProps, type ReactNode } from "react";
import { Slider } from "radix-ui";
import { cn } from "../lib/utils.js";
import { Field, FieldGroup } from "./field.js";

type Titled<T extends "section" | "div"> = Omit<ComponentProps<T>, "title"> & {
  title: ReactNode;
  hint?: ReactNode;
};

export function SettingsSection({
  title,
  hint,
  action,
  heading: Heading = "h3",
  className,
  children,
  ...props
}: Titled<"section"> & {
  action?: ReactNode;
  heading?: "h2" | "h3";
}) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      data-slot="settings-section"
      className={cn("flex min-w-0 flex-col gap-3.5", className)}
      {...props}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1 basis-40 space-y-1">
          <Heading
            id={headingId}
            className="text-base font-medium leading-[1.2]"
          >
            {title}
          </Heading>
          {hint && (
            <div className="text-xs leading-[1.45] text-pretty text-muted-foreground">
              {hint}
            </div>
          )}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function SettingsCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <FieldGroup
      data-slot="settings-card"
      className={cn(
        "min-w-0 gap-0 divide-y rounded-xl border bg-card px-4",
        className,
      )}
      {...props}
    />
  );
}

export function SettingsSlider({
  label,
  value,
  valueText,
  min,
  max,
  step = 1,
  disabled,
  onValueChange,
}: {
  label: string;
  value: number;
  valueText?: string;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onValueChange: (value: number) => void;
}) {
  return (
    <Slider.Root
      data-slot="settings-slider"
      className="relative flex h-8 w-full min-w-0 cursor-pointer touch-none select-none items-center data-[disabled]:cursor-default data-[disabled]:opacity-50"
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      value={[value]}
      onValueChange={([next]) => onValueChange(next)}
    >
      <Slider.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-foreground/15">
        <Slider.Range className="absolute h-full bg-foreground" />
      </Slider.Track>
      <Slider.Thumb
        aria-label={label}
        aria-valuetext={valueText}
        className="block size-3.5 rounded-full border border-foreground/20 bg-card shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
      />
    </Slider.Root>
  );
}

export function SettingsRow({
  title,
  hint,
  lead,
  wrap,
  htmlFor,
  children,
  className,
  ...props
}: Titled<"div"> & {
  lead?: ReactNode;
  wrap?: boolean;
  htmlFor?: string;
}) {
  const titleId = useId();
  const Title = htmlFor ? "label" : "div";
  return (
    <Field
      data-slot="settings-row"
      orientation="horizontal"
      aria-labelledby={titleId}
      className={cn(
        "min-w-0 justify-between gap-3 py-4",
        wrap && "flex-wrap gap-y-2.5",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 items-center gap-3",
          wrap && "basis-[200px]",
        )}
      >
        {lead && (
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted [&_svg]:size-4">
            {lead}
          </span>
        )}
        <div className="min-w-0 space-y-1 [overflow-wrap:anywhere]">
          <Title
            data-slot="settings-row-title"
            id={titleId}
            htmlFor={htmlFor}
            className="block text-[13px] font-medium leading-[1.5]"
          >
            {title}
          </Title>
          {hint && (
            <div className="text-xs leading-[1.4] text-pretty text-muted-foreground">
              {hint}
            </div>
          )}
        </div>
      </div>
      {children}
    </Field>
  );
}
