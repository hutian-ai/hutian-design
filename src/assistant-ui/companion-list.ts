// Adapted from Cindy v0.1.218 (Copyright 2026 XD Inc., Apache-2.0).
// Retain the editor's plain-text wire format for assistant-ui and its draft store.
interface FenceState {
  char: "`" | "~";
  length: number;
}

function fenceOpening(text: string): FenceState | null {
  const match = text.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if (!match || (match[1][0] === "`" && match[2].includes("`"))) return null;
  return { char: match[1][0] as FenceState["char"], length: match[1].length };
}

function isFenceClosing(text: string, state: FenceState): boolean {
  const pattern = new RegExp(`^ {0,3}${state.char}{${state.length},}[ \\t]*$`);
  return pattern.test(text);
}

function scanFenceState(
  text: string,
  initialFence: FenceState | null,
): FenceState | null {
  let fence = initialFence;
  for (const line of text.split("\n")) {
    if (fence) {
      if (isFenceClosing(line, fence)) fence = null;
      continue;
    }
    fence = fenceOpening(line);
  }
  return fence;
}

export type ComposerChange = {
  from: number;
  to: number;
  value: string;
  caret?: number;
};

export function listChange(
  text: string,
  start: number,
  end: number,
  key: string,
  shift: boolean,
): ComposerChange | undefined {
  const line = start ? text.lastIndexOf("\n", start - 1) + 1 : 0;
  const lineEnd = text.indexOf("\n", start);
  const content = text.slice(line, lineEnd < 0 ? text.length : lineEnd);
  // Same bullet, ordered, task and CJK markers as ComposerListNodes.
  const match =
    /^([ \t]*)(?:([-+*•])|([1-9]\d{0,8})([.)])|([1-9]\d?)(、))([ \t]*)(\[[ xX]\][ \t]+)?/.exec(
      content,
    );
  if (
    !match ||
    (!match[5] && !match[7]) ||
    scanFenceState(text.slice(0, line), null)
  )
    return;
  const [
    prefix,
    indent,
    bullet,
    ordered,
    marker,
    chinese,
    separator,
    gap,
    task,
  ] = match;
  const body = line + prefix.length;
  if (key === "Tab") {
    // A root-level Shift+Tab belongs to the list, not to permission shortcuts.
    const width = indent.match(/^(?:\t| {1,2})/)?.[0].length ?? 0;
    return shift
      ? {
          from: line,
          to: line + width,
          value: "",
          caret: Math.max(line, start - width),
        }
      : { from: line, to: line, value: "  ", caret: start + 2 };
  }
  if (start !== end || start < body) return;
  if (key === "Backspace") {
    if (start !== body) return;
    return { from: line, to: body, value: indent };
  }
  if (key !== "Enter") return;
  if (!content.slice(prefix.length).trim()) {
    return {
      from: line,
      to: line + content.length,
      value: indent ? prefix.replace(/^(?:\t| {1,2})/, "") : "",
    };
  }
  const next =
    bullet ?? String(Number(ordered ?? chinese) + 1) + (marker ?? separator);
  return {
    from: start,
    to: start,
    value: "\n" + indent + next + gap + (task ? "[ ] " : ""),
  };
}
