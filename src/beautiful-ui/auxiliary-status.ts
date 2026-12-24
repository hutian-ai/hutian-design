import type { ToolStep } from "./tool-chips.js";

/** Shared by the inline branch, assignment diagram and call history. */
export function auxiliaryStatus(step: ToolStep): {
  label: string;
  tone?: "success" | "review" | "input" | "error";
  note?: string;
  badge?: string;
} {
  if (!step.auxiliary || step.status === "running")
    return { label: step.statusLabel };
  if (step.status === "failed") return { label: "调用失败", tone: "error" };
  if (step.status !== "complete")
    return { label: step.statusLabel, tone: "review" };
  const receipt = step.auxiliary.receipt;
  if (!receipt) return { label: "回执不完整", tone: "review" };
  const outcome = receipt.outcome;
  switch (outcome?.kind) {
    case "needsInput":
      return {
        label: "需补充资料",
        tone: "input",
        note: outcome.fields.join("、"),
      };
    case "undisclosed": {
      const badge = outcome.fields.length + " 项未披露";
      return {
        label: "已完成 · " + badge,
        badge,
        tone: "success",
        note: "原文未披露 · " + outcome.fields.join("、"),
      };
    }
    case "review":
      return {
        label: "待核对",
        tone: "review",
        note: outcome.fields.join("、"),
      };
    case "complete":
      return { label: "已完成", tone: "success" };
    default:
      return { label: "已返回 · 未记录复核", badge: "未记录复核" };
  }
}
