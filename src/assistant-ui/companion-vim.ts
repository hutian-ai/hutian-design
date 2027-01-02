// Adapted from Cindy v0.1.218 (Copyright 2026 XD Inc., Apache-2.0).
// Retain the editor's plain-text wire format for assistant-ui and its draft store.
// Cursor motions and word/line operators from composerVim.ts. Positions here
// are offsets into serialized text. Each chip is a single indivisible unit.
import type { ComposerChange } from "./companion-list.js";
export type ComposerVimOperator = "d" | "y" | "c";
type UnitKind = "space" | "word" | "cjk" | "punct" | "atom";

interface LineUnit {
  from: number;
  to: number;
  kind: UnitKind;
  text: string;
}

interface LogicalLine {
  index: number;
  start: number;
  end: number;
  units: LineUnit[];
}

interface FlatUnitRef {
  lineIndex: number;
  unitIndex: number;
  unit: LineUnit;
}

const CJK_RE =
  /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\uf900-\ufaff]/;
const ASCII_WORD_RE = /[A-Za-z0-9_]/;
const SPACE_RE = /\s/;

function classifyChar(ch: string): Exclude<UnitKind, "atom"> {
  if (SPACE_RE.test(ch)) return "space";
  if (ASCII_WORD_RE.test(ch)) return "word";
  if (CJK_RE.test(ch)) return "cjk";
  return "punct";
}

function extractLogicalLines(
  text: string,
  atoms: ReadonlyMap<number, number>,
): LogicalLine[] {
  const lines: LogicalLine[] = [];
  let units: LineUnit[] = [],
    start = 0;
  for (let i = 0; i < text.length;) {
    const end = atoms.get(i);
    if (end !== undefined) {
      units.push({ from: i, to: end, kind: "atom", text: text.slice(i, end) });
      i = end;
      continue;
    }
    const ch = String.fromCodePoint(text.codePointAt(i)!);
    if (ch === "\n") {
      lines.push({ index: lines.length, start, end: i, units });
      units = [];
      start = i + 1;
    } else {
      units.push({
        from: i,
        to: i + ch.length,
        kind: classifyChar(ch),
        text: ch,
      });
    }
    i += ch.length;
  }
  lines.push({ index: lines.length, start, end: text.length, units });
  return lines;
}
function locateCursor(
  lines: LogicalLine[],
  pos: number,
): { lineIndex: number; unitIndex: number } {
  if (lines.length === 0) return { lineIndex: 0, unitIndex: 0 };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (pos >= line.start && pos <= line.end) {
      for (let u = 0; u < line.units.length; u++) {
        if (pos >= line.units[u].from && pos < line.units[u].to) {
          return { lineIndex: i, unitIndex: u };
        }
      }
      return { lineIndex: i, unitIndex: line.units.length };
    }
  }
  if (pos < lines[0].start) return { lineIndex: 0, unitIndex: 0 };
  const last = lines.length - 1;
  return { lineIndex: last, unitIndex: lines[last].units.length };
}

function clampNormalUnitIndex(line: LogicalLine, unitIndex: number): number {
  if (line.units.length === 0) return 0;
  return Math.max(0, Math.min(unitIndex, line.units.length - 1));
}

function lineNormalPos(line: LogicalLine, unitIndex: number): number {
  if (line.units.length === 0) return line.start;
  return line.units[clampNormalUnitIndex(line, unitIndex)].from;
}

function firstNonBlankUnitIndex(line: LogicalLine): number {
  for (let i = 0; i < line.units.length; i++) {
    if (line.units[i].kind !== "space") return i;
  }
  return 0;
}

function flattenUnits(lines: LogicalLine[]): FlatUnitRef[] {
  const flat: FlatUnitRef[] = [];
  for (const line of lines) {
    for (let u = 0; u < line.units.length; u++) {
      flat.push({ lineIndex: line.index, unitIndex: u, unit: line.units[u] });
    }
  }
  return flat;
}

function wordGroup(kind: UnitKind, bigWord: boolean): string {
  if (kind === "space") return "space";
  if (bigWord) return "nonspace";
  return kind;
}

