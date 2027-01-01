import { chat, prop } from "../../model";

export default {
  ...chat(
    "tools",
    "Tool 工具过程",
    "点开各步查看工具返回的结果。切换右上角的状态，可对比未完成、无匹配和回执缺失。",
    "src/beautiful-ui/tool-chips.tsx",
    'import ToolChips from "@hutian-ai/design/beautiful-ui/tool-chips";\n\n<ToolChips steps={steps} />',
    [
      prop(
        "steps",
        "ToolStep[]",
        "稳定调用 id、摘要、状态和详情；detail 为 null 时仅显示摘要，不提供空展开入口。普通完成及正常空结果均用 complete，完成时不额外提示结果；neutral 用于取消等需保留文字的中性状态。语义由消费方判断。",
      ),
      prop(
        "steps[].hideChipWhenOpen",
        "boolean",
        "终端展开后隐藏行内摘要，完整命令与输出直接放在同一层详情。",
      ),
      prop(
        "steps[].kind",
        "ToolStep kind",
        "消费方根据原生事件声明动作类型，用于聚合计数；未提供按通用工具处理。",
      ),
      prop(
        "groupLabel",
        "string",
        "可覆盖自动聚合标题；默认多个步骤按类型计数。进行中、失败与未知默认展开，手动折叠优先。",
      ),
      prop(
        "inProgress",
        "boolean",
        "当前执行片段尚未结束；两次调用之间保持展开，避免反复收起。",
        "false",
      ),
    ],
    ["切换工具状态，再展开某一步。没有匹配内容、执行失败和缺少回执分别呈现。"],
  ),
  order: 6,
};
