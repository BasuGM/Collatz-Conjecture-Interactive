"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { PlaybackControls } from "@/components/player/playback-controls";
import { usePlayback } from "@/components/player/use-playback";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { LazyTrajectoryChart } from "@/components/viz/lazy-chart";
import { chapters } from "@/content/chapters";
import { formatInteger } from "@/lib/collatz/format";
import type { PlaybackSpeed } from "@/lib/collatz/limits";
import { scanRangeAsync } from "@/lib/collatz/range";
import { applyRule, explainTransition, iterate } from "@/lib/collatz/sequence";
import { useMotionAllowed } from "@/lib/motion";
import { cn } from "@/lib/utils";

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function currentHash() {
  return window.location.hash.replace("#", "");
}

export function LearnExperience() {
  const hash = useSyncExternalStore(subscribeToHash, currentHash, () => "");
  const found = chapters.findIndex((item) => item.id === hash);
  const index = found >= 0 ? found : 0;
  const chapter = chapters[index] ?? chapters[0];
  const motionAllowed = useMotionAllowed();

  function go(next: number) {
    const bounded = (next + chapters.length) % chapters.length;
    const id = chapters[bounded]?.id;
    if (!id) return;
    window.history.replaceState(null, "", `/learn#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  if (!chapter) return null;

  return (
    <div className="grid gap-8 px-6 py-8 lg:grid-cols-[240px_minmax(0,1fr)] sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {chapters.map((item, itemIndex) => (
          <li key={item.id} className="shrink-0 lg:shrink">
            <button
              type="button"
              onClick={() => go(itemIndex)}
              aria-current={itemIndex === index ? "step" : undefined}
              className={cn(
                "w-52 rounded-md border px-3 py-3 text-left lg:w-full",
                itemIndex === index ? "border-accent bg-accent/15" : "border-line bg-card",
              )}
            >
              <span className="block text-[11px] uppercase tracking-[0.16em] text-zinc-400">Episode {item.episode}</span>
              <span className="mt-1 block text-sm">{item.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <article className="space-y-6">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] text-accent">Episode {chapter.episode}</p>
          <h1 data-testid="learn-title" className="mt-2 text-4xl font-semibold md:text-5xl">
            {chapter.title}
          </h1>
        </header>
        {chapter.paragraphs.map((paragraph) => (
          <p key={paragraph} className="max-w-3xl text-lg leading-8 text-zinc-200">
            {paragraph}
          </p>
        ))}
        <ChapterDemo id={chapter.id} motionAllowed={motionAllowed} />
        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => go(index - 1)}>
            Previous
          </Button>
          <Button type="button" data-testid="learn-next" onClick={() => go(index + 1)}>
            {index === chapters.length - 1 ? "Replay from the start" : "Next chapter"}
          </Button>
        </div>
      </article>
    </div>
  );
}

function ChapterDemo({ id, motionAllowed }: { id: string; motionAllowed: boolean }) {
  if (id === "parity") return <ParityDemo />;
  if (id === "rules") return <RulesDemo />;
  if (id === "sequence") return <SequenceDemo motionAllowed={motionAllowed} />;
  if (id === "cycle") return <CycleDemo motionAllowed={motionAllowed} />;
  if (id === "unpredictable") return <NeighborDemo />;
  if (id === "unproven") return <UnprovenDemo />;
  return <EvidenceDemo />;
}

function ParityDemo() {
  const [value, setValue] = useState("12");
  const parsed = /^[1-9]\d*$/.test(value) ? BigInt(value) : null;
  const parity = parsed == null ? null : parsed % 2n === 0n ? "even" : "odd";
  return (
    <div className="space-y-4 rounded-md border border-line bg-card p-4">
      <NumberField label="Try a number" value={value} onChange={setValue} />
      <p className="font-mono text-2xl">{parity ? `${value} is ${parity}.` : "Enter a positive integer."}</p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 12 }, (_, item) => String(item + 1)).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setValue(item)}
            className={`rounded-md px-3 py-2 font-mono ${Number(item) % 2 === 0 ? "bg-white text-black" : "bg-accent text-white"}`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

function RulesDemo() {
  const [value, setValue] = useState("7");
  const parsed = /^[1-9]\d*$/.test(value) ? BigInt(value) : null;
  const step = parsed == null ? null : applyRule(parsed);
  return (
    <div className="space-y-4 rounded-md border border-line bg-card p-4">
      <NumberField label="Apply one rule" value={value} onChange={setValue} />
      <div className="flex gap-2">
        {["6", "7", "27"].map((item) => (
          <Button key={item} type="button" variant="outline" onClick={() => setValue(item)}>
            Try {item}
          </Button>
        ))}
      </div>
      {step ? (
        <p className="text-lg leading-8">
          {explainTransition(
            { value, parity: step.parity, applied: step.applied },
            step.next.toString(),
            { multiplier: 3n, addend: 1n },
          )}
        </p>
      ) : (
        <p>Enter a positive integer.</p>
      )}
    </div>
  );
}

function SequenceDemo({ motionAllowed }: { motionAllowed: boolean }) {
  const result = useMemo(() => iterate(6n), []);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const playback = usePlayback(result.steps.length, speed, "6");
  const step = result.steps[playback.index];
  const next = result.steps[playback.index + 1]?.value ?? null;
  return (
    <div className="space-y-4 rounded-md border border-line bg-card p-4">
      <p className="font-mono text-sm text-zinc-300">{result.steps.map((item) => item.value).join(" → ")}</p>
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
        onSpeed={setSpeed}
      />
      {step ? (
        <p>{explainTransition(step, next, { multiplier: 3n, addend: 1n })}</p>
      ) : null}
    </div>
  );
}

const CYCLE = ["4", "2", "1"];

function CycleDemo({ motionAllowed }: { motionAllowed: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!motionAllowed) return;
    const timer = window.setInterval(() => setTick((value) => (value + 1) % CYCLE.length), 900);
    return () => window.clearInterval(timer);
  }, [motionAllowed]);

  return (
    <div className="rounded-md border border-line bg-card p-6">
      <div className="flex items-center justify-center gap-4">
        {CYCLE.map((value, item) => (
          <div key={value} className="flex items-center gap-4">
            <div
              className={cn(
                "grid size-20 place-items-center rounded-full border font-mono text-2xl",
                item === tick ? "border-accent bg-accent text-white" : "border-line",
              )}
            >
              {value}
            </div>
            {item < CYCLE.length - 1 ? <span aria-hidden="true">→</span> : <span aria-hidden="true">→ 4</span>}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center text-zinc-300">4 halves to 2, 2 halves to 1, and the odd rule sends 1 back to 4.</p>
    </div>
  );
}

function NeighborDemo() {
  const series = useMemo(
    () =>
      [26, 27, 28].map((start, index) => {
        const result = iterate(BigInt(start));
        return { start, result, color: ["#7DD3FC", "#E50914", "#F4A261"][index] ?? "#fff" };
      }),
    [],
  );
  return (
    <div className="space-y-4">
      <LazyTrajectoryChart
        scale="linear"
        series={series.map((item) => ({
          id: String(item.start),
          color: item.color,
          values: item.result.steps.map((step) => step.value),
        }))}
      />
      <div className="grid gap-3 md:grid-cols-3">
        {series.map((item) => (
          <p key={item.start} className="rounded-md border border-line bg-card p-3 font-mono text-sm">
            {item.start}: {item.result.totalStoppingTime} steps, peak {formatInteger(item.result.peak)}
          </p>
        ))}
      </div>
    </div>
  );
}

function UnprovenDemo() {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {[
        ["A sample", "Every orbit you can see on this site is one example."],
        ["A theorem", "A proof has to include every positive integer, including the ones no computer will reach."],
        ["Almost every", "Some theorems cover almost all starts. Almost all is still not all."],
      ].map(([title, copy]) => (
        <div key={title} className="rounded-md border border-line bg-card p-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-300">{copy}</p>
        </div>
      ))}
    </div>
  );
}

function EvidenceDemo() {
  const [bound, setBound] = useState(40);
  const [report, setReport] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-4 rounded-md border border-line bg-card p-4">
      <label className="block text-sm text-zinc-300">
        Check every start from 1 through {bound}
        <Slider className="mt-3" min={10} max={250} step={10} value={[bound]} onValueChange={(value) => setBound(value[0] ?? 40)} />
      </label>
      <Button
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          void scanRangeAsync(1n, BigInt(bound), { maxSteps: 10_000 }).then(({ rows }) => {
            const reached = rows.filter((row) => row.status === "reached-1").length;
            setReport(
              `${reached} of ${rows.length} starts from 1 through ${bound} reached 1. That is a finished census of a finite list. It is not a proof about every integer.`,
            );
            setBusy(false);
          });
        }}
      >
        {busy ? "Checking…" : "Run the finite check"}
      </Button>
      {report ? <p className="leading-7">{report}</p> : null}
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-xs uppercase tracking-[0.16em] text-muted">
      {label}
      <input
        value={value}
        inputMode="numeric"
        onChange={(event) => onChange(event.target.value.replace(/[^\d]/g, "").replace(/^0+(?=\d)/, ""))}
        className="mt-2 w-full rounded-md border border-line bg-black/40 px-3 py-2 font-mono text-base text-white"
      />
    </label>
  );
}
