// Adapted for Hutian from zai-org/ZCode 82a618d (Apache-2.0). See THIRD_PARTY_NOTICES.md.
export const CONVERSATION_SELECTION_MAX_TEXT_LENGTH = 8000;
const CONVERSATION_SELECTION_MAX_TOTAL_LENGTH = 16000;
export const CONVERSATION_SELECTION_MAX_COMMENT_LENGTH = 2000;
export type ConversationSelectionContentType = "user" | "assistant";
interface ConversationSelectionText {
  text: string;
  comment?: string;
  senderName?: string;
}
export interface ConversationSelectionTextAnchor {
  regionIndex: number;
  start: number;
  end: number;
  /**
   * 描述时 Range.toString() 去空白后的文字，还原时用同一口径校验。
   * 不能拿 Selection.toString() 比：它会跳过 select-none 节点（如表格工具栏），
   * 跨单元格框选时与 Range 文本不一致，标记会被静默丢掉。
   */
  rangeText?: string;
}

export interface MessageSelectionReference extends ConversationSelectionText {
  id: string;
  sourceSessionId: string;
  sourceLabel?: string;
  sourceRowId: string;
  contentType: ConversationSelectionContentType;
  /** 仅渲染层使用的定位信息；缺失（旧引用、无法定位）时正文不画标记，chip 照常。 */
  anchor?: ConversationSelectionTextAnchor;
}

export type ConversationSelectionReference = MessageSelectionReference;
export type ConversationSelectionLimitReason = "single" | "total";
export type ConversationSelectionAppendResult =
  | {
      ok: true;
      references: readonly ConversationSelectionReference[];
      duplicate: boolean;
    }
  | { ok: false; reason: ConversationSelectionLimitReason };

const EDIT_EVENT = "hutian:conversation-selection-edit";
const referencesByScope = new Map<
  string,
  readonly ConversationSelectionReference[]
>();
/** 已随消息发出的注释（含锚点），只用于正文里画灰色“已发送”标记；不持久化，刷新后消失。 */
const sentReferencesByScope = new Map<
  string,
  readonly ConversationSelectionReference[]
>();
const SENT_REFERENCES_MAX = 32;
const scopeListeners = new Set<() => void>();
const EMPTY_REFERENCES: readonly ConversationSelectionReference[] = [];

function notifyScopeListeners(): void {
  // setConversationSelectionReferenceScope 会在 React 的 setState updater（渲染阶段）里被调用；
  // 同步通知订阅者会在渲染别的组件时触发它们的更新，必须推迟到微任务。
  queueMicrotask(() => {
    for (const listener of scopeListeners) listener();
  });
}

/** 订阅任一引用作用域的变化（composer 删除 chip、正文标记编辑/删除、发送清空都会触发）。 */
export function subscribeConversationSelectionReferenceScopes(
  listener: () => void,
): () => void {
  scopeListeners.add(listener);
  return () => {
    scopeListeners.delete(listener);
  };
}

function referenceScopeKey(
  sessionId: string | null,
  workspaceKey: string,
  draftScopeKey?: string,
): string {
  return `${workspaceKey}\0${sessionId ?? (draftScopeKey ? `__draft__:${draftScopeKey}` : "__draft__")}`;
}

export function getConversationSelectionReferenceScope(
  sessionId: string | null,
  workspaceKey: string,
  draftScopeKey?: string,
): readonly ConversationSelectionReference[] {
  const key = referenceScopeKey(sessionId, workspaceKey, draftScopeKey);
  const cached = referencesByScope.get(key);
  if (cached) return cached;

  // Keep unsent selections across refreshes in this tab only. Saved badges
  // are transient and the server holds the submitted message itself.
  let references = EMPTY_REFERENCES;
  try {
    const stored = sessionStorage.getItem("hutian:selections:v1:" + key);
    if (stored) {
      const entries: unknown = JSON.parse(stored);
      if (
        Array.isArray(entries) &&
        entries.every(
          (item) =>
            item &&
            item.sourceSessionId === sessionId &&
            typeof item.id === "string" &&
            typeof item.sourceRowId === "string" &&
            typeof item.text === "string" &&
            item.text.length <= CONVERSATION_SELECTION_MAX_TEXT_LENGTH &&
            (!item.comment || typeof item.comment === "string") &&
            (!item.sourceLabel || typeof item.sourceLabel === "string") &&
            (!item.senderName || typeof item.senderName === "string") &&
            (!item.anchor ||
              (Number.isInteger(item.anchor.regionIndex) &&
                Number.isInteger(item.anchor.start) &&
                Number.isInteger(item.anchor.end))),
        )
      )
        references = entries;
    }
  } catch {
    /* Storage may be unavailable. */
  }
  referencesByScope.set(key, references);
  return references;
}

