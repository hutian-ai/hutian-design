export const members = [
  { name: "江弈", role: "资料核对" },
  { name: "景澄", role: "视觉设计" },
  { name: "温砚", role: "文案" },
  { name: "晏迟", role: "发布验收" },
] as const;

export const lanes = [
  "待开始",
  "进行中",
  "核验中",
  "待确认",
  "已完成",
] as const;
export type Lane = (typeof lanes)[number];
export type Task = {
  id: string;
  title: string;
  owner: (typeof members)[number]["name"];
  lane: Lane;
  result: string;
};
export type Project = { id: string; name: string; tasks: Task[] };
function project(
  id: string,
  name: string,
  rows: [Task["owner"], string, Lane, string][],
): Project {
  return {
    id,
    name,
    tasks: rows.map(([owner, title, lane, result], i) => ({
      id: id + "-" + (i + 1),
      title,
      owner,
      lane,
      result,
    })),
  };
}
export const initialProjects = [
  project("guide", "开放日预约指南", [
    [
      "江弈",
      "核对两馆开放时段",
      "进行中",
      "核对东、西展厅开馆时间与当日预约上限。",
    ],
    [
      "景澄",
      "绘制预约流程图",
      "进行中",
      "涵盖选择场次、填写信息和出示预约码。",
    ],
    [
      "温砚",
      "撰写预约提醒",
      "待开始",
      "注明两馆开放日期不同，提醒观众按所选日期到场。",
    ],
    ["晏迟", "核验手机端入口", "待开始", "核验两馆入口、剩余名额和满额提示。"],
    [
      "温砚",
      "整理观众常见问题",
      "待确认",
      "已补充儿童入场、改期和取消预约三类问答。",
    ],
    [
      "江弈",
      "汇总场次与名额",
      "待确认",
      "东展厅 140 人，西展厅 95 人。分时段名额已核对。",
    ],
    ["晏迟", "确认发布范围", "已完成", "官网和展馆公众号同步发布。"],
    ["景澄", "导出首屏封面", "已完成", "已导出横版主图和竖版封面。"],
    [
      "晏迟",
      "测试满额提示",
      "核验中",
      "检查预约满额后是否还能提交，是否告知下一可选日期。",
    ],
    [
      "温砚",
      "校对参观须知",
      "核验中",
      "对照原文核对入场要求、开放时间和改签说明。",
    ],
    [
      "景澄",
      "适配双语海报",
      "待开始",
      "为不同语言的标题留出空间，核对日期排版。",
    ],
    ["江弈", "复查变更记录", "进行中", "对照两版通知，确认新旧预约上限。"],
  ]),
  project("route", "双馆导览地图", [
    ["景澄", "标注无障碍路线", "进行中", "覆盖两馆入口、电梯和服务台。"],
    ["江弈", "核实场馆坐标", "已完成", "已对照展馆现场照片。"],
    ["温砚", "校对展位名称", "待开始", "使用策展组最终确认的展位名称。"],
    ["晏迟", "试走参观路线", "待开始", "从东展厅到西展厅，记录步行耗时。"],
  ]),
  project("poster", "开幕预告发布", [
    ["温砚", "撰写开幕预告", "已完成", "稿件已包含开放时间与两馆亮点。"],
    ["景澄", "调整海报配色", "待确认", "已提高海报标题与底图的对比度。"],
    ["晏迟", "检查发布链接", "进行中", "检查链接跳转与预约入口。"],
    ["江弈", "核对活动日期", "已完成", "已与两馆活动日历逐一核对。"],
  ]),
];
export function newProject(id: string, name: string) {
  return project(id, name, [
    ["江弈", "核对活动资料", "待开始", "核对活动日期、场地和参与人数。"],
    ["景澄", "制作活动主视觉", "待开始", "为活动制作主图和移动端封面。"],
    ["温砚", "撰写对外文案", "待开始", "整理活动说明、参与方式和注意事项。"],
    ["晏迟", "发布前验收", "待开始", "核对文案、配图与入口后提交确认。"],
  ]);
}

export const executionTaskId = "guide-1";
export type Move = { task: string; to: Lane };
export function advance(project: Project, moves: Move[]): Project {
  const incoming: Task[] = [];
  const rest: Task[] = [];
  for (const task of project.tasks) {
    const move = moves.find((entry) => entry.task === task.id);
    if (move) incoming.push({ ...task, lane: move.to });
    else rest.push(task);
  }
  return { ...project, tasks: [...incoming, ...rest] };
}

// Play only work that is still open. A confirmation always requires a click.
export function plan(project: Project): Move[][] {
  const verifying = project.tasks.filter((t) => t.lane === "核验中");
  const active = project.tasks.filter((t) => t.lane === "进行中");
  const waiting = project.tasks.filter((t) => t.lane === "待开始");
  const script: Move[][] = [];
  while (waiting.length || active.length || verifying.length) {
    const moves: Move[] = [];
    const checked = verifying.shift(),
      ready = active.shift(),
      next = waiting.shift();
    if (checked) moves.push({ task: checked.id, to: "待确认" });
    if (ready) {
      moves.push({ task: ready.id, to: "核验中" });
      verifying.push(ready);
    }
    if (next) {
      moves.push({ task: next.id, to: "进行中" });
      active.push(next);
    }
    script.push(moves);
  }
  return script;
}
