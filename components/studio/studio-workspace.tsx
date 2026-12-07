"use client";

import { Download, Dices, Share2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { PlaybackControls } from "@/components/player/playback-controls";
import { usePlayback } from "@/components/player/use-playback";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/layout/primitives";
import { StatRail } from "@/components/layout/primitives";
import { LazyTrajectoryChart } from "@/components/viz/lazy-chart";
import { formatInteger, parsePositiveInteger, randomStart } from "@/lib/collatz/format";
import { clampBits, clampSteps, prefersWorker, type PlaybackSpeed } from "@/lib/collatz/limits";
import { studioQuery } from "@/lib/collatz/share";
import {
  explainTransition,
  iterate,
  sequenceToText,
  statusCopy,
  type SequenceResult,
} from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";
import { useHistory } from "@/lib/store/history";
import { usePreferences } from "@/lib/store/preferences";
import { useCollatzWorker } from "@/lib/workers/use-collatz-worker";

export function StudioWorkspace({
  initialStart,
  initialScale,
  initialSpeed,
}: {
  initialStart: string;
  initialScale: "linear" | "log";
  initialSpeed: PlaybackSpeed;
}) {
  const router = useRouter();
  const maxSteps = clampSteps(usePreferences((state) => state.maxSteps));
  const maxBits = clampBits(usePreferences((state) => state.maxBits));
  const updatePreferences = usePreferences((state) => state.update);
  const recent = useHistory((state) => state.recent);
  const remember = useHistory((state) => state.remember);
  const { runSequence, cancel } = useCollatzWorker();
  const motionAllowed = useMotionAllowed();
  const [draft, setDraft] = useState(initialStart);
  const [start, setStart] = useState(initialStart);
  const [scale, setScale] = useState(initialScale);
  const [speed, setSpeed] = useState(initialSpeed);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [asyncResult, setAsyncResult] = useState<{ key: string; result: SequenceResult } | null>(null);
  const jobRef = useRef<string | null>(null);
  const workerNeeded = prefersWorker(start, maxSteps);
  const runKey = `${start}:${maxSteps}:${maxBits}`;

  const syncResult = useMemo(() => {
    if (workerNeeded) return null;
    return iterate(BigInt(start), { maxSteps, maxBits });
  }, [maxBits, maxSteps, start, workerNeeded]);

  useEffect(() => {
    if (!workerNeeded) return;
    let active = true;
    const job = runSequence(start, maxSteps, maxBits, { multiplier: 3n, addend: 1n });
    jobRef.current = job.id;
    void job.promise
      .then((next) => {
        if (!active) return;
        setAsyncResult({ key: runKey, result: next });
      })
      .catch((reason: unknown) => {
        if (!active) return;
        if (reason instanceof Error && reason.message !== "cancelled") setError(reason.message);
      });
    return () => {
      active = false;
      cancel(job.id);
    };
  }, [cancel, maxBits, maxSteps, runKey, runSequence, start, workerNeeded]);

  const result = workerNeeded ? (asyncResult?.key === runKey ? asyncResult.result : null) : syncResult;
  const computing = workerNeeded && asyncResult?.key !== runKey;
  const playback = usePlayback(result?.steps.length ?? 1, speed, `${start}:${result?.status ?? "pending"}:${maxSteps}`, motionAllowed);

  useEffect(() => {
    if (result) remember(result.start);
  }, [remember, result]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (!result) return;
      if (event.code === "Space") {
        event.preventDefault();
        if (motionAllowed) playback.setPlaying((playing) => !playing);
      }
      if (event.code === "ArrowRight") playback.setIndex((index) => Math.min(result.steps.length - 1, index + 1));
      if (event.code === "ArrowLeft") playback.setIndex((index) => Math.max(0, index - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [motionAllowed, playback, result]);

  function publish(nextStart: string, nextScale = scale, nextSpeed = speed) {
    router.replace(studioQuery(nextStart, nextScale, nextSpeed), { scroll: false });
  }

  function run(value = draft) {
    const parsed = parsePositiveInteger(value);
    if (!parsed) {
      setError("Enter a positive integer. The studio keeps every digit exact.");
      return;
    }
    setError(null);
    const next = parsed.toString();
    setDraft(next);
    setStart(next);
    publish(next);
  }

  const step = result?.steps[playback.index];
  const nextValue = result?.steps[playback.index + 1]?.value ?? null;
  const copy = result ? statusCopy(result) : null;

  return (
    <div className="grid gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1fr)_280px] sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <div className="space-y-5">
        <form
          className="flex flex-col gap-3 md:flex-row md:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            run();
          }}
        >
          <label className="block flex-1 text-xs uppercase tracking-[0.16em] text-muted">
            Starting number
            <input
              data-testid="studio-input"
              value={draft}
              inputMode="numeric"
              autoComplete="off"
              onChange={(event) => setDraft(event.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, ""))}
              className="mt-2 w-full rounded-md border border-line bg-black/40 px-4 py-3 font-mono text-lg text-white"
            />
          </label>
          <Button type="submit" data-testid="studio-run">
            Run
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const next = randomStart();
              setDraft(next);
              run(next);
            }}
          >
            <Dices className="size-4" />
            Random
          </Button>
        </form>
        {error ? <p className="text-sm text-accent">{error}</p> : null}
        {recent.length > 0 ? (
          <div className="flex flex-wrap gap-2" aria-label="Recent starts">
            {recent.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setDraft(item);
                  run(item);
                }}
                className="rounded-full border border-line px-3 py-1 font-mono text-xs text-zinc-200 hover:border-accent"
              >
                {formatInteger(item)}
              </button>
            ))}
          </div>
        ) : null}
        {computing ? <p className="text-sm text-zinc-300">Computing off the main thread. A limit, if it hits, is not a proof of divergence.</p> : null}
        {result ? (
          <>
            <div className="flex gap-2" role="group" aria-label="Chart scale">
              {(["linear", "log"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={scale === option}
                  onClick={() => {
                    setScale(option);
                    updatePreferences({ scale: option });
                    publish(start, option, speed);
                  }}
                  className={`rounded-md px-3 py-2 text-sm capitalize ${scale === option ? "bg-white text-black" : "bg-white/5 text-zinc-200"}`}
                >
                  {option}
                </button>
              ))}
            </div>
            <LazyTrajectoryChart
              series={[{ id: start, color: "#E50914", values: result.steps.map((item) => item.value), cursor: playback.index }]}
              scale={scale}
            />
            <PlaybackControls
              index={playback.index}
              length={result.steps.length}
              playing={playback.playing}
              speed={speed}
              motionAllowed={motionAllowed}
              onToggle={() => {
                if (!motionAllowed) {
                  playback.setIndex((index) => Math.min(result.steps.length - 1, index + 1));
                  return;
                }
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
              onSpeed={(next) => {
                setSpeed(next);
                updatePreferences({ speed: next });
                publish(start, scale, next);
              }}
            />
            {step ? (
              <p className="text-base leading-7 text-zinc-100" aria-live={playback.playing ? "off" : "polite"}>
                {explainTransition(
                  step,
                  nextValue,
                  { multiplier: BigInt(result.rule.multiplier), addend: BigInt(result.rule.addend) },
                )}
              </p>
            ) : null}
            <Disclaimer quiet={result.status === "reached-1"}>{copy?.detail}</Disclaimer>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const blob = new Blob([sequenceToText(result)], { type: "text/plain;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const anchor = document.createElement("a");
                  anchor.href = url;
                  anchor.download = `collatz-${result.start}.txt`;
                  anchor.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <Download className="size-4" />
                Export
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const url = `${window.location.origin}${studioQuery(start, scale, speed)}`;
                  void navigator.clipboard.writeText(url).then(() => {
                    setCopied(true);
                    window.setTimeout(() => setCopied(false), 1600);
                  });
                }}
              >
                <Share2 className="size-4" />
                {copied ? "Link copied" : "Share"}
              </Button>
              {computing ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    if (jobRef.current) cancel(jobRef.current);
                  }}
                >
                  Cancel
                </Button>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
      {result && step ? (
        <StatRail
          items={[
            { label: "Starting number", value: formatInteger(result.start) },
            { label: "Current value", value: formatInteger(step.value) },
            { label: "Total stopping time", value: result.totalStoppingTime?.toString() ?? "Unresolved", testId: "studio-stopping" },
            { label: "Maximum value", value: formatInteger(result.peak), testId: "studio-peak" },
            { label: "Odd transformations", value: String(result.oddCount) },
            { label: "Even transformations", value: String(result.evenCount) },
            { label: "Sequence status", value: copy?.title ?? "", testId: "studio-status" },
          ]}
        />
      ) : (
        <StatRail items={[{ label: "Sequence status", value: computing ? "Computing" : "Waiting", testId: "studio-status" }]} />
      )}
    </div>
  );
}