function findFlatIndexForCursor(
  flat: FlatUnitRef[],
  lineIndex: number,
  unitIndex: number,
): number {
  for (let i = 0; i < flat.length; i++) {
    const ref = flat[i];
    if (ref.lineIndex === lineIndex && ref.unitIndex === unitIndex) return i;
    if (
      ref.lineIndex > lineIndex ||
      (ref.lineIndex === lineIndex && ref.unitIndex > unitIndex)
    ) {
      return i;
    }
  }
  return flat.length;
}

function stepWordForward(
  flat: FlatUnitRef[],
  startFlatIdx: number,
  bigWord: boolean,
  forChangeWord: boolean,
): { targetFlatIdx: number; toEndOfCurrentWord: boolean } {
  if (flat.length === 0) return { targetFlatIdx: 0, toEndOfCurrentWord: false };
  if (startFlatIdx >= flat.length)
    return { targetFlatIdx: flat.length, toEndOfCurrentWord: false };

  let i = startFlatIdx;
  const startRef = flat[i];
  const startGroup = wordGroup(startRef.unit.kind, bigWord);

  if (forChangeWord && startGroup !== "space") {
    while (
      i + 1 < flat.length &&
      flat[i + 1].lineIndex === startRef.lineIndex &&
      wordGroup(flat[i + 1].unit.kind, bigWord) === startGroup &&
      startRef.unit.kind !== "atom"
    ) {
      i += 1;
    }
    return { targetFlatIdx: i, toEndOfCurrentWord: true };
  }

  if (startGroup !== "space") {
    if (startRef.unit.kind === "atom") {
      i += 1;
    } else {
      const startLine = startRef.lineIndex;
      while (
        i < flat.length &&
        flat[i].lineIndex === startLine &&
        wordGroup(flat[i].unit.kind, bigWord) === startGroup
      ) {
        i += 1;
      }
    }
  }

  while (i < flat.length && wordGroup(flat[i].unit.kind, bigWord) === "space") {
    i += 1;
  }

  return { targetFlatIdx: i, toEndOfCurrentWord: false };
}

function stepWordEnd(
  flat: FlatUnitRef[],
  startFlatIdx: number,
  bigWord: boolean,
): number {
  if (flat.length === 0) return 0;
  let i = Math.min(startFlatIdx + 1, flat.length - 1);
  if (startFlatIdx >= flat.length - 1) return flat.length - 1;

  while (i < flat.length && wordGroup(flat[i].unit.kind, bigWord) === "space") {
    i += 1;
  }
  if (i >= flat.length) return flat.length - 1;

  const group = wordGroup(flat[i].unit.kind, bigWord);
  if (flat[i].unit.kind === "atom") return i;
  const line = flat[i].lineIndex;
  while (
    i + 1 < flat.length &&
    flat[i + 1].lineIndex === line &&
    wordGroup(flat[i + 1].unit.kind, bigWord) === group &&
    flat[i + 1].unit.kind !== "atom"
  ) {
    i += 1;
  }
  return i;
}

function stepWordBackward(
  flat: FlatUnitRef[],
  startFlatIdx: number,
  bigWord: boolean,
): number {
  if (flat.length === 0) return 0;
  let i = Math.min(startFlatIdx, flat.length) - 1;
  if (i < 0) return 0;

  while (i > 0 && wordGroup(flat[i].unit.kind, bigWord) === "space") {
    i -= 1;
  }
  const group = wordGroup(flat[i].unit.kind, bigWord);
  if (group === "space" || flat[i].unit.kind === "atom") return i;
  const line = flat[i].lineIndex;
  while (
    i - 1 >= 0 &&
    flat[i - 1].lineIndex === line &&
    wordGroup(flat[i - 1].unit.kind, bigWord) === group &&
    flat[i - 1].unit.kind !== "atom"
  ) {
    i -= 1;
  }
  return i;
}

type MotionKey =
  | "h"
  | "l"
  | "j"
  | "k"
  | "w"
  | "W"
  | "b"
  | "B"
  | "e"
  | "E"
  | "0"
  | "^"
  | "$"
  | "gg"
  | "G";

