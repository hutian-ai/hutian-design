import { ui, prop } from "../../model";
export default {
  ...ui(
    "multi-select",
    "Multi Select 搜索多选",
    "适用于多人名单、授权与筛选，避免横向平铺复选框。",
    "MultiSelect",
    '<MultiSelect label="选择成员" options={options} value={selected} onChange={setSelected} />',
    [
      prop("options", "MultiSelectOption[]", "稳定 ID、名称、说明与禁用状态。"),
      prop(
        "value / onChange",
        "string[] / callback",
        "保存明确 ID；全选不会包含未来新增选项。",
      ),
      prop(
        "maxSelected / canSelect",
        "number / callback",
        "数量上限及消费方选择约束，同时用于单项与批量选择。",
      ),
      prop(
        "emptyLabel / description",
        "string",
        "由消费方解释空选择与授权边界。",
      ),
    ],
    [
      "支持名称/说明搜索、仅看已选、全选搜索结果和清空；名单限高滚动。",
      "组件不调用业务 API。浏览过滤与写入授权由消费方分别处理。",
    ],
  ),
  order: 29,
};
