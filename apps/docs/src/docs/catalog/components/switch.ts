import { ui, prop } from "../../model";

export default {
  ...ui(
    "switch",
    "Switch 开关",
    "切换明确的布尔偏好，保存状态由调用方确认。",
    "Switch",
    '<Switch aria-label="显示补充信息" defaultChecked />',
    [
      prop(
        "checked / onCheckedChange",
        "boolean / (checked: boolean) => void",
        "开关的受控状态。",
      ),
      prop("disabled", "boolean", "当前不能修改。"),
    ],
    [
      "关掉「显示消息内容」，预览改为「收到一条新消息」。再打开即可看到发送人和消息摘要。",
      "开关获得焦点时可按空格切换。「显示群名」由工作区统一开启，无法在本页更改。",
    ],
  ),
  order: 8,
};