interface MotionResult {
  cursorPos: number;
  rangeFrom: number;
  rangeTo: number;
  linewise?: { firstLine: number; lastLine: number };
}

function resolveMotion(
  lines: LogicalLine[],
  curPos: number,
  motion: MotionKey,
  count: number,
  operator: ComposerVimOperator | null,
): MotionResult | null {
  if (lines.length === 0) return null;
  const { lineIndex, unitIndex: rawUnitIdx } = locateCursor(lines, curPos);
  const line = lines[lineIndex];
  const unitIdx = clampNormalUnitIndex(line, rawUnitIdx);
  const anchorFrom =
    line.units.length > 0 ? line.units[unitIdx].from : line.start;
  const anchorTo = line.units.length > 0 ? line.units[unitIdx].to : line.start;

  switch (motion) {
    case "h": {
      const nextIdx = Math.max(0, unitIdx - count);
      const targetPos = lineNormalPos(line, nextIdx);
      return {
        cursorPos: targetPos,
        rangeFrom: targetPos,
        rangeTo: anchorFrom,
      };
    }
    case "l": {
      if (line.units.length === 0) {
        return {
          cursorPos: line.start,
          rangeFrom: line.start,
          rangeTo: line.start,
        };
      }
      const nextIdx = Math.min(line.units.length - 1, unitIdx + count);
      const opEndIdx = Math.min(line.units.length, unitIdx + count) - 1;
      return {
        cursorPos: line.units[nextIdx].from,
        rangeFrom: anchorFrom,
        rangeTo: opEndIdx >= unitIdx ? line.units[opEndIdx].to : anchorTo,
      };
    }
    case "j": {
      const targetLineIdx = Math.min(lines.length - 1, lineIndex + count);
      const targetLine = lines[targetLineIdx];
      return {
        cursorPos: lineNormalPos(targetLine, unitIdx),
        rangeFrom: lines[lineIndex].start,
        rangeTo: targetLine.end,
        linewise: { firstLine: lineIndex, lastLine: targetLineIdx },
      };
    }
    case "k": {
      const targetLineIdx = Math.max(0, lineIndex - count);
      const targetLine = lines[targetLineIdx];
      return {
        cursorPos: lineNormalPos(targetLine, unitIdx),
        rangeFrom: targetLine.start,
        rangeTo: lines[lineIndex].end,
        linewise: { firstLine: targetLineIdx, lastLine: lineIndex },
      };
    }
    case "0": {
      return {
        cursorPos: line.start,
        rangeFrom: line.start,
        rangeTo: anchorFrom,
      };
    }
    case "^": {
      const targetIdx = firstNonBlankUnitIndex(line);
      const targetPos = lineNormalPos(line, targetIdx);
      return {
        cursorPos: targetPos,
        rangeFrom: Math.min(targetPos, anchorFrom),
        rangeTo: Math.max(targetPos, anchorFrom),
      };
    }
    case "$": {
      const lastPos =
        line.units.length > 0
          ? line.units[line.units.length - 1].from
          : line.start;
      return {
        cursorPos: lastPos,
        rangeFrom: anchorFrom,
        rangeTo: line.end,
      };
    }
    case "gg": {
      const targetLine = lines[0];
      const pos = lineNormalPos(targetLine, firstNonBlankUnitIndex(targetLine));
      return {
        cursorPos: pos,
        rangeFrom: lines[0].start,
        rangeTo: lines[lineIndex].end,
        linewise: { firstLine: 0, lastLine: lineIndex },
      };
    }
    case "G": {
      const lastIdx = lines.length - 1;
      const targetLine = lines[lastIdx];
      const pos = lineNormalPos(targetLine, firstNonBlankUnitIndex(targetLine));
      return {
        cursorPos: pos,
        rangeFrom: lines[lineIndex].start,
        rangeTo: targetLine.end,
        linewise: { firstLine: lineIndex, lastLine: lastIdx },
      };
    }
    case "w":
    case "W": {
      const bigWord = motion === "W";
      const flat = flattenUnits(lines);
      if (flat.length === 0) {
        return {
          cursorPos: line.start,
          rangeFrom: line.start,
          rangeTo: line.start,
        };
      }
      let idx = findFlatIndexForCursor(flat, lineIndex, unitIdx);
      let toEndOfCurrentWord = false;
      for (let step = 0; step < count; step++) {
        const isLastStep = step === count - 1;
        const res = stepWordForward(
          flat,
          idx,
          bigWord,
          operator === "c" && isLastStep,
        );
        idx = res.targetFlatIdx;
        toEndOfCurrentWord = res.toEndOfCurrentWord;
      }
      if (toEndOfCurrentWord && idx < flat.length) {
        return {
          cursorPos: flat[idx].unit.from,
          rangeFrom: anchorFrom,
          rangeTo: flat[idx].unit.to,
        };
      }
      if (idx >= flat.length) {
        const last = flat[flat.length - 1];
        return {
          cursorPos: last.unit.from,
          rangeFrom: anchorFrom,
          rangeTo: lines[lines.length - 1].end,
        };
      }
      const targetRef = flat[idx];
      if (
        operator &&
        count === 1 &&
        targetRef.lineIndex > lineIndex &&
        anchorFrom < line.end
      ) {
        return {
          cursorPos: targetRef.unit.from,
          rangeFrom: anchorFrom,
          rangeTo: line.end,
        };
      }
      return {
        cursorPos: targetRef.unit.from,
        rangeFrom: anchorFrom,
        rangeTo: targetRef.unit.from,
      };
    }
    case "e":
    case "E": {
      const bigWord = motion === "E";
      const flat = flattenUnits(lines);
      if (flat.length === 0) {
        return {
          cursorPos: line.start,
          rangeFrom: line.start,
          rangeTo: line.start,
        };
      }
      let idx = findFlatIndexForCursor(flat, lineIndex, unitIdx);
      for (let step = 0; step < count; step++) {
        idx = stepWordEnd(flat, idx, bigWord);
      }
      const target = flat[Math.min(idx, flat.length - 1)];
      return {
        cursorPos: target.unit.from,
        rangeFrom: anchorFrom,
        rangeTo: target.unit.to,
      };
    }
    case "b":
    case "B": {
      const bigWord = motion === "B";
      const flat = flattenUnits(lines);
      if (flat.length === 0) {
        return {
          cursorPos: line.start,
          rangeFrom: line.start,
          rangeTo: line.start,
        };
      }
      let idx = findFlatIndexForCursor(flat, lineIndex, unitIdx);
      for (let step = 0; step < count; step++) {
        idx = stepWordBackward(flat, idx, bigWord);
      }
      const target = flat[Math.max(0, Math.min(idx, flat.length - 1))];
      return {
        cursorPos: target.unit.from,
        rangeFrom: Math.min(target.unit.from, anchorFrom),
        rangeTo: Math.max(target.unit.from, anchorFrom),
      };
    }
  }
}

