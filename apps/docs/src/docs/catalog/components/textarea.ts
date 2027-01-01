import { ui, prop } from "../../model";

export default {
  ...ui(
    "textarea",
    "Textarea 多行输入",
    "用于说明、提示和 Markdown 源码等连续文字。",
    "Textarea",
    '<Textarea aria-label="说明" placeholder="补充说明" />',
    [
      prop(
        "value / onChange",
        "string / ChangeEventHandler",
        "由调用方保存输入。",
      ),
      prop("rows", "number", "原生输入区域的行数。"),
    ],
    [
      "编辑「入馆提醒」时，回车可换行，字符数随输入更新。",
      "点「保存草稿」后再改一句，点「还原」可回到刚保存的版本。草稿只保留在本页。",
    ],
  ),
  order: 2,
};
