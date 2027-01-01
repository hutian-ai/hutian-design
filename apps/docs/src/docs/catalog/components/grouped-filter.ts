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
      "打开「按成员筛选」，勾选整个策展组，再展开分组取消一名成员。列表只保留选中成员的资料。",
      "「清除筛选」恢复全部资料。空选择的含义由调用方决定，在授权场景中可以表示尚未授权。组件不访问业务接口。",
      "SearchSelect 支持搜索和单选。设为 disabled 的选项仍然可见，标签中可注明停用原因。",
    ],
  ),
  order: 27,
};
