import { ui, prop } from "../../model";

export default {
  ...ui(
    "label",
    "Label 标签",
    "为输入提供始终可见、可以点击的名称。",
    "Label",
    '<Label htmlFor="name">名称</Label>\n<Input id="name" />',
    [prop("htmlFor", "string", "指向真实输入元素的 id。")],
    [
      "点击「文档名称」将焦点移入输入框。修改后可按 Enter 保存，空白名称无法提交。",
    ],
  ),
  order: 3,
};
