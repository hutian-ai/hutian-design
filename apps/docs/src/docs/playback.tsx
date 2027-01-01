import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "../../../../src/ui/button";

type Status = "idle" | "playing" | "paused" | "finished";
type Options = {
  length: number;
  interval: number;
  onStep: (index: number) => void;
};

// One clock per preview. Never catch up missed steps when a tab comes back.
export function usePlayback({ length, interval, onStep }: Options) {
  const [status, setStatus] = useState<Status>("idle");
  const [index, setIndex] = useState(-1);
  const step = useRef(onStep);
  useLayoutEffect(() => {
    step.current = onStep;
  }, [onStep]);
  const pause = useCallback(
    () => setStatus((s) => (s === "playing" ? "paused" : s)),
    [],
  );
  const reset = useCallback(() => {
    setIndex(-1);
    setStatus("idle");
  }, []);
  const show = useCallback(
    (i: number) => {
      setIndex(i);
      setStatus(i >= length - 1 ? "finished" : "playing");
      step.current(i);
    },
    [length],
  );
  useEffect(() => {
    if (status !== "playing") return;
    const timer = window.setTimeout(() => show(index + 1), interval);
    const hide = () => {
      if (document.hidden) pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [status, index, interval, show, pause]);
  function toggle() {
    if (status === "playing") pause();
    else if (status === "paused") setStatus("playing");
    else show(0);
  }
  return { status, index, pause, reset, toggle };
}

const actions = {
  idle: [Play, "播放演示"],
  playing: [Pause, "暂停演示"],
  paused: [Play, "继续演示"],
  finished: [RotateCcw, "重播演示"],
} as const;
export function PlaybackControls({
  playback,
}: {
  playback: ReturnType<typeof usePlayback>;
}) {
  const [Icon, label] = actions[playback.status];
  return (
    <Button
      type="button"
      size="sm"
      variant="subtle"
      className="scene-playback"
      onClick={playback.toggle}
      aria-label={label}
      title={label}
    >
      <Icon aria-hidden /> <span>{label}</span>
    </Button>
  );
}
