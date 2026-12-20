import { ui } from "../../model";

export default {
  ...ui(
    "breadcrumb",
    "Breadcrumb 面包屑",
    "表达对象的真实页面层级，避免重复返回导航。",
    "Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage",
    '<Breadcrumb><BreadcrumbList>\n  <BreadcrumbItem><BreadcrumbLink href="#/introduction">文档</BreadcrumbLink></BreadcrumbItem>\n  <BreadcrumbSeparator />\n  <BreadcrumbItem><BreadcrumbPage>组件</BreadcrumbPage></BreadcrumbItem>\n</BreadcrumbList>',
  ),
  order: 22,
  notes: [
    "完整页面的层级统一放在应用顶部，正文不重复面包屑或同目的返回箭头。",
    "父级可点击；当前页用真实名称及 BreadcrumbPage，不跳转到自身。面包屑表达归属，不表达访问历史。",
    "跨栏目返回须说明去向，例如“返回任务详情”；窄屏分栏页面可保留“返回目录”。",
    "窄屏保留直接父级与当前页，长名称可截断，但须保留完整可访问名称和正文标题。",
    "消费应用负责恢复列表筛选、日期与选中对象，并为所有离开入口保留未保存保护。",
  ],
};
