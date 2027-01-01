import { ui, prop } from "../../model";

export default {
  ...ui(
    "file-upload",
    "File Upload 文件选择",
    "使用 Dice UI 的可访问文件选择与拖放入口。",
    "FileUpload, FileUploadDropzone, FileUploadTrigger",
    "<FileUpload value={files} onValueChange={setFiles} multiple>\n  <FileUploadDropzone>拖放文件到此处</FileUploadDropzone>\n  <FileUploadTrigger asChild><Button>选择文件</Button></FileUploadTrigger>\n</FileUpload>",
    [
      prop(
        "value / onValueChange",
        "File[] / (files: File[]) => void",
        "本地文件列表，不代表上传已完成。",
      ),
      prop(
        "accept / multiple",
        "string / boolean",
        "原生文件类型过滤与数量模式。",
      ),
    ],
    [
      "拖入文件或点「选择文件」一次选多份资料。点文件名右侧的叉号可单独移除，文件计数随之更新。",
      "示例只在当前页面保留所选文件。上传、存储和权限由应用提供，选好文件后仍需等待服务端确认保存。",
    ],
  ),
  order: 12,
};
