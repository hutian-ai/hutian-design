"use client";

import { useState, type RefObject } from "react";
import {
  Container,
  Controls,
  createPlayer,
  FullscreenButton,
  Gesture,
  MuteButton,
  PlayButton,
  Time,
  TimeSlider,
  VolumePopover,
  VolumeSlider,
} from "@videojs/react";
import { Video, videoFeatures } from "@videojs/react/video";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";

const { Player } = createPlayer({ features: videoFeatures });

// Only suppress volume controls when the browser can confirm a video-only source.
function audioPresent(media: HTMLVideoElement) {
  const video = media as HTMLVideoElement & {
    audioTracks?: { length: number };
    mozHasAudio?: boolean;
    captureStream?: () => MediaStream;
  };
  if (video.audioTracks) return video.audioTracks.length > 0;
  if (typeof video.mozHasAudio === "boolean") return video.mozHasAudio;
  try {
    const stream = video.captureStream?.();
    if (!stream) return;
    const audio = stream.getAudioTracks().length > 0;
    const visual = stream.getVideoTracks().length > 0;
    for (const track of stream.getTracks()) track.stop();
    if (visual) return audio;
  } catch {
    // Some browsers restrict track inspection. Keep their supported controls.
  }
}

function Sound() {
  return (
    <VolumePopover.Root openOnHover side="top">
      <VolumePopover.Trigger
        render={
          <MuteButton
            className="ht-video-button ht-video-sound"
            label={(s) => (s.muted ? "取消静音" : "静音")}
            render={(props, s) => (
              <button {...props}>{s.muted ? <VolumeX /> : <Volume2 />}</button>
            )}
          />
        }
      />
      <VolumePopover.Popup className="ht-video-volume">
        <VolumeSlider.Root
          label="音量"
          orientation="vertical"
          className="ht-video-level"
        >
          <VolumeSlider.Track className="ht-video-track">
            <VolumeSlider.Fill className="ht-video-fill" />
          </VolumeSlider.Track>
          <VolumeSlider.Thumb className="ht-video-thumb" />
        </VolumeSlider.Root>
      </VolumePopover.Popup>
    </VolumePopover.Root>
  );
}

export default function VideoPlayer({
  name,
  src,
  player,
  onRatio,
  onFailure,
}: {
  name: string;
  src?: string;
  player: RefObject<HTMLVideoElement | null>;
  onRatio: (ratio: number) => void;
  onFailure: () => void;
}) {
  const [audio, setAudio] = useState<boolean>();
  const [short, setShort] = useState(false);
  return (
    <Player>
      <Container className="ht-video" aria-label={name}>
        <Video
          ref={player}
          data-output-video=""
          aria-label={name}
          src={src}
          playsInline
          preload="metadata"
          onLoadedMetadata={({ currentTarget: v }) => {
            if (v.videoWidth && v.videoHeight)
              onRatio(v.videoWidth / v.videoHeight);
            setShort(v.duration < 10);
          }}
          onLoadedData={({ currentTarget: v }) => setAudio(audioPresent(v))}
          onPlay={({ currentTarget: v }) => {
            for (const other of v.ownerDocument.querySelectorAll<HTMLVideoElement>(
              "video[data-output-video]",
            ))
              if (other !== v && !other.paused) other.pause();
          }}
          onError={onFailure}
        />
        <Gesture type="tap" action="togglePaused" pointer="mouse" />
        <Gesture type="tap" action="toggleControls" pointer="touch" />
        <Controls.Root>
          <Controls.Content className="ht-video-overlay">
            {audio === false && (
              <span className="ht-video-silent" title="视频没有音轨">
                <VolumeX size={13} />
                无声
              </span>
            )}
            <Controls.Group className="ht-video-bar" aria-label="视频控制">
              <TimeSlider.Root
                className="ht-video-seek"
                label="播放进度"
                step={short ? 0.1 : 1}
              >
                <TimeSlider.Track className="ht-video-track">
                  <TimeSlider.Buffer className="ht-video-buffer" />
                  <TimeSlider.Fill className="ht-video-fill" />
                </TimeSlider.Track>
                <TimeSlider.Thumb className="ht-video-thumb" />
              </TimeSlider.Root>
              <PlayButton
                className="ht-video-button ht-video-play"
                label={(s) =>
                  (s.ended ? "重播 " : s.paused ? "播放 " : "暂停 ") + name
                }
                render={(props, s) => (
                  <button {...props}>
                    {s.ended ? (
                      <RotateCcw />
                    ) : s.paused ? (
                      <Play fill="currentColor" />
                    ) : (
                      <Pause fill="currentColor" />
                    )}
                  </button>
                )}
              />
              <span className="ht-video-clock">
                <Time.Value
                  type="current"
                  render={(props, s) => (
                    <time {...props}>
                      {short ? s.seconds.toFixed(1) : props.children}
                    </time>
                  )}
                />
                <span aria-hidden="true">/</span>
                <Time.Value
                  type="duration"
                  render={(props, s) => (
                    <time {...props}>
                      {short ? s.seconds.toFixed(1) + " 秒" : props.children}
                    </time>
                  )}
                />
              </span>
              {audio !== false && <Sound />}
              <FullscreenButton
                className="ht-video-button"
                label={(s) => (s.fullscreen ? "退出全屏" : "全屏")}
                render={(props, s) => (
                  <button {...props}>
                    {s.fullscreen ? <Minimize /> : <Maximize />}
                  </button>
                )}
              />
            </Controls.Group>
          </Controls.Content>
        </Controls.Root>
      </Container>
    </Player>
  );
}
