import type { ReactNode } from "react";
import type { ToolStep } from "../beautiful-ui/tool-chips.js";

/** Presentation data only. Native events and endpoint schemas belong to the consumer. */
export type ExecutionBlock = {
  id: string;
  /** Time of the first event, for placing command receipts between steps. */
  at?: string;
  text?: string;
  tool?: ToolStep;
  diff?: string;
  diagnostic?: {
    label: string;
    detail: string;
    kind?: "compaction" | "retry" | "transport" | "browser";
    progress?: string;
  };
  thinking?: { startedAt?: string; completedAt?: string; summary?: string };
};
export type ExecutionProjection = {
  final: string;
  blocks: ExecutionBlock[];
  wait?: {
    label: string;
    detail: string;
  };
};
export type ExecutionInteraction = {
  id: string;
  title: string;
  status: string;
  canAllow: boolean;
  /** Choices already quoted in the reply, presented with the question once. */
  summaryOptions?: string[];
  /** Confirmed result for a question retained in the reply. */
  receiptLabel?: string;
  /** Zero-based index into summaryOptions, only for a confirmed choice. */
  selectedOptionIndex?: number;
  /** Individual prompts in a grouped request. Answers are confirmed public labels only. */
  questionItems?: Array<{ title: string; answer?: string }>;
  continuation?: "waiting" | "answered" | "syncing" | "closed";
  details?: unknown;
  options?: Array<{ optionId: string; name: string; kind: string }>;
  form?: {
    mode: string;
    message: string;
    requestedSchema?: Record<string, unknown>;
    url?: string;
  };
};
export type ExecutionOutput = {
  id: string;
  name: string;
  href: string;
  loadPreview?: () => Promise<string>;
  imagePreview?: string;
  videoPreview?: string;
};
export type ExecutionView = {
  state: string;
  startedAt: string;
  lastEventAt?: string;
  finishedAt: string | null;
  historyTruncated: boolean;
  historyPending?: boolean;
  historyError?: string;
  interactions: ExecutionInteraction[];
  commands: Array<{ id: string; kind: string; result?: unknown; at?: string }>;
  outputs: ExecutionOutput[];
  outputsState: "pending" | "available" | "none" | "unconfirmed";
  outputProgress?:
    | { stage: "preparing" }
    | {
        stage: "receiving" | "verifying";
        name: string;
        completed: number;
        count: number;
        received: number;
        total: number;
      }
    | undefined;
  canCheckOutputs?: boolean;
  outputsMessage?: string;
};
export type ExecutionControl = {
  operationId: string;
  kind: "stop" | "respond";
  requestId?: string;
  response?: unknown;
};
export type ExecutionActionResult = { ok: true } | { ok: false; error: string };
export type ChatExecutionProps = {
  /** Start routine steps folded. Prompts and diagnostics remain visible. */
  foldProgress?: boolean;
  /** Fade only new public text appended while this execution is running. */
  streamFade?: boolean;
  /** Replaces only the active status glyph. The accessible status and controls remain intact. */
  renderWorkingIndicator?: (
    state: "waiting" | "writing" | "working",
  ) => ReactNode;
  activity: ExecutionView;
  projection: ExecutionProjection;
  failure?: { reason: string | null; runtimeLabel?: string | null };
  runId: string;
  stopReceipt?: {
    detail?: string;
    renderDownloadCard?: (waitLabel: string) => ReactNode;
    runDetails?: string;
  };
  onReview?: ((subject: string, receiptId?: string) => void) | undefined;
  reviews?: { receiptId: string; content: ReactNode; retryable?: boolean }[];
  onProcessVisibilityChange?: (open: boolean) => void;
  onControl(command: ExecutionControl): Promise<ExecutionActionResult>;
  onRetrieveOutputs(): Promise<ExecutionActionResult>;
  showStop?: boolean;
  onSteer?:
    | ((text: string, operationId: string) => Promise<ExecutionActionResult>)
    | undefined;
  children?: ReactNode;
  hasAnswer?: boolean;
  inlineDuration?: boolean;
  waitingFor?: string;
  configuration?:
    | {
        label?: string | null;
        model?: string | null;
        modelLabel?: string;
        effort?: string | undefined;
        /** Application-supplied scope and receipt facts for this turn only. */
        assistance?: { label: string; detail: string };
      }
    | undefined;
  renderBody?: (content: ReactNode, controls?: ReactNode) => ReactNode;
};
