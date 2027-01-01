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
        "保存选中项的 ID，全选不会包含未来新增选项。",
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
      "名单可滚动，也能按姓名或分工搜索。搜「视觉设计」后点「全选搜索结果」，其他已选成员会保留。",
      "点「仅看已选」核对名单。「取消当前结果选择」只移除当前匹配项，「清空选择」会移除所有已选成员。",
      "选择即时更新，点「完成」收起名单。组件不调用业务 API，写入授权由调用方处理。",
    ],
  ),
  order: 29,
};
