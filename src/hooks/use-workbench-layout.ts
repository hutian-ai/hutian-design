"use client";

import { useSyncExternalStore } from "react";

export const layoutChange = "hutian:layout-change";

function subscribe(notify: () => void) {
  window.addEventListener(layoutChange, notify);
  return () => window.removeEventListener(layoutChange, notify);
}

/** Use stable slot names only. React owns elements, effects and keyboard order. */
export function useWorkbenchSlots<T extends string>(
  region:
    "nav" | "tools" | "groups" | "body" | "member-rows" | "member-actions",
  fallback: readonly T[],
): readonly T[] {
  const value = useSyncExternalStore(
    subscribe,
    () =>
      getComputedStyle(document.documentElement)
        .getPropertyValue(`--os-${region}-slots`)
        .trim(),
    () => "",
  );
  if (value === "none" && region === "tools") return [];
  const items = value.split(/\s+/);
  if (!value || new Set(items).size !== items.length) return fallback;
  const slots = items.filter((item): item is T =>
    fallback.some((key) => key === item),
  );
  if (region.startsWith("member-") && slots.length !== fallback.length)
    return fallback;
  return slots.length === items.length ? slots : fallback;
}

export function useLayoutVariable(name: string) {
  return useSyncExternalStore(
    subscribe,
    () =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim(),
    () => "",
  );
}
