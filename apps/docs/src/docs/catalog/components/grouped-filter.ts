import { ui, prop } from "../../model";
export default {
  ...ui(
    "grouped-filter",
    "Grouped Filter 分组筛选",
    "搜索具体选项，或一次选择整个分组。",
    "GroupedFilter",
    '<GroupedFilter groups={groups} value={value} onChange={setValue} label="归属筛选" />',
    [
      prop("groups", "FilterGroup[]", "稳定分组值、名称与可搜索选项。"),
      prop(
        "value / onChange",
        "GroupedFilterValue / callback",
        "groups 保留整组语义，items 保存具体选项。",
      ),
      prop(
        "label / disabled",
        "string / boolean",
        "触发器文字与提交中的禁用状态。",
      ),
    ],
    [
      "空选择的含义由消费方定义：浏览可表示全部，写入授权可表示尚未授权。组件不访问业务接口。",
      "SearchSelect 提供可搜索单选，设置选项的 disabled 可保留不可用项并阻止选中。请在标签中标明原因。",
    ],
  ),
  order: 27,
};
