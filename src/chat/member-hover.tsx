"use client";

import { HoverCard } from "radix-ui";
import { useRef, useState, type ReactElement, type ReactNode } from "react";

export function MemberHoverCard({
  children,
  preview,
}: {
  children: ReactElement;
  preview?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const dismissed = useRef(false);
  function dismiss() {
    dismissed.current = true;
    setOpen(false);
  }
  if (!preview) return children;
  return (
    <HoverCard.Root
      openDelay={400}
      closeDelay={120}
      open={open}
      onOpenChange={(next) => {
        if (
          !next ||
          (!dismissed.current &&
            window.matchMedia("(hover: hover) and (min-width: 821px)").matches)
        )
          setOpen(next);
      }}
    >
      <HoverCard.Trigger
        asChild
        onPointerEnter={() => {
          dismissed.current = false;
        }}
        onPointerDownCapture={dismiss}
        onKeyDown={(e) => {
          if (["Enter", " ", "Escape"].includes(e.key)) dismiss();
        }}
      >
        {children}
      </HoverCard.Trigger>
      <HoverCard.Portal>
        <HoverCard.Content
          sideOffset={8}
          collisionPadding={12}
          side="right"
          align="start"
          className="z-50 flex w-72 max-w-[calc(100vw-24px)] items-start gap-3 rounded-xl border bg-popover p-4 text-sm text-popover-foreground shadow-lg"
          data-slot="member-preview"
        >
          {preview}
        </HoverCard.Content>
      </HoverCard.Portal>
    </HoverCard.Root>
  );
}
