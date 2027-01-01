import { ui, basic } from "../../model";

export default {
  ...ui(
    "table",
    "Table 表格",
    "连续扫描结构化内容，用行分隔组织信息。",
    "Table, TableHeader, TableRow, TableHead, TableBody, TableCell",
    "<Table>\n  <TableHeader><TableRow><TableHead>组件</TableHead><TableHead>职责</TableHead></TableRow></TableHeader>\n  <TableBody><TableRow><TableCell>Button</TableCell><TableCell>用户操作</TableCell></TableRow></TableBody>\n</Table>",
    basic,
    ["点表头的「名额」切换升序和降序。箭头指示当前顺序，总名额保持不变。"],
  ),
  order: 24,
};
