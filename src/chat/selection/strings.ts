// Adapted for Hutian from zai-org/ZCode 82a618d (Apache-2.0). See THIRD_PARTY_NOTICES.md.
const labels: Record<string, string> = {
  "chat.selections.addToTask": "添加到对话",
  "chat.selections.askInSideChat": "在侧边聊天中提问",
  "chat.selections.comment": "添加注释",
  "chat.selections.commentPlaceholder": "写下对这段原文的想法…",
  "chat.selections.commentHint": "留空只引用原文 · Shift + ↵ 换行",
  "chat.selections.commentSave": "添加注释",
  "chat.selections.commentAddTitle": "添加注释",
  "chat.selections.commentEditTitle": "编辑注释",
  "chat.selections.commentEditHint": "清空注释后，仍会保留原文。",
  "chat.selections.commentEditSave": "保存",
  "chat.selections.commentDelete": "移除引用",
  "chat.selections.commentAdd": "添加注释",
  "chat.selections.commentDeleted": "已移除引用",
  "chat.selections.commentUndo": "撤销",
  "chat.selections.sentTitle": "已随消息发送",
  "chat.selections.sideBlocked": "请先处理辅助对话中的待处理请求。",
  "chat.selections.limit.single": "单条注释原文最多 8,000 个字符。",
  "chat.selections.limit.total": "注释原文总计最多 16,000 个字符。",
  "common.cancel": "取消",
};
const strings = {
  intl: { formatMessage: ({ id }: { id: string }) => labels[id] ?? id },
  locale: "zh-CN",
};
export function useSelectionStrings() {
  return strings;
}