// The register is private to the mounted conversation. No clipboard write
// without an explicit system copy action, and no cross-account carry-over.
export class ComposerVim {
  normal = false;
  pending = "";
  private register?: { text: string; linewise: boolean };

  handle(
    event: KeyboardEvent,
    text: string,
    atoms: ReadonlyMap<number, number>,
    pos: number,
  ):
    | ComposerChange
    | "undo"
    | "redo"
    | "handled"
    | "scroll-up"
    | "scroll-down"
    | undefined {
    const key = event.key;
    if (
      this.normal &&
      event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.shiftKey &&
      key.toLowerCase() === "r"
    )
      return "redo";
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.isComposing ||
      event.keyCode === 229
    )
      return;
    if (key === "Escape" && this.normal) {
      if (!this.pending) return;
      this.pending = "";
      return "handled";
    }
    if (!this.normal && (key !== "Escape" || event.repeat || event.shiftKey))
      return;
    if (
      ["Tab", "Enter", "Shift", "Meta", "Alt", "Control", "CapsLock"].includes(
        key,
      )
    )
      return;
    const lines = extractLogicalLines(text, atoms);
    const { lineIndex, unitIndex: raw } = locateCursor(lines, pos);
    const line = lines[lineIndex];
    const idx = clampNormalUnitIndex(line, raw);
    const at = lineNormalPos(line, idx);
    const after = line.units[idx]?.to ?? at;
    const move = (caret: number): ComposerChange => ({
      from: caret,
      to: caret,
      value: "",
      caret,
    });
    if (!this.normal) {
      this.normal = true;
      return move(lineNormalPos(line, raw - 1));
    }
    const stored = this.pending;
    const [, before, op, n, prefix] =
      /^(\d*)(?:([dyc])(\d*))?(g?)$/.exec(stored) ?? [];
    const count = Math.min(999, (Number(before) || 1) * (Number(n) || 1));
    if (
      !prefix &&
      (/^[1-9]$/.test(key) || (key === "0" && (op ? n : before)))
    ) {
      if ((op ? n : before).length < 3) this.pending += key;
      return "handled";
    }
    if (!prefix && (key === "g" || (!op && /^[dyc]$/.test(key)))) {
      this.pending += key;
      return "handled";
    }
    this.pending = "";
    const operate = (
      operator: string,
      from: number,
      to: number,
      linewise = false,
    ): ComposerChange => {
      if (to > from || linewise)
        this.register = { text: text.slice(from, to), linewise };
      if (operator === "y") return move(at);
      if (operator === "c") this.normal = false;
      if (linewise && operator === "d") {
        if (to < text.length) to += 1;
        else if (from > 0) from -= 1;
      }
      return { from, to, value: "" };
    };
    const linewise = (operator: string) =>
      operate(
        operator,
        line.start,
        lines[Math.min(lines.length - 1, lineIndex + count - 1)].end,
        true,
      );
    if (!prefix && op && key === op) return linewise(op);
    const arrows: Record<string, string> = {
      ArrowLeft: "h",
      ArrowRight: "l",
      ArrowUp: "k",
      ArrowDown: "j",
    };
    const motion = (prefix ?? "") + (arrows[key] ?? key);
    if (/^(?:[hljkwWbBeE0^$G]|gg)$/.test(motion)) {
      if (!op && key === "k" && lineIndex === 0) return "scroll-up";
      if (!op && key === "j" && lineIndex === lines.length - 1)
        return "scroll-down";
      const target = resolveMotion(
        lines,
        pos,
        motion as MotionKey,
        count,
        (op ?? null) as ComposerVimOperator | null,
      );
      if (!target) return "handled";
      if (!op) return move(target.cursorPos);
      return operate(op, target.rangeFrom, target.rangeTo, !!target.linewise);
    }
    if (stored && (prefix || op)) return "handled";
    switch (key) {
      case "i":
      case "I":
      case "A":
      case "a": {
        this.normal = false;
        return move(
          key === "i"
            ? at
            : key === "I"
              ? lineNormalPos(line, firstNonBlankUnitIndex(line))
              : key === "A"
                ? line.end
                : after,
        );
      }
      case "o":
      case "O": {
        this.normal = false;
        const from = key === "o" ? line.end : line.start;
        return {
          from,
          to: from,
          value: "\n",
          caret: key === "o" ? from + 1 : from,
        };
      }
      case "D":
      case "C":
        return operate(key.toLowerCase(), at, line.end);
      case "Y":
      case "S":
        return linewise(key === "Y" ? "y" : "c");
      case "x":
      case "Delete":
      case "s":
        return operate(
          key === "s" ? "c" : "d",
          at,
          line.units[clampNormalUnitIndex(line, idx + count - 1)]?.to ?? at,
        );
      case "X":
      case "Backspace":
        return operate("d", lineNormalPos(line, idx - count), at);
      case "u":
        return "undo";
      case "p":
      case "P": {
        if (!this.register) return "handled";
        const { text: captured, linewise: rows } = this.register;
        const before = key === "P";
        const from = rows
          ? before
            ? line.start
            : line.end
          : before
            ? at
            : after;
        const value = rows
          ? before
            ? captured + "\n"
            : "\n" + captured
          : captured;
        return {
          from,
          to: from,
          value,
          caret: rows
            ? from + (before ? 0 : 1)
            : from + value.length - (Array.from(value).at(-1)?.length ?? 0),
        };
      }
      default:
        return key.length === 1 ? "handled" : undefined;
    }
  }
}
