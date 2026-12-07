"use client";

import { useMemo, useState } from "react";
import { PlaybackControls } from "@/components/player/playback-controls";
import { usePlayback } from "@/components/player/use-playback";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/layout/primitives";
import { StatRail } from "@/components/layout/primitives";
import { LazyTrajectoryChart } from "@/components/viz/lazy-chart";
import { formatInteger, parsePositiveInteger } from "@/lib/collatz/format";
import { clampBits, clampSteps, type PlaybackSpeed } from "@/lib/collatz/limits";
import {
  cycleValues,
  explainTransition,
  formatRule,
  iterate,
  parseRule,
  statusCopy,
  type Rule,
  type SequenceResult,
} from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";
import { usePreferences } from "@/lib/store/preferences";
import { useCollatzWorker } from "@/lib/workers/use-collatz-worker";

const PRESETS = [
  { id: "3n+1", label: "3n + 1", multiplier: "3", addend: "1" },
  { id: "5n+1", label: "5n + 1", multiplier: "5", addend: "1" },
  { id: "7n+1", label: "7n + 1", multiplier: "7", addend: "1" },
];

export function SimulatorExperience({
  initialStart,
  initialMultiplier,
  initialAddend,
  initialScale,
}: {
  initialStart: string;
  initialMultiplier: string;
  initialAddend: string;
  initialScale: "linear" | "log";
}) {
  const maxSteps = clampSteps(usePreferences((state) => state.maxSteps));
  const maxBits = clampBits(usePreferences((state) => state.maxBits));
  const motionAllowed = useMotionAllowed();
  const { runSequence, cancel } = useCollatzWorker();
  const [draft, setDraft] = useState(initialStart);
  const [start, setStart] = useState(initialStart);
  const [multiplier, setMultiplier] = useState(initialMultiplier);
  const [addend, setAddend] = useState(initialAddend);
  const [scale, setScale] = useState(initialScale);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [overlay, setOverlay] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SequenceResult | null>(() => {
    const parsed = parsePositiveInteger(initialStart);
    const nextRule = parseRule(initialMultiplier, initialAddend);
    if (!parsed || !nextRule || nextRule.multiplier !== 3n || nextRule.addend !== 1n) return null;
    return iterate(parsed, { maxSteps: 100_000, maxBits: 16_384, rule: nextRule });
  });
  const [computing, setComputing] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);

  const rule = parseRule(multiplier, addend);
  const classic = useMemo(() => {
    const parsed = parsePositiveInteger(start);
    return parsed ? iterate(parsed, { maxSteps, maxBits }) : null;
  }, [maxBits, maxSteps, start]);

  function run(nextStart = draft, nextMultiplier = multiplier, nextAddend = addend) {
    const parsed = parsePositiveInteger(nextStart);
    const nextRule = parseRule(nextMultiplier, nextAddend);
    if (!parsed) {
      setError("Enter a positive integer.");
      return;
    }
    if (!nextRule) {
      setError("The odd step needs a positive odd multiplier and an integer addend. Even multipliers are rejected.");
      return;
    }
    setError(null);
    setStart(parsed.toString());
    setDraft(parsed.toString());
    const params = new URLSearchParams({
      n: parsed.toString(),
      a: nextMultiplier,
      b: nextAddend,
      scale,
    });
    window.history.replaceState(null, "", `/simulator?${params.toString()}`);
    if (nextRule.multiplier === 3n && nextRule.addend === 1n) {
      setResult(iterate(parsed, { maxSteps, maxBits, rule: nextRule }));
      setComputing(false);
      return;
    }
    setComputing(true);
    const job = runSequence(parsed.toString(), maxSteps, maxBits, nextRule);
    setJobId(job.id);
    void job.promise
      .then((next) => {
        setResult(next);
        setComputing(false);
      })
      .catch((reason: unknown) => {
        setComputing(false);
        if (reason instanceof Error && reason.message !== "cancelled") setError(reason.message);
      });
  }

  const playback = usePlayback(result?.steps.length ?? 1, speed, `${start}:${multiplier}:${addend}:${result?.status ?? ""}`);
  const step = result?.steps[playback.index];
  const activeRule: Rule | null = rule;

  return (
    <div className="space-y-6 px-6 py-8 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <Disclaimer>
        These are experiments with altered rules. A cycle or a long climb here is an observation about the rule you chose. It is not a theorem, and it is not evidence that the classic Collatz conjecture is true or false.
      </Disclaimer>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            variant={multiplier === preset.multiplier && addend === preset.addend ? "default" : "outline"}
            onClick={() => {
              setMultiplier(preset.multiplier);
              setAddend(preset.addend);
              run(draft, preset.multiplier, preset.addend);
            }}
          >
            {preset.label}
          </Button>
        ))}
      </div>
      <form
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
      >
        <Field label="Start" value={draft} onChange={setDraft} numeric />
        <Field label="Odd multiplier a" value={multiplier} onChange={setMultiplier} numeric />
        <Field label="Addend b" value={addend} onChange={setAddend} />
        <div className="flex items-end">
          <Button type="submit">Run experiment</Button>
        </div>
      </form>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      <label className="flex items-center gap-2 text-sm text-zinc-200">
        <input type="checkbox" checked={overlay} onChange={(event) => setOverlay(event.target.checked)} />
        Overlay the classic 3n + 1 orbit
      </label>
      {computing ? <p className="text-sm text-zinc-300">Running in a worker. You can cancel. Stopping early is not a discovery of divergence.</p> : null}
      {result && activeRule ? (
        <>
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
            series={[
              {
                id: formatRule(activeRule),
                color: "#E50914",
                values: result.steps.map((item) => item.value),
                cursor: playback.index,
              },
              ...(overlay && classic && !(activeRule.multiplier === 3n && activeRule.addend === 1n)
                ? [{ id: "3n+1", color: "#d4d4d8", values: classic.steps.map((item) => item.value) }]
                : []),
            ]}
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
            <p className="text-lg leading-8">
              {explainTransition(step, result.steps[playback.index + 1]?.value ?? null, activeRule)}
            </p>
          ) : null}
          {result.status === "cycle" ? (
            <p className="font-mono text-sm text-zinc-200">
              Cycle: {cycleValues(result).map((value) => formatInteger(value)).join(" → ")} → repeats
            </p>
          ) : null}
          <Disclaimer>{statusCopy(result).detail}</Disclaimer>
          {computing && jobId ? (
            <Button type="button" variant="outline" onClick={() => cancel(jobId)}>
              Cancel
            </Button>
          ) : null}
          <StatRail
            items={[
              { label: "Rule", value: formatRule(result.rule) },
              { label: "Current", value: formatInteger(step?.value ?? result.start) },
              { label: "Stopping time", value: result.totalStoppingTime?.toString() ?? "Unresolved" },
              { label: "Peak", value: formatInteger(result.peak) },
              { label: "Status", value: statusCopy(result).title },
            ]}
          />
        </>
      ) : (
        <p className="text-zinc-300">Choose a preset or type a rule, then run the experiment.</p>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  numeric = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  numeric?: boolean;
}) {
  return (
    <label className="block text-xs uppercase tracking-[0.16em] text-muted">
      {label}
      <input
        value={value}
        inputMode={numeric ? "numeric" : "text"}
        onChange={(event) =>
          onChange(numeric ? event.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, "") : event.target.value.replace(/[^\d-]/g, ""))
        }
        className="mt-2 w-full rounded-md border border-line bg-black/40 px-3 py-2 font-mono text-white"
      />
    </label>
  );
}
