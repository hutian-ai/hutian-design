import { ui, basic } from "../../model";

export default {
  ...ui(
    "card",
    "Card 卡片",
    "组织少量具有独立语义的内容，不为每段文字套卡片。",
    "Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter",
    "<Card>\n  <CardHeader><CardTitle>设计资料</CardTitle><CardDescription>统一的视觉与交互约定。</CardDescription></CardHeader>\n  <CardContent>正文与相关内容。</CardContent>\n</Card>",
    basic,
    [
      "点右上角的书签收藏手册，再点取消收藏。「阅读设计原则」会打开本站的设计原则页。",
    ],
  ),
  order: 26,
};
