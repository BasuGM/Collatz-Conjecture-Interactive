"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/player/playback-controls";
import { usePlayback } from "@/components/player/use-playback";
import { Disclaimer } from "@/components/layout/primitives";
import { LazyTrajectoryChart } from "@/components/viz/lazy-chart";
import type { GalleryEntry } from "@/content/gallery";
import { formatInteger } from "@/lib/collatz/format";
import type { PlaybackSpeed } from "@/lib/collatz/limits";
import { explainTransition, iterate, statusCopy } from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";

export function GalleryDetail({ entry, category }: { entry: GalleryEntry; category: string }) {
  const motionAllowed = useMotionAllowed();
  const [scale, setScale] = useState<"linear" | "log">(entry.peak.length > 6 ? "log" : "linear");
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const result = useMemo(() => iterate(BigInt(entry.n)), [entry.n]);
  const playback = usePlayback(result.steps.length, speed, entry.slug);
  const step = result.steps[playback.index];
  const copy = statusCopy(result);

  return (
    <div className="space-y-6 px-6 py-8 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <p className="text-xs uppercase tracking-[0.2em] text-accent">{category}</p>
      <h1 className="text-4xl font-semibold md:text-6xl">{entry.title}</h1>
      <p className="max-w-3xl text-lg leading-8 text-zinc-200">{entry.blurb}</p>
      <div className="flex gap-2">
        {(["linear", "log"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={scale === option}
            onClick={() => setScale(option)}
            className={`rounded-md px-3 py-2 text-sm capitalize ${scale === option ? "bg-white text-black" : "bg-white/5"}`}
          >
            {option}
          </button>
        ))}
      </div>
      <LazyTrajectoryChart
        scale={scale}
        series={[{ id: entry.n, color: "#E50914", values: result.steps.map((item) => item.value), cursor: playback.index }]}
      />
      <PlaybackControls
        index={playback.index}
        length={result.steps.length}
        playing={playback.playing}
        speed={speed}
        motionAllowed={motionAllowed}
        onToggle={() => motionAllowed && playback.setPlaying((playing) => !playing)}
        onRestart={() => {
          playback.setIndex(0);
          if (motionAllowed) playback.setPlaying(true);
        }}
        onScrub={(index) => {
          playback.setPlaying(false);
          playback.setIndex(index);
        }}
        onSpeed={setSpeed}
      />
      {step ? (
        <p className="text-lg leading-8">{explainTransition(step, result.steps[playback.index + 1]?.value ?? null, { multiplier: 3n, addend: 1n })}</p>
      ) : null}
      <p className="font-mono text-sm text-zinc-300">
        Start {formatInteger(result.start)} · stopping time {result.totalStoppingTime ?? "unresolved"} · peak {formatInteger(result.peak)}
      </p>
      <Disclaimer quiet={result.status === "reached-1"}>{copy.detail}</Disclaimer>
      <Link href={`/studio?n=${entry.n}&scale=${scale}&speed=${speed}`} className="inline-block text-accent">
        Continue in the studio
      </Link>
    </div>
  );
}