export function setConversationSelectionReferenceScope(
  sessionId: string | null,
  workspaceKey: string,
  references: readonly ConversationSelectionReference[],
  draftScopeKey?: string,
): void {
  const key = referenceScopeKey(sessionId, workspaceKey, draftScopeKey);
  referencesByScope.set(key, references.length ? references : EMPTY_REFERENCES);
  try {
    const storageKey = "hutian:selections:v1:" + key;
    if (references.length)
      sessionStorage.setItem(storageKey, JSON.stringify(references));
    else sessionStorage.removeItem(storageKey);
  } catch {
    /* In-memory drafts remain available. */
  }
  notifyScopeListeners();
}

export function createConversationSelectionReference(
  input: Omit<MessageSelectionReference, "id">,
): ConversationSelectionReference {
  return { ...input, id: crypto.randomUUID() };
}

export function getConversationSelectionDedupeKey(
  reference: ConversationSelectionReference,
): string {
  return [
    reference.sourceSessionId,
    reference.sourceRowId,
    reference.contentType,
    reference.anchor?.start,
    reference.anchor?.end,
    reference.anchor?.regionIndex,
    reference.text,
  ].join("\0");
}

export function appendConversationSelectionReference(
  current: readonly ConversationSelectionReference[],
  reference: ConversationSelectionReference,
): ConversationSelectionAppendResult {
  if (reference.text.length > CONVERSATION_SELECTION_MAX_TEXT_LENGTH) {
    return { ok: false, reason: "single" };
  }
  const key = getConversationSelectionDedupeKey(reference);
  const existingIndex = current.findIndex(
    (item) => getConversationSelectionDedupeKey(item) === key,
  );
  if (existingIndex >= 0) {
    // 对已注释的同一段再次写评论时更新原条目，不能被去重静默吞掉；不带评论的重复注释不覆盖已有评论。
    const existing = current[existingIndex];
    if (
      !reference.comment ||
      !existing ||
      existing.comment === reference.comment
    ) {
      return { ok: true, references: current, duplicate: true };
    }
    const references = current.map((item, index) =>
      index === existingIndex ? { ...item, comment: reference.comment } : item,
    );
    return { ok: true, references, duplicate: true };
  }
  const totalLength = current.reduce((sum, item) => sum + item.text.length, 0);
  if (
    totalLength + reference.text.length >
    CONVERSATION_SELECTION_MAX_TOTAL_LENGTH
  ) {
    return { ok: false, reason: "total" };
  }
  return { ok: true, references: [...current, reference], duplicate: false };
}

/** 修改作用域内一条注释的评论；空评论表示回到“只保留原文”，不会删除这条注释。 */
export function updateConversationSelectionCommentInScope(
  sessionId: string | null,
  workspaceKey: string,
  id: string,
  comment: string,
  draftScopeKey?: string,
): void {
  const current = getConversationSelectionReferenceScope(
    sessionId,
    workspaceKey,
    draftScopeKey,
  );
  const trimmed = comment.trim();
  let changed = false;
  const next = current.map((reference) => {
    if (reference.id !== id || (reference.comment ?? "") === trimmed)
      return reference;
    changed = true;
    const edited = { ...reference };
    if (trimmed) edited.comment = trimmed;
    else delete edited.comment;
    return edited;
  });
  if (changed)
    setConversationSelectionReferenceScope(
      sessionId,
      workspaceKey,
      next,
      draftScopeKey,
    );
}

export interface RemovedConversationSelectionReference {
  reference: ConversationSelectionReference;
  index: number;
}

