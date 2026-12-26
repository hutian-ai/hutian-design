/**
 * Adapted from Cindy v0.1.206 (ac1bb38c), Apache-2.0
 * Copyright 2026 XD Inc.
 * apps/desktop/src/renderer/components/chat/messageNavRailModel.ts
 * Kept rail geometry, active/visible selection and tick easing. Removed
 * Cindy message indexing, backfill and source filtering. The host supplies
 * the entries in the same order as its mounted assistant-ui messages.
 */
export const NAV_RAIL_MIN_ENTRIES = 4;

export const NAV_RAIL_ACTIVE_FUDGE_PX = 40;

export const NAV_RAIL_MIN_GUTTER_PX = 44;

export const NAV_RAIL_TICK_PITCH_PX = 9;

export const NAV_RAIL_MAX_TICKS = 50;

export const NAV_RAIL_MIN_AVAIL_HEIGHT_PX =
  NAV_RAIL_MIN_ENTRIES * NAV_RAIL_TICK_PITCH_PX;

export const NAV_RAIL_MAX_HEIGHT_RATIO = 0.7;

export interface NavRailScrollLayout {
  pitchPx: number;
  totalHeightPx: number;
  maxHeightPx: number;
  scrollable: boolean;
}

export function planNavRailScrollLayout(
  entryCount: number,
  availableHeightPx: number,
): NavRailScrollLayout {
  const pitchPx = NAV_RAIL_TICK_PITCH_PX;
  const totalHeightPx = Math.max(0, entryCount) * pitchPx;
  const maxHeightPx =
    availableHeightPx <= 0
      ? 0
      : Math.min(
          availableHeightPx,
          Math.max(
            NAV_RAIL_MIN_AVAIL_HEIGHT_PX,
            Math.floor(availableHeightPx * NAV_RAIL_MAX_HEIGHT_RATIO),
          ),
        );
  return {
    pitchPx,
    totalHeightPx,
    maxHeightPx,
    scrollable: maxHeightPx > 0 && totalHeightPx > maxHeightPx,
  };
}

export function pickActiveNavId(
  ids: ReadonlyArray<string>,
  thresholdTop: number,
  topAt: (index: number) => number | null,
): string | null {
  if (ids.length === 0) return null;
  const idx = lastIndexAtOrBelow(ids.length, thresholdTop, topAt, true);
  return idx >= 0 ? ids[idx] : ids[0];
}

function lastIndexAtOrBelow(
  count: number,
  limit: number,
  topAt: (index: number) => number | null,
  inclusive: boolean,
): number {
  let lo = 0;
  let hi = count - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const top = topAt(mid) ?? Number.NEGATIVE_INFINITY;
    if (inclusive ? top <= limit : top < limit) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

export const NAV_RAIL_RANGE_BOTTOM_EDGE_PX = 8;

export interface NavRailVisibleRange {
  startIndex: number;
  endIndex: number;
}

export function pickVisibleNavRange(
  ids: ReadonlyArray<string>,
  viewTop: number,
  viewBottom: number,
  topAt: (index: number) => number | null,
): NavRailVisibleRange | null {
  const n = ids.length;
  if (n === 0) return null;
  const endIndex = lastIndexAtOrBelow(n, viewBottom, topAt, false);
  if (endIndex < 0) return null;
  const startIndex = Math.min(
    endIndex,
    Math.max(0, lastIndexAtOrBelow(n, viewTop, topAt, true)),
  );
  return { startIndex, endIndex };
}

export function planNavRailTickProgress(distance: number | null): number {
  if (distance === null) return 0;
  if (distance === 0) return 1;
  if (distance === 1) return 0.7;
  if (distance === 2) return 0.4;
  if (distance === 3) return 0.2;
  return 0;
}

export function hasNavRailRoom(
  containerWidthPx: number,
  contentMaxWidthPx: number,
): boolean {
  if (containerWidthPx <= 0) return false;
  const contentWidth = Math.min(containerWidthPx, contentMaxWidthPx);
  return (containerWidthPx - contentWidth) / 2 >= NAV_RAIL_MIN_GUTTER_PX;
}
