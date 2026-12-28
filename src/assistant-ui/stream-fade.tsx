// Adapted from Cindy 0.1.206 renderer/components/chat/StreamFadeSpan.tsx.
// Copyright 2026 XD Inc. Apache-2.0. See notices/Cindy-LICENSE.txt.
// Scoped to mounted content in the current execution. No cross-session cache.
import type {
  AnimationEvent as ReactAnimationEvent,
  ComponentPropsWithoutRef,
  CSSProperties,
} from "react";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
} from "react";
import type { ExtraProps } from "react-markdown";

import {
  commitWordFadeCandidate,
  createWordFadeCandidate,
  createWordFadeState,
  rehypeStreamWordFade,
  isWordFadeSettled,
  markWordFadeSettled,
  scheduleWordFadeSegment,
  type WordFadeState,
} from "./rehype-stream-word-fade.js";

type Element = NonNullable<ExtraProps["node"]>;

interface StreamFadeSpanProps extends ComponentPropsWithoutRef<"span"> {
  node?: Element;
}

interface StreamFadeListItemProps extends ComponentPropsWithoutRef<"li"> {
  node?: Element;
}

function readWordFadeKey(node?: Element): string | undefined {
  const rawWordFadeKey = node?.properties?.dataWfKey;
  return typeof rawWordFadeKey === "string" ? rawWordFadeKey : undefined;
}

function removeStreamWordClass(className?: string): string | undefined {
  if (!className) return className;
  const next = className
    .split(/\s+/)
    .filter((name) => name && name !== "stream-word")
    .join(" ");
  return next || undefined;
}

function withoutWordFadeDelay(
  style: CSSProperties | undefined,
  key?: string,
): CSSProperties | undefined {
  if (!key || !style) return style;
  const rest: CSSProperties & { "--wf-delay"?: string } = { ...style };
  delete rest["--wf-delay"];
  return Object.keys(rest).length > 0 ? rest : undefined;
}

export function StreamFadeSpan({
  children,
  node,
  onAnimationEnd,
  ...props
}: StreamFadeSpanProps) {
  const wordFadeState = useContext(WordFadeStateContext);
  const wordFadeKey = readWordFadeKey(node);
  const settled = Boolean(
    wordFadeState &&
    wordFadeKey &&
    isWordFadeSettled(wordFadeState, wordFadeKey),
  );
  const attachSpan = useCallback(
    (element: HTMLSpanElement | null) => {
      if (element && wordFadeState && wordFadeKey && !settled) {
        scheduleWordFadeSegment(wordFadeState, wordFadeKey, element);
      }
    },
    [settled, wordFadeKey, wordFadeState],
  );
  const handleAnimationEnd = (event: ReactAnimationEvent<HTMLSpanElement>) => {
    onAnimationEnd?.(event);
    if (
      !wordFadeState ||
      !wordFadeKey ||
      event.target !== event.currentTarget ||
      event.animationName !== "stream-word-in"
    ) {
      return;
    }
    markWordFadeSettled(wordFadeState, wordFadeKey);
    event.currentTarget.classList.remove("stream-word");
  };

  return (
    <span
      key={wordFadeKey}
      ref={attachSpan}
      {...props}
      className={
        settled ? removeStreamWordClass(props.className) : props.className
      }
      style={withoutWordFadeDelay(props.style, wordFadeKey)}
      data-wf-key={wordFadeKey}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </span>
  );
}

export function StreamFadeListItem({
  children,
  node,
  onAnimationEnd,
  ...props
}: StreamFadeListItemProps) {
  const wordFadeState = useContext(WordFadeStateContext);
  const wordFadeKey = readWordFadeKey(node);
  const settled = Boolean(
    wordFadeState &&
    wordFadeKey &&
    isWordFadeSettled(wordFadeState, wordFadeKey),
  );
  const attachListItem = useCallback(
    (element: HTMLLIElement | null) => {
      if (element && wordFadeState && wordFadeKey && !settled) {
        scheduleWordFadeSegment(wordFadeState, wordFadeKey, element);
      }
    },
    [settled, wordFadeKey, wordFadeState],
  );
  const handleAnimationEnd = (event: ReactAnimationEvent<HTMLLIElement>) => {
    onAnimationEnd?.(event);
    if (
      !wordFadeState ||
      !wordFadeKey ||
      event.target !== event.currentTarget ||
      event.animationName !== "stream-marker-in"
    ) {
      return;
    }
    markWordFadeSettled(wordFadeState, wordFadeKey);
    event.currentTarget.removeAttribute("data-stream-marker");
  };
  const markerProps = props as typeof props & {
    "data-stream-marker"?: boolean;
  };

  return (
    <li
      ref={attachListItem}
      {...markerProps}
      data-stream-marker={
        settled ? undefined : markerProps["data-stream-marker"]
      }
      style={withoutWordFadeDelay(props.style, wordFadeKey)}
      data-wf-key={wordFadeKey}
      onAnimationEnd={handleAnimationEnd}
    >
      {children}
    </li>
  );
}

// One committed timeline per mounted Markdown source. Separate speculative
// parses from what React actually displayed (including deferred text).
export const WordFadeStateContext = createContext<WordFadeState | null>(null);
export interface LiveTurn {
  mounted: boolean;
  seen: Set<string>;
}

// Record only source IDs, never text. A first chunk arriving in an already
// mounted turn is new. Loading a conversation or remounting a part is not.
export function useLiveTurn(
  runId: string | undefined,
  hasAnswer: boolean,
  blocks: readonly { id: string; text?: string }[],
) {
  const turn = useMemo<LiveTurn | undefined>(
    () => (runId ? { mounted: false, seen: new Set() } : undefined),
    [runId],
  );
  useLayoutEffect(() => {
    if (!turn) return;
    turn.mounted = true;
    if (hasAnswer) turn.seen.add("answer");
    for (const block of blocks)
      if (block.text) turn.seen.add("note:" + block.id);
  }, [turn, hasAnswer, blocks]);
  return turn;
}
export const ReplyFadeScope = createContext<LiveTurn | undefined>(undefined);
export function useWordFade(
  text: string,
  scope?: LiveTurn,
  sourceKey = "answer",
) {
  const id = useId();
  const source = useMemo(
    () =>
      scope
        ? {
            state: createWordFadeState(id + "-"),
            text: scope.mounted && !scope.seen.has(sourceKey) ? "" : null,
          }
        : null,
    [scope, id, sourceKey],
  );
  const frame = useMemo(() => {
    if (!source) return null;
    const candidate = createWordFadeCandidate(source.state);
    const baseline = source.text === null || !text.startsWith(source.text);
    return {
      candidate,
      plugins: [() => rehypeStreamWordFade(candidate, baseline)],
    };
  }, [source, text]);
  useLayoutEffect(() => {
    if (source && frame) {
      commitWordFadeCandidate(source.state, frame.candidate);
      source.text = text;
    }
  }, [source, frame, text]);
  return { state: source?.state ?? null, plugins: frame?.plugins };
}