/** 从作用域删除一条注释，返回原位置供撤销；composer chip 与正文标记共用，保证两边同一份数据。 */
export function removeConversationSelectionReferenceFromScope(
  sessionId: string | null,
  workspaceKey: string,
  id: string,
  draftScopeKey?: string,
): RemovedConversationSelectionReference | null {
  const current = getConversationSelectionReferenceScope(
    sessionId,
    workspaceKey,
    draftScopeKey,
  );
  const index = current.findIndex((reference) => reference.id === id);
  const reference = current[index];
  if (index < 0 || !reference) return null;
  setConversationSelectionReferenceScope(
    sessionId,
    workspaceKey,
    current.filter((item) => item.id !== id),
    draftScopeKey,
  );
  return { reference, index };
}

/**
 * 撤销删除：放回原位置，其余编号随之恢复。撤销窗口内用户可能又加了注释，
 * 仍按追加规则校验条数与总长，超限时放弃撤销而不是挤掉别的注释。
 */
export function restoreConversationSelectionReferenceInScope(
  sessionId: string | null,
  workspaceKey: string,
  removed: RemovedConversationSelectionReference,
  draftScopeKey?: string,
): boolean {
  const current = getConversationSelectionReferenceScope(
    sessionId,
    workspaceKey,
    draftScopeKey,
  );
  const appended = appendConversationSelectionReference(
    current,
    removed.reference,
  );
  if (!appended.ok) return false;
  if (appended.duplicate) return true;
  const next = [...current];
  next.splice(Math.min(removed.index, next.length), 0, removed.reference);
  setConversationSelectionReferenceScope(
    sessionId,
    workspaceKey,
    next,
    draftScopeKey,
  );
  return true;
}

/** 消息发出后记下这批注释，正文里改画中性灰的“已发送”标记。 */
export function recordSentConversationSelections(
  sessionId: string,
  workspaceKey: string,
  references: readonly ConversationSelectionReference[],
): void {
  const anchored = references.filter((reference) => reference.anchor);
  if (anchored.length === 0) return;
  const key = referenceScopeKey(sessionId, workspaceKey);
  const sentIds = new Set(anchored.map((reference) => reference.id));
  const previous = (sentReferencesByScope.get(key) ?? []).filter(
    (reference) => !sentIds.has(reference.id),
  );
  sentReferencesByScope.set(
    key,
    [...previous, ...anchored].slice(-SENT_REFERENCES_MAX),
  );
  notifyScopeListeners();
}

export function getSentConversationSelections(
  sessionId: string,
  workspaceKey: string,
): readonly ConversationSelectionReference[] {
  return (
    sentReferencesByScope.get(referenceScopeKey(sessionId, workspaceKey)) ??
    EMPTY_REFERENCES
  );
}

interface ConversationSelectionEditEventDetail {
  /** 同一会话分屏时多个时间线都在监听，第一个打开浮层的置 true，其余跳过。 */
  handled?: boolean;
  sessionId: string;
  workspaceKey: string;
  id: string;
  /** 正文标记不可见（行未挂载、锚点失效）时，编辑浮层退回指向这个位置。 */
  fallback: { center: number; top: number; bottom: number };
}

/** composer 注释列表点铅笔/“添加评论”：请求时间线在正文编号处打开编辑浮层。 */
export function dispatchConversationSelectionEdit(
  detail: ConversationSelectionEditEventDetail,
): void {
  window.dispatchEvent(new CustomEvent(EDIT_EVENT, { detail }));
}

export function subscribeConversationSelectionEdit(
  listener: (detail: ConversationSelectionEditEventDetail) => void,
): () => void {
  const handle = (event: Event) => {
    if (event instanceof CustomEvent)
      listener(event.detail as ConversationSelectionEditEventDetail);
  };
  window.addEventListener(EDIT_EVENT, handle);
  return () => window.removeEventListener(EDIT_EVENT, handle);
}

let hoveredAnnotationId: string | null = null;
const hoverListeners = new Set<(id: string | null) => void>();

/** 列表行与正文气泡互相高亮：任一侧悬停都写同一个 id。 */
export function setHoveredConversationAnnotation(id: string | null): void {
  if (hoveredAnnotationId === id) return;
  hoveredAnnotationId = id;
  for (const listener of hoverListeners) listener(id);
}

export function subscribeHoveredConversationAnnotation(
  listener: (id: string | null) => void,
): () => void {
  hoverListeners.add(listener);
  listener(hoveredAnnotationId);
  return () => {
    hoverListeners.delete(listener);
  };
}
