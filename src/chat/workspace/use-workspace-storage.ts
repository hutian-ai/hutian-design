import { useCallback, useLayoutEffect, useRef } from "react";
import {
  remember,
  type Deck,
  type WorkspaceMemory,
  type WorkspaceStorage,
} from "./tabs.js";

// Write navigation immediately. Coalesce scroll bursts, but never rely on
// React unmounting when a browser reloads or puts a page in the back/forward cache.
export function useWorkspaceStorage(
  memory: WorkspaceMemory | null,
  scope: string | undefined,
  storage: WorkspaceStorage | undefined,
  deck: Deck,
  open: boolean,
  expanded: boolean,
  main: boolean,
) {
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const save = useCallback(() => {
    clearTimeout(pending.current);
    pending.current = undefined;
    if (memory && scope)
      remember(memory, scope, deck, { open, expanded, main }, storage);
  }, [memory, scope, storage, deck, open, expanded, main]);
  useLayoutEffect(() => {
    if (!memory || !scope) return;
    save();
    const flush = () => {
      if (pending.current !== undefined) save();
    };
    const onVisibility = () => {
      if (document.hidden) flush();
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, [memory, scope, save]);
  return useCallback(() => {
    if (pending.current === undefined) pending.current = setTimeout(save, 150);
  }, [save]);
}
