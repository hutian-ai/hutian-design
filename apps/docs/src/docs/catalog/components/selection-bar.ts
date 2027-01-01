import { ui, prop } from "../../model";

export default {
  ...ui(
    "selection-bar",
    "Selection Bar 批量操作栏",
    "以三态全选、选择数量和操作插槽组织列表批量处理。",
    "SelectionBar",
    '<SelectionBar selectedCount={1} totalCount={3} onSelectAll={(selected) => console.log(selected)} onClear={() => console.log("clear")}><Button>标为已处理</Button></SelectionBar>',
    [
      prop(
        "selectedCount / totalCount",
        "number",
        "当前选择数量与当前列表可选数量。",
      ),
      prop(
        "onSelectAll / onClear",
        "callback",
        "由消费方更新选择集合；组件不读取业务数据。",
      ),
      prop(
        "mode",
        "{ active: boolean, onEnter: () => void }",
        "紧凑目录传入受控多选模式。清空勾选后保留取消入口。",
      ),
      prop("children", "ReactNode", "有选中项时显示的批量操作。"),
      prop("description", "ReactNode", "说明选择范围或操作限制。"),
      prop(
        "disabled",
        "boolean",
        "提交中禁用全选与取消；操作插槽自行传入 disabled。",
      ),
    ],
    [
      "点通知查看详情。点「多选」后，头像原位换成复选框，点整行只会勾选或取消勾选。",
      "「全选」只选中当前列表。取消其中一项，全选框会显示横线。",
      "多选时可用上下方向键切换复选框，空格切换勾选，⌘A 或 Ctrl+A 全选。按 Esc 退出多选。",
      "点「标为已处理」后可在提示中撤销。业务权限、部分失败和撤销由调用方处理。",
    ],
  ),
  order: 26,
};
