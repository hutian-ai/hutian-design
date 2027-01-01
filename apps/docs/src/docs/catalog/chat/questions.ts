import { chat, prop } from "../../model";

export default {
  ...chat(
    "questions",
    "Question 结构化问答",
    "待答卡片固定在输入框上方。试试逐题填写、切换组别或收起卡片。每组单独提交，示例只在本页生效。",
    "src/chat/execution.tsx",
    '// 由应用提供到 interaction.form\n{\n  mode: "form",\n  message: "选择本轮范围",\n  requestedSchema: {\n    type: "object", required: ["scope"],\n    properties: { scope: { type: "string", enum: ["基础 UI", "Chat UI"] } }\n  }\n}',
    [
      prop(
        "form.requestedSchema",
        "Record<string, unknown>",
        "支持 string、number、integer、boolean 字段。oneOf 单选显示 title，提交原始 const。noteFor 指向对应题目，选择 customValue 时填写其他回答，普通选项可按需补充说明。",
      ),
      prop(
        "interaction.summaryOptions",
        "string[]",
        "从原题提取的选项，用于查找已确认的回答。送达结果未知时保留原选项和提示。",
      ),
      prop(
        "interaction.receiptLabel",
        "string",
        "按原请求的送达结果展示只读回执。展开查看原题和已确认的回答。拒绝回答和选择否定选项分别记录。",
      ),
      prop(
        "interaction.selectedOptionIndex",
        "number",
        "已确认选择在 summaryOptions 中的下标，从 0 开始。「你的回答」与已选文字并排显示，点击整行核对完整问答。无法核实或涉及保密字段时省略。",
      ),
      prop(
        "interaction.questionItems",
        "{ title: string, answer?: string }[]",
        "多题共用一份表单时，用各题标题替代自动拼接的组标题。requireAnswers 为 true 时按题翻页，noteFor 关联的补充说明与原题同页。回执按原题号排列，只展示已确认的公开选项名称。",
      ),
      prop("form.mode", "string", "form 或外部 url 授权流程。"),
    ],
    ["逐组完成提问，检查选择和补充内容。取消、填写和确认应有清楚的区别。"],
  ),
  order: 10,
};
