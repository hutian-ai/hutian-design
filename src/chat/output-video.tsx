"use client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Download, Maximize2, PanelRight } from "lucide-react";
import { Button } from "../ui/button.js";
import type { ExecutionOutput } from "./types.js";

const VideoPlayer = lazy(() => import("./video-player.js"));

export function OutputVideo({
  file,
  inline = false,
  dialog = false,
  open,
}: {
  file: ExecutionOutput;
  inline?: boolean;
  dialog?: boolean;
  open?: (file: ExecutionOutput, trigger: HTMLElement) => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const PreviewIcon = dialog ? Maximize2 : PanelRight;
  const player = useRef<HTMLVideoElement>(null);
  const [requested, setRequested] = useState(!inline);
  const [failed, setFailed] = useState(false);
  const [ratio, setRatio] = useState(16 / 9);
  useEffect(() => {
    if (!inline || !holder.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setRequested(true);
        else if (
          !document.fullscreenElement &&
          !document.pictureInPictureElement
        )
          player.current?.pause();
      },
      { rootMargin: "160px" },
    );
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, [inline]);

  return (
    <div
      ref={holder}
      data-slot="output-video"
      style={
        inline
          ? {
              width:
                ratio < 1 ? "clamp(9.5rem, 50% - 0.25rem, 11.25rem)" : "20rem",
            }
          : undefined
      }
      className={
        inline
          ? "min-w-0 max-w-full self-start"
          : "flex h-full items-center justify-center [container-type:size]"
      }
    >
      <div
        className={
          inline
            ? "relative overflow-hidden rounded-xl bg-black"
            : "ht-video-panel"
        }
        style={
          inline
            ? { aspectRatio: Math.max(0.5, Math.min(2.4, ratio)) }
            : { aspectRatio: ratio, width: `min(100%, ${ratio * 100}cqh)` }
        }
      >
        {failed ? (
          <div
            role="alert"
            className={
              inline
                ? "flex h-full flex-col items-center justify-center gap-2 p-3 text-center text-xs text-white"
                : "flex flex-col items-center gap-2 text-sm text-muted-foreground"
            }
          >
            视频无法播放，可下载原件查看。
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setFailed(false);
              }}
            >
              重试
            </Button>
          </div>
        ) : (
          <Suspense
            fallback={
              <div
                className="text-center text-xs text-muted-foreground"
                role="status"
              >
                加载视频…
              </div>
            }
          >
            <VideoPlayer
              key={file.videoPreview}
              name={file.name}
              player={player}
              src={requested ? file.videoPreview : undefined}
              onRatio={setRatio}
              onFailure={() => setFailed(true)}
            />
          </Suspense>
        )}
      </div>
      {inline && (
        <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          {open ? (
            <button
              type="button"
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1 text-left hover:text-foreground"
              title={`在${dialog ? "弹窗" : "侧栏"}打开 ${file.name}`}
              onClick={(e) => {
                player.current?.pause();
                open(file, e.currentTarget);
              }}
            >
              <PreviewIcon className="size-3.5 shrink-0" />
              <span className="truncate">{file.name}</span>
            </button>
          ) : (
            <span className="min-w-0 flex-1 truncate">{file.name}</span>
          )}
          <Button asChild variant="ghost" size="icon-xs">
            <a
              href={file.href}
              download={file.name}
              aria-label={`下载 ${file.name}`}
              title="下载原件"
            >
              <Download />
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
