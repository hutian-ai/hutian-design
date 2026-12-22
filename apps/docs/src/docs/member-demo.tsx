import { useState } from "react";
import {
  BookOpenText,
  Blocks,
  UserRound,
  Fingerprint,
  Brain,
  BriefcaseBusiness,
  Monitor,
  MessageCircle,
  Ellipsis,
  Plus,
} from "lucide-react";
import {
  MemberCardHeader,
  MemberCardRows,
  MemberReferenceRow,
  MemberShelf,
  PanelToggle,
  memberCardMetrics,
  useMemberGeometry,
} from "../../../../src/ui/member-canvas";
import { useDirectoryCollapse } from "../../../../src/ui/directory-sidebar";
import { TooltipProvider } from "../../../../src/ui/tooltip";

const fields = {
  identity: [UserRound, "身份", "示例成员"],
  soul: [Fingerprint, "Soul", "协作习惯"],
  job: [BriefcaseBusiness, "职业", "编辑"],
  runtime: [Monitor, "Runtime", "未绑定"],
  memory: [Brain, "记忆库", "已启用"],
  knowledge: [BookOpenText, "知识库", "连接知识库"],
} as const;
export default function MemberDemo() {
  useMemberGeometry();
  const shelf = useDirectoryCollapse("demo.memberShelf");
  const [collapsed, setCollapsed] = useState(false);
  const [opened, setOpened] = useState<string[]>(["soul", "memory"]);
  const [note, setNote] = useState("组件预览");
  return (
    <TooltipProvider>
      <main className="member-canvas" style={{ height: "100dvh" }}>
        <div className="body" style={{ height: "100%" }}>
          <MemberShelf
            collapse={shelf}
            heading={<h2 className="px-3">成员卡</h2>}
          >
            <div className="sub">{note}</div>
          </MemberShelf>
          <section className="stage grid place-items-center">
            <div
              className={"member node" + (collapsed ? " mini" : "")}
              style={{ width: memberCardMetrics().width, height: "auto" }}
            >
              <MemberCardHeader
                cover="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='120'%3E%3Crect width='400' height='120' fill='%23343537'/%3E%3C/svg%3E"
                portrait={
                  <span className="portrait">
                    <UserRound className="face p-2" />
                  </span>
                }
                name="示例成员"
                role="编辑"
                chat={
                  <button
                    className="ib"
                    aria-label="私聊"
                    onClick={() => setNote("私聊入口")}
                  >
                    <MessageCircle size={16} />
                  </button>
                }
                menu={
                  <button
                    className="ib"
                    aria-label="更多操作"
                    onClick={() => setNote("更多操作入口")}
                  >
                    <Ellipsis size={16} />
                  </button>
                }
                collapsed={collapsed}
                onToggle={() => setCollapsed(!collapsed)}
              />
              {collapsed ? (
                <button
                  className="miniSummary"
                  onClick={() => setCollapsed(false)}
                >
                  6 个模块 · 1 项技能
                </button>
              ) : (
                <MemberCardRows
                  reference={
                    <MemberReferenceRow
                      person="demo"
                      kind="skills"
                      label="技能"
                      icon={<Blocks size={15} />}
                      values={["示例技能"]}
                      onClick={() => setNote("选择技能（演示）")}
                    />
                  }
                >
                  {(k) => {
                    const [Icon, label, value] = fields[k],
                      active = opened.includes(k);
                    return (
                      <div
                        className={"slot " + k + (active ? " wired" : "")}
                        data-kind={k}
                      >
                        <span className="socket react-flow__handle absolute left-0 -translate-x-1/2" />
                        <button
                          className="slotMain"
                          onClick={() => setNote(label)}
                        >
                          <span className={"symbol " + k}>
                            <Icon size={15} />
                          </span>
                          <span className="key">{label}</span>
                          <span className="value ell">{value}</span>
                        </button>
                        {k === "knowledge" ? (
                          <button
                            className="ib"
                            aria-label="连接知识库"
                            onClick={() => setNote("连接知识库")}
                          >
                            <Plus size={16} />
                          </button>
                        ) : (
                          <PanelToggle
                            label={label}
                            active={active}
                            onClick={() =>
                              setOpened(
                                active
                                  ? opened.filter((id) => id !== k)
                                  : [...opened, k],
                              )
                            }
                          />
                        )}
                      </div>
                    );
                  }}
                </MemberCardRows>
              )}
            </div>
          </section>
        </div>
      </main>
    </TooltipProvider>
  );
}
