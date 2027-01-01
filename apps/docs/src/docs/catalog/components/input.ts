import { ui, prop } from "../../model";

export default {
  ...ui(
    "input",
    "Input 输入框",
    "单行文本输入，覆盖普通、只读、禁用与错误状态。",
    "Input",
    '<Input aria-label="名称" placeholder="输入名称" />',
    [
      prop(
        "value / onChange",
        "string / ChangeEventHandler",
        "受控输入及变更事件。",
      ),
      prop("aria-invalid", "boolean", "与字段错误共同表达校验结果。"),
      prop("disabled / readOnly", "boolean", "区分暂不可编辑与只读内容。"),
    ],
    [
      "改写活动名称后，按回车或点「完成」保留新名称。按 Esc 恢复上次确认的名称。",
      "清空名称会显示错误。展开「活动信息」后可复制只读的活动编号，公开链接暂不可用。",
    ],
  ),
  order: 1,
};
