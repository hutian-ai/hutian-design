import { chat, basic } from "../../model";

export default {
  ...chat(
    "attachments",
    "Attachment 聊天附件",
    "点输入框左下角的加号或直接拖入文件。点图片可放大预览，点右上角的叉号移除。",
    "src/assistant-ui/elements/attachment.aui.tsx",
    'import { ComposerAddAttachment, ComposerAttachments } from "@hutian-ai/design/assistant-ui/elements/attachment.aui";\n\n<ComposerAttachments />\n<ComposerAddAttachment />',
    basic,
    [
      "本页文件仅保留在浏览器内，不向 Hutian 上传。生产上传与资源授权由应用提供。",
    ],
  ),
  order: 4,
};
