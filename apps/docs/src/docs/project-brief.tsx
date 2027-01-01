import { useRef, useState, type CSSProperties, type ReactElement } from "react";
import {
  ArrowUp,
  Check,
  LayoutTemplate,
  ListChecks,
  Pencil,
  Plus,
  Route,
  ShieldCheck,
  Target,
  UsersRound,
} from "lucide-react";
import { Button } from "../../../../src/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../../../src/ui/dialog";
import {
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
} from "../../../../src/ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../../src/ui/tooltip";
import { DemoPortrait, GalleryIcon } from "./date-demo";
import { lanes, members, newProject } from "./workspace-model";
import "./project-brief.css";

const template = newProject("preview", "清溪展馆开放日");

function BriefGrid({ goal }: { goal: string }) {
  const cards = [
    {
      title: "项目目标",
      Icon: Target,
      body: <p className="brief-goal">{goal}</p>,
    },
    {
      title: "成员分工",
      Icon: UsersRound,
      body: (
        <ul className="brief-members">
          {members.map(({ name, role }) => (
            <li key={name}>
              <DemoPortrait name={name} className="size-7" />
              <div>
                {name}
                <small className="block">{role}</small>
              </div>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "看板流程",
      Icon: Route,
      body: (
        <ol className="brief-stages">
          {lanes.map((stage) => (
            <li key={stage}>{stage}</li>
          ))}
        </ol>
      ),
    },
    {
      title: "验收条件",
      Icon: ListChecks,
      body: (
        <ul className="brief-checks">
          <li>
            <Check />
            核对文案、配图和入口
          </li>
          <li>
            <Check />
            逐项或批量确认成果
          </li>
        </ul>
      ),
    },
    {
      title: "执行限制",
      Icon: ShieldCheck,
      body: <p>任务停在「待确认」，等你验收。演示不会实际发布内容。</p>,
    },
    {
      title: "项目模板",
      Icon: LayoutTemplate,
      body: (
        <div className="flex items-center gap-2">
          <GalleryIcon className="size-8 rounded-lg" />
          <div>
            {template.name}
            <small className="block">
              {template.tasks.length} 项任务 · 均待开始
            </small>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="brief-grid">
      {cards.map(({ title, Icon, body }, i) => (
        <section key={title} style={{ "--order": i } as CSSProperties}>
          <h3>
            <Icon />
            {title}
            <Check className="brief-done" />
          </h3>
          <div>{body}</div>
        </section>
      ))}
    </div>
  );
}

export function ProjectBrief({
  onCreate,
  trigger,
}: {
  onCreate: (goal: string) => void;
  trigger?: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  const [review, setReview] = useState(false);
  const [goal, setGoal] = useState("筹备清溪展馆开放日，发布预约指南");
  const field = useRef<HTMLInputElement>(null);
  const action = useRef<HTMLButtonElement>(null);
  const actionLabel = review ? "修改目标" : "预览计划";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (next) setReview(false);
        setOpen(next);
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button type="button" size="sm">
            <Plus />
            新建项目
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        className="project-brief overflow-hidden"
        data-review={review}
      >
        <DialogHeader className="flex-row items-center gap-2 pr-6 text-left">
          <GalleryIcon className="size-7 rounded-full" />
          <DialogTitle aria-live="polite">
            {review ? "预览项目计划" : "新建项目"}
          </DialogTitle>
        </DialogHeader>
        <div className="brief-body">
          <form
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                (event.repeat ||
                  event.nativeEvent.isComposing ||
                  event.keyCode === 229)
              )
                event.preventDefault();
            }}
            onSubmit={(event) => {
              event.preventDefault();
              if (!goal.trim()) return;
              setReview(!review);
              (review ? field : action).current?.focus({ preventScroll: true });
            }}
          >
            <InputGroup>
              <InputGroupInput
                ref={field}
                aria-label="项目目标"
                value={goal}
                required
                maxLength={64}
                placeholder="用一句话描述你想完成的事"
                readOnly={review}
                onChange={(event) => setGoal(event.target.value)}
              />
              <InputGroupAddon align="inline-end">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InputGroupButton
                      ref={action}
                      size="icon-xs"
                      type="submit"
                      variant={review ? "ghost" : "default"}
                      disabled={!goal.trim()}
                      aria-label={actionLabel}
                    >
                      {review ? <Pencil /> : <ArrowUp className="size-4" />}
                    </InputGroupButton>
                  </TooltipTrigger>
                  <TooltipContent>{actionLabel}</TooltipContent>
                </Tooltip>
              </InputGroupAddon>
            </InputGroup>
          </form>
          <div className="brief-reveal" inert={!review}>
            <div>
              <BriefGrid goal={goal.trim()} />
            </div>
          </div>
        </div>
        <DialogFooter className="flex-row flex-wrap items-center justify-between sm:justify-between">
          <DialogDescription>
            <span className="hidden sm:inline">清溪展馆筹备模板 · </span>
            本地演示，不调用 AI
          </DialogDescription>
          {review && (
            <Button
              type="button"
              size="sm"
              className="brief-submit ml-auto"
              onClick={() => {
                setOpen(false);
                onCreate(goal.trim());
              }}
            >
              创建并查看
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
