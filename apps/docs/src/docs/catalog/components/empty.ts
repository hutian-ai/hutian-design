import { ui, basic } from "../../model";

export default {
  ...ui(
    "empty",
    "Empty 空状态",
    "说明为什么为空，以及下一步可以执行的真实动作。",
    "Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent",
    "<Empty>\n  <EmptyHeader><EmptyTitle>还没有资料</EmptyTitle><EmptyDescription>添加第一份可引用的资料。</EmptyDescription></EmptyHeader>\n  <EmptyContent><Button>添加资料</Button></EmptyContent>\n</Empty>",
    basic,
    [
      "点「添加资料」选择本地文件，空状态会切换为文件列表。移除最后一份文件后会再次显示空状态。",
    ],
  ),
  order: 34,
};
