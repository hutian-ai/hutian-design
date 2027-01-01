import { ui } from "../../model";

export default {
  ...ui(
    "input-group",
    "Input Group 输入组合",
    "将输入、图标、前后缀和操作组织为同一输入区域。",
    "InputGroup, InputGroupAddon, InputGroupInput",
    '<InputGroup>\n  <InputGroupAddon>https://</InputGroupAddon>\n  <InputGroupInput aria-label="地址" placeholder="example.com" />\n</InputGroup>',
    undefined,
    [
      "输入「地图」可筛出两个展厅的链接，点搜索框末尾的清除按钮可恢复完整列表。",
      "改写网址后点复制图标，剪贴板里的地址会带上协议前缀。网址为空时无法复制。",
    ],
  ),
  order: 5,
};
