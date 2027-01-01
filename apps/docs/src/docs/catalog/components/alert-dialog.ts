import { ui, prop } from "../../model";

export default {
  ...ui(
    "alert-dialog",
    "Alert Dialog 危险确认",
    "提交前说明影响范围，明确区分取消与继续。",
    "AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction",
    '<AlertDialog>\n  <AlertDialogTrigger asChild><Button variant="outline">移除示例</Button></AlertDialogTrigger>\n  <AlertDialogContent>\n    <AlertDialogHeader><AlertDialogTitle>移除示例？</AlertDialogTitle>\n      <AlertDialogDescription>此演示只改变本页状态。</AlertDialogDescription></AlertDialogHeader>\n    <AlertDialogFooter><AlertDialogCancel>取消</AlertDialogCancel><AlertDialogAction>移除</AlertDialogAction></AlertDialogFooter>\n  </AlertDialogContent>\n</AlertDialog>',
    [
      prop(
        "open / onOpenChange",
        "boolean / callback",
        "确认对话框的可见状态。",
      ),
    ],
    [
      "点「移除」后先确认影响范围。按 Esc 或点「取消」会保留书签，确认移除只影响本页的个人书签。",
      "提示消失前可以直接撤销。提示消失后，原位置仍有「撤销」按钮可恢复书签。",
    ],
  ),
  order: 14,
};
