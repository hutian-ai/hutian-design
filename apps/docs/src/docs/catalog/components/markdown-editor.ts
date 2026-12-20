import { ui, prop } from "../../model";
export default {
  ...ui(
    "markdown-editor",
    "Markdown Editor 文档编辑器",
    "可视编辑与 Markdown 源码切换，正文统一使用 Markdown。",
    "MarkdownEditor",
    '<MarkdownEditor id="body" value={content} onChange={setContent} onValidationChange={setError} />',
    [
      prop(
        "value / onChange",
        "string / callback",
        "单一 Markdown 正文，不在初始化或切换模式时改写原文。",
      ),
      prop(
        "onValidationChange",
        "(error: string | null) => void",
        "无法无损保存时报告错误；调用方须禁止保存。",
      ),
      prop("disabled / readOnly", "boolean", "保存期间禁用或只读。"),
      prop(
        "maxLength",
        "number",
        "源码输入上限及字数提示；调用方同时校验最终保存长度。",
        "60000",
      ),
    ],
    [
      "复用旧 Hutian 的 Tiptap 3.31.3 编辑与转换实现。",
      "包含暂不支持的图片、HTML、脚注等内容时自动保留源码编辑，避免转换丢失。",
      "保存、权限、版本冲突和离开页面保护由业务应用负责。",
    ],
  ),
  order: 28,
};
