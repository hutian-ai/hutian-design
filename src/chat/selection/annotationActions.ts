// Adapted for Hutian from zai-org/ZCode 82a618d (Apache-2.0). See THIRD_PARTY_NOTICES.md.
import { useSyncExternalStore } from "react";
import { toast } from "sonner";
import {
  getConversationSelectionReferenceScope,
  getSentConversationSelections,
  removeConversationSelectionReferenceFromScope,
  restoreConversationSelectionReferenceInScope,
  subscribeConversationSelectionReferenceScopes,
} from "./conversationSelectionReference.js";

/** 撤销窗口：删除后 6 秒内可撤销，其余编号自动补位、撤销后恢复。 */
export const ANNOTATION_UNDO_MS = 6000;

/**
 * 删除整条注释并给出撤销入口。正文编辑浮层与 composer 注释列表共用，
 * 两处都直接写作用域存储，chip 与正文标记经订阅保持同一份数据。
 */
export function deleteConversationAnnotationWithUndo(options: {
  sessionId: string | null;
  workspaceKey: string;
  draftScopeKey?: string;
  id: string;
  formatMessage: (id: string) => string;
}): void {
  const { sessionId, workspaceKey, draftScopeKey, id, formatMessage } = options;
  const removed = removeConversationSelectionReferenceFromScope(
    sessionId,
    workspaceKey,
    id,
    draftScopeKey,
  );
  if (!removed) return;
  toast(formatMessage("chat.selections.commentDeleted"), {
    duration: ANNOTATION_UNDO_MS,
    action: {
      label: formatMessage("chat.selections.commentUndo"),

      onClick: () => {
        if (
          !restoreConversationSelectionReferenceInScope(
            sessionId,
            workspaceKey,
            removed,
            draftScopeKey,
          )
        ) {
          // 注释不再限制条数，撤销恢复只会因原文总长超限失败（删除后又加了别的注释）。
          toast(formatMessage("chat.selections.limit.total"), {});
        }
      },
    },
  });
}

/** 时间线读取主 composer 作用域里的注释与已发送注释；存储里的数组引用稳定，可直接做快照。 */
export function useConversationAnnotationScope(
  sessionId: string,
  workspaceKey: string,
) {
  const references = useSyncExternalStore(
    subscribeConversationSelectionReferenceScopes,
    () => getConversationSelectionReferenceScope(sessionId, workspaceKey),
  );
  const sent = useSyncExternalStore(
    subscribeConversationSelectionReferenceScopes,
    () => getSentConversationSelections(sessionId, workspaceKey),
  );
  return { references, sent };
}
