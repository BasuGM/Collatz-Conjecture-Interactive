"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { PLAYBACK_SPEEDS, type PlaybackSpeed } from "@/lib/collatz/limits";
import { Button } from "@/components/ui/button";

export function PlaybackControls({
  index,
  length,
  playing,
  speed,
  motionAllowed,
  onToggle,
  onRestart,
  onScrub,
  onSpeed,
}: {
  index: number;
  length: number;
  playing: boolean;
  speed: PlaybackSpeed;
  motionAllowed: boolean;
  onToggle: () => void;
  onRestart: () => void;
  onScrub: (index: number) => void;
  onSpeed: (speed: PlaybackSpeed) => void;
}) {
  const max = Math.max(0, length - 1);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="secondary" onClick={onToggle} aria-label={playing ? "Pause" : "Play"} disabled={!motionAllowed && false}>
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          {playing ? "Pause" : "Play"}
        </Button>
        <Button type="button" variant="outline" onClick={onRestart} aria-label="Restart playback">
          <RotateCcw className="size-4" />
          Restart
        </Button>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Playback speed">
          {PLAYBACK_SPEEDS.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={speed === option}
              onClick={() => onSpeed(option)}
              className={`shrink-0 rounded-md px-3 py-2 font-mono text-xs ${speed === option ? "bg-accent text-white" : "bg-white/5 text-zinc-200"}`}
            >
              {option}×
            </button>
          ))}
        </div>
      </div>
      {!motionAllowed ? (
        <p className="text-xs text-zinc-400">Reduced motion is on. The scrubber jumps instead of animating.</p>
      ) : null}
      <label className="block text-xs uppercase tracking-[0.16em] text-muted">
        Timeline
        <input
          className="mt-2 w-full"
          type="range"
          min={0}
          max={max}
          step={1}
          value={Math.min(index, max)}
          aria-valuetext={`Step ${index} of ${max}`}
          onChange={(event) => onScrub(Number(event.target.value))}
        />
      </label>
    </div>
  );
}
