import { ui, prop } from "../../model";

export default {
  ...ui(
    "alert",
    "Alert 区域反馈",
    "持续呈现需要理解或处理的问题，不用短暂 toast 掩盖错误。",
    "Alert, AlertTitle, AlertDescription",
    '<Alert variant="destructive">\n  <AlertTitle>保存未确认</AlertTitle>\n  <AlertDescription>请保留输入，核对原操作后重试。</AlertDescription>\n</Alert>',
    [
      prop(
        "variant",
        "default | destructive",
        "普通提示与错误反馈。",
        "default",
      ),
    ],
    [
      "点「核对结果」模拟查询上次保存记录，原处会显示第 3 版已保存。点「重新演示」回到网络中断时的提示。",
    ],
  ),
  order: 29,
};
