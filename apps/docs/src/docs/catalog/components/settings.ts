import { ui, prop } from "../../model";

export default {
  ...ui(
    "settings",
    "Settings 设置分组",
    "同一类设置共用标题和卡片。较长的选项可以换到说明下方。",
    "SettingsSection, SettingsCard, SettingsRow, SettingsSlider",
    '<SettingsSection title="消息">\n  <SettingsCard>\n    <SettingsRow title="提醒" htmlFor="alert">\n      <Switch id="alert" />\n    </SettingsRow>\n  </SettingsCard>\n</SettingsSection>',
    [
      prop("title / hint", "ReactNode", "标题和可选的操作说明。"),
      prop("action", "ReactNode", "分区级操作，显示在标题旁。"),
      prop("lead", "ReactNode", "设置行开头的图标。"),
      prop("htmlFor", "string", "让行标题关联到指定控件。"),
      prop("wrap", "boolean", "空间不足时让行尾控件换行。", "false"),
      prop("label / valueText", "string", "滑块的名称和带单位的朗读值。"),
      prop("min / max / step", "number", "滑块的上下限和步长，默认步长为 1。"),
      prop(
        "value / onValueChange",
        "number / (value: number) => void",
        "滑块当前数值和更新函数。",
      ),
    ],
    [
      "拖动「提示音量」后切到「仅横幅」，音量行随即收起。切回「横幅和声音」会保留刚才的音量。",
      "关闭「桌面提醒」会收起整组提醒选项。示例只更新本页的设置和静音提示。",
    ],
  ),
  order: 4.5,
};
