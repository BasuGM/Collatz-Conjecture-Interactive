"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/player/playback-controls";
import { usePlayback } from "@/components/player/use-playback";
import { Disclaimer } from "@/components/layout/primitives";
import { LazyTrajectoryChart } from "@/components/viz/lazy-chart";
import { formatInteger } from "@/lib/collatz/format";
import type { PlaybackSpeed } from "@/lib/collatz/limits";
import { explainTransition, iterate } from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";

export function LegendaryExperience() {
  const motionAllowed = useMotionAllowed();
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const result = useMemo(() => iterate(27n), []);
  const neighbors = useMemo(() => [26n, 27n, 28n].map((start) => iterate(start)), []);
  const playback = usePlayback(result.steps.length, speed, "27");
  const markers = useMemo(() => {
    let peakIndex = 0;
    let peak = 0n;
    let powerIndex = -1;
    result.steps.forEach((step, index) => {
      const value = BigInt(step.value);
      if (value > peak) {
        peak = value;
        peakIndex = index;
      }
      if (powerIndex < 0 && value > 1n && (value & (value - 1n)) === 0n) powerIndex = index;
    });
    return [
      { index: peakIndex, label: `Peak ${formatInteger(peak.toString())}` },
      ...(powerIndex >= 0 ? [{ index: powerIndex, label: "Powers of two" }] : []),
    ];
  }, [result.steps]);
  const step = result.steps[playback.index];
  const next = result.steps[playback.index + 1]?.value ?? null;
  const activeMarker = markers.find((marker) => marker.index === playback.index);

  return (
    <div className="space-y-8 px-6 py-8 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <LazyTrajectoryChart
        scale="log"
        markers={markers}
        series={[{ id: "27", color: "#E50914", values: result.steps.map((item) => item.value), cursor: playback.index }]}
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
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4 text-lg leading-8 text-zinc-100">
          <p>
            27 is ordinary to look at and extravagant in motion. Its orbit takes {result.totalStoppingTime} steps and climbs to{" "}
            {formatInteger(result.peak)} before the halvings finally win.
          </p>
          {activeMarker?.label.startsWith("Peak") ? (
            <p>This is the crest. The early terms give no hint that the sequence will be this tall.</p>
          ) : null}
          {activeMarker?.label === "Powers of two" ? (
            <p>Here the orbit finally lands on a power of two. From this term to 1, every step is division by 2.</p>
          ) : null}
          {step ? <p>{explainTransition(step, next, { multiplier: 3n, addend: 1n })}</p> : null}
          <Disclaimer quiet>
            27 reaches 1. So do 26 and 28. Three finished examples, even famous ones, are not a proof.
          </Disclaimer>
          <Link href={`/studio?n=27&scale=log&speed=${speed}`} className="inline-block text-accent">
            Open 27 in the studio
          </Link>
        </div>
        <aside className="space-y-3">
          <h2 className="text-xl font-semibold">Neighbors</h2>
          <LazyTrajectoryChart
            height={240}
            scale="log"
            series={neighbors.map((item, index) => ({
              id: item.start,
              color: ["#7DD3FC", "#E50914", "#F4A261"][index] ?? "#fff",
              values: item.steps.map((stepItem) => stepItem.value),
            }))}
          />
          {neighbors.map((item) => (
            <p key={item.start} className="font-mono text-sm text-zinc-300">
              {item.start}: {item.totalStoppingTime} steps, peak {formatInteger(item.peak)}
            </p>
          ))}
        </aside>
      </div>
    </div>
  );
}
