"use client";

import * as React from "react";
import { Progress as ProgressPrimitive } from "radix-ui";

import { cn } from "../lib/utils.js";

function Progress({
  className,
  value,
  max = 100,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  const total = max && Number.isFinite(max) && max > 0 ? max : 100;
  const current =
    value == null || !Number.isFinite(value)
      ? null
      : Math.min(total, Math.max(0, value));
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={current}
      max={total}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-full w-full flex-1 bg-primary transition-all data-[state=indeterminate]:motion-safe:animate-pulse"
        style={
          current == null
            ? undefined
            : { transform: `translateX(-${100 - (current / total) * 100}%)` }
        }
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
