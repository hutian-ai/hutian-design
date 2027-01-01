import { prop, ui } from "../../model";

export default {
  ...ui(
    "connection-canvas",
    "Connection Canvas 连线画布",
    "连接两列卡片的指定端口。拖动标题调整位置，拖线或点选目标修改示例中的连接。",
    "ConnectionCanvas, ConnectionPort",
    `<div style={{ height: 420 }}>
  <ConnectionCanvas
    sceneKey="example"
    left={[<div key="a" className="relative">
      来源<ConnectionPort id="a" side="right" label="从来源连线" />
    </div>]}
    right={[<div key="b" data-connection-target="b" className="relative">
      目标<ConnectionPort id="b" side="left" label="连接到目标" />
    </div>]}
    links={[{ source: "a", target: "b", state: "active" }]}
    onConnect={(from, to) => console.log(from, to)}
  />
</div>`,
    [
      prop("sceneKey", "string", "更换场景时重置位置和视角。"),
      prop(
        "left / right",
        "ReactNode[]",
        "卡片容器提供明确的高度，内部按各列内容居中排布。",
      ),
      prop("links", "ConnectionLink[]", "传入起止端口 ID 和连线状态。"),
      prop(
        "onConnect",
        "(from, to) => void",
        "拖线完成后交给应用预览，应用负责保存和授权。",
      ),
      prop(
        "onDropEmpty",
        "(from) => void",
        "从来源端口拖至空白处或点击该端口时调用。",
      ),
      prop(
        "disabled",
        "boolean",
        "停止建立新连线。卡片内的独立按钮由调用方控制。",
        "false",
      ),
    ],
    [
      "ConnectionPort 放在相对定位的行内。左列来源使用 side=right，右列目标使用 side=left。端口 ID 在当前画布唯一，目标行加同值的 data-connection-target 可整行接收。",
      "拖动连线或点选目标设备，比较原连接和待应用的连接。取消可恢复原连接。",
      "标题加 connection-drag，标题内的交互区加 nodrag。窄窗口改为上下排列，应同时保留可点选的操作和文字状态。",
      "连线状态有 active、pending、removed、offline 和 muted。确认前保留生效值，按需显示变更。",
    ],
  ),
  order: 23.6,
};
