import { ui, prop } from "../../model";

export default {
  ...ui(
    "calendar",
    "Calendar 日期选择",
    "翻月查看日程，用圆形高亮识别选中的日期。点今天可回到当前月份。",
    "Calendar",
    '<Calendar mode="single" selected={date} onSelect={setDate} />',
    [
      prop("mode", "single | multiple | range", "日期选择模式。"),
      prop(
        "selected / onSelect",
        "Date | Date[] | DateRange / callback",
        "取决于所选模式。",
      ),
      prop("disabled", "Matcher | Matcher[]", "限制不可选择的日期。"),
      prop(
        "month / onMonthChange",
        "Date / callback",
        "控制当前展示的月份，翻月不会修改选中的日期。",
      ),
    ],
    [
      "单个选中日期使用实心圆，今天使用浅色底，避免将今天误认为已选。",
      "日历需要常驻时直接展示。只在修改日期时用到月历，可以选用 DatePicker。",
    ],
  ),
  order: 11,
};
