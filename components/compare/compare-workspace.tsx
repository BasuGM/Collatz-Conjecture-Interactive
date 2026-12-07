"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/player/playback-controls";
import { usePlayback } from "@/components/player/use-playback";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/layout/primitives";
import { LazyTrajectoryChart } from "@/components/viz/lazy-chart";
import { formatInteger, parsePositiveInteger } from "@/lib/collatz/format";
import { clampBits, clampSteps, type PlaybackSpeed } from "@/lib/collatz/limits";
import { compareQuery } from "@/lib/collatz/share";
import { iterate, statusCopy } from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";
import { usePreferences } from "@/lib/store/preferences";

const COLORS = ["#E50914", "#7DD3FC", "#F4A261", "#86EFAC", "#D8B4FE", "#FDE047"];

export function CompareWorkspace({
  initialStarts,
  initialScale,
}: {
  initialStarts: string[];
  initialScale: "linear" | "log";
}) {
  const router = useRouter();
  const maxSteps = clampSteps(usePreferences((state) => state.maxSteps));
  const maxBits = clampBits(usePreferences((state) => state.maxBits));
  const motionAllowed = useMotionAllowed();
  const [starts, setStarts] = useState(initialStarts);
  const [draft, setDraft] = useState("");
  const [scale, setScale] = useState(initialScale);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [hidden, setHidden] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const results = useMemo(
    () =>
      starts.map((start) => ({
        start,
        result: iterate(BigInt(start), { maxSteps, maxBits }),
      })),
    [maxBits, maxSteps, starts],
  );
  const length = Math.max(1, ...results.map((item) => item.result.steps.length));
  const playback = usePlayback(length, speed, starts.join(","));
  const visible = results.filter((item) => !hidden.includes(item.start));
  const shortest = results.reduce<{ start: string; time: number } | null>((best, item) => {
    const time = item.result.totalStoppingTime;
    if (time == null) return best;
    if (!best || time < best.time) return { start: item.start, time };
    return best;
  }, null);

  function publish(nextStarts: string[], nextScale = scale) {
    router.replace(compareQuery(nextStarts, nextScale), { scroll: false });
  }

  function addStart() {
    const parsed = parsePositiveInteger(draft);
    if (!parsed) {
      setError("Enter a positive integer.");
      return;
    }
    if (starts.length >= 6) {
      setError("Compare up to six starts at once.");
      return;
    }
    const next = parsed.toString();
    if (starts.includes(next)) {
      setError("That start is already on the chart.");
      return;
    }
    const nextStarts = [...starts, next];
    setStarts(nextStarts);
    setDraft("");
    setError(null);
    publish(nextStarts);
  }

  return (
    <div className="space-y-6 px-6 py-8 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <form
        className="flex flex-col gap-3 md:flex-row md:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          addStart();
        }}
      >
        <label className="block flex-1 text-xs uppercase tracking-[0.16em] text-muted">
          Add a starting number
          <input
            value={draft}
            inputMode="numeric"
            onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, ""))}
            className="mt-2 w-full rounded-md border border-line bg-black/40 px-4 py-3 font-mono text-lg"
          />
        </label>
        <Button type="submit">Add</Button>
      </form>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Chart scale">
        {(["linear", "log"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={scale === option}
            onClick={() => {
              setScale(option);
              publish(starts, option);
            }}
            className={`rounded-md px-3 py-2 text-sm capitalize ${scale === option ? "bg-white text-black" : "bg-white/5"}`}
          >
            {option}
          </button>
        ))}
      </div>
      <LazyTrajectoryChart
        scale={scale}
        series={visible.map((item) => ({
          id: item.start,
          color: COLORS[starts.indexOf(item.start) % COLORS.length] ?? "#fff",
          values: item.result.steps.map((step) => step.value),
          cursor: Math.min(playback.index, item.result.steps.length - 1),
        }))}
      />
      <PlaybackControls
        index={playback.index}
        length={length}
        playing={playback.playing}
        speed={speed}
        motionAllowed={motionAllowed}
        onToggle={() => {
          if (!motionAllowed) return;
          playback.setPlaying((playing) => !playing);
        }}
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
      {shortest ? (
        <p className="text-zinc-200">
          In this race, one real step is one transformation.{" "}
          <span className="font-mono text-white">{formatInteger(shortest.start)}</span> has the shortest finished journey,{" "}
          {shortest.time} steps. A start still inside a limit has not lost; its run is unfinished.
        </p>
      ) : (
        <Disclaimer>None of these runs reached 1 inside the current limits. That is not evidence of divergence.</Disclaimer>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.14em] text-zinc-400">
            <tr>
              <th className="py-2">Start</th>
              <th>Current</th>
              <th>Stopping time</th>
              <th>Peak</th>
              <th>Odd</th>
              <th>Even</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {results.map((item, index) => {
              const cursor = Math.min(playback.index, item.result.steps.length - 1);
              const current = item.result.steps[cursor]?.value ?? item.start;
              const finished = item.result.totalStoppingTime != null && playback.index >= item.result.totalStoppingTime;
              return (
                <tr key={item.start} className="border-t border-line font-mono">
                  <td className="py-3">
                    <button
                      type="button"
                      aria-pressed={!hidden.includes(item.start)}
                      onClick={() =>
                        setHidden((currentHidden) =>
                          currentHidden.includes(item.start)
                            ? currentHidden.filter((value) => value !== item.start)
                            : [...currentHidden, item.start],
                        )
                      }
                      className="inline-flex items-center gap-2"
                    >
                      <span className="inline-block size-2.5 rounded-full" style={{ background: COLORS[index % COLORS.length] }} />
                      {formatInteger(item.start)}
                    </button>
                  </td>
                  <td>{formatInteger(current)}{finished ? " · at 1" : ""}</td>
                  <td>{item.result.totalStoppingTime ?? "Unresolved"}</td>
                  <td>{formatInteger(item.result.peak)}</td>
                  <td>{item.result.oddCount}</td>
                  <td>{item.result.evenCount}</td>
                  <td>{statusCopy(item.result).title}</td>
                  <td>
                    <button
                      type="button"
                      className="text-zinc-300 underline"
                      onClick={() => {
                        const nextStarts = starts.filter((value) => value !== item.start);
                        if (nextStarts.length === 0) return;
                        setStarts(nextStarts);
                        publish(nextStarts);
                      }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
