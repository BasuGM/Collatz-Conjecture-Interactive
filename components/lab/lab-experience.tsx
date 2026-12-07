"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Disclaimer } from "@/components/layout/primitives";
import { formatInteger, parsePositiveInteger } from "@/lib/collatz/format";
import { clampBits, clampSteps, DEFAULT_LIMITS } from "@/lib/collatz/limits";
import type { RangeRow } from "@/lib/collatz/range";
import { CLASSIC_RULE } from "@/lib/collatz/sequence";
import { usePreferences } from "@/lib/store/preferences";
import { useCollatzWorker } from "@/lib/workers/use-collatz-worker";

export function LabExperience({ initialFrom, initialTo }: { initialFrom: string; initialTo: string }) {
  const preferences = usePreferences();
  const { runRange, cancel } = useCollatzWorker();
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [maxSteps, setMaxSteps] = useState(preferences.maxSteps);
  const [maxBits, setMaxBits] = useState(preferences.maxBits);
  const [rows, setRows] = useState<RangeRow[]>([]);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const jobRef = useRef<string | null>(null);

  const summary = useMemo(() => summarize(rows), [rows]);

  function run() {
    const start = parsePositiveInteger(from);
    const end = parsePositiveInteger(to);
    if (!start || !end || start > end) {
      setError("Choose a range of positive integers, with the first number less than or equal to the last.");
      return;
    }
    const count = end - start + 1n;
    if (count > BigInt(DEFAULT_LIMITS.maxBatch)) {
      setError(`This lab scans at most ${DEFAULT_LIMITS.maxBatch.toLocaleString()} integers at a time.`);
      return;
    }
    const steps = clampSteps(maxSteps);
    const bits = clampBits(maxBits);
    setError(null);
    setCancelled(false);
    setRows([]);
    setRunning(true);
    preferences.update({ maxSteps: steps, maxBits: bits });
    if (jobRef.current) cancel(jobRef.current);
    jobRef.current = runRange(
      {
        from: start.toString(),
        to: end.toString(),
        maxSteps: steps,
        maxBits: bits,
        maxCount: DEFAULT_LIMITS.maxBatch,
        rule: CLASSIC_RULE,
      },
      {
        onProgress: (done, total) => setProgress({ done, total }),
        onDone: (outcome) => {
          setRows(outcome.rows);
          setCancelled(outcome.cancelled);
          setRunning(false);
          setProgress(null);
        },
        onError: (message) => {
          if (message !== "cancelled") setError(message);
          setRunning(false);
        },
      },
    );
  }

  return (
    <div className="space-y-6 px-6 py-8 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <Disclaimer>
        A finished scan describes only the integers in the box below. It is evidence about that range, not a proof of the conjecture. Cancel any time. A partial scan is unfinished work.
      </Disclaimer>
      <form
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
      >
        <Field label="From" value={from} onChange={setFrom} />
        <Field label="To" value={to} onChange={setTo} />
        <Field label="Step limit" value={String(maxSteps)} onChange={(value) => setMaxSteps(Number(value.replace(/[^\d]/g, "")) || 0)} />
        <Field label="Bit limit" value={String(maxBits)} onChange={(value) => setMaxBits(Number(value.replace(/[^\d]/g, "")) || 0)} />
        <div className="flex gap-2 sm:col-span-2 xl:col-span-4">
          <Button type="submit" disabled={running}>
            {running ? "Scanning…" : "Scan range"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!running}
            onClick={() => {
              if (jobRef.current) cancel(jobRef.current);
            }}
          >
            Cancel
          </Button>
        </div>
      </form>
      {error ? <p className="text-sm text-accent">{error}</p> : null}
      {progress ? (
        <p className="text-sm text-zinc-300">
          Checked {progress.done.toLocaleString()} of {progress.total.toLocaleString()}. This run can be cancelled.
        </p>
      ) : null}
      {cancelled ? <Disclaimer>This scan was cancelled. The charts show only the integers that were finished.</Disclaimer> : null}
      {rows.length > 0 ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Reached 1" value={String(summary.reached)} />
            <Stat label="Unfinished" value={String(summary.unfinished)} />
            <Stat label="Longest stopping time" value={summary.longest ? `${formatInteger(summary.longest.start)} · ${summary.longest.totalStoppingTime}` : "None"} />
            <Stat label="Highest peak" value={summary.highest ? `${formatInteger(summary.highest.start)} · ${formatInteger(summary.highest.peak)}` : "None"} />
          </div>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold">Stopping times</h2>
            <div className="h-80 rounded-md border border-line bg-black/30 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid stroke="#2e2e2e" />
                  <XAxis dataKey="index" stroke="#a1a1aa" name="offset" />
                  <YAxis dataKey="steps" stroke="#a1a1aa" name="steps" />
                  <Tooltip
                    content={({ payload }) => {
                      const point = payload?.[0]?.payload as { start?: string; steps?: number } | undefined;
                      if (!point?.start) return null;
                      return (
                        <div className="rounded-md bg-black px-3 py-2 text-xs">
                          {formatInteger(point.start)} · {point.steps} steps
                        </div>
                      );
                    }}
                  />
                  <Scatter data={summary.scatter} fill="#E50914" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold">Stopping-time distribution</h2>
            <div className="h-72 rounded-md border border-line bg-black/30 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={summary.histogram}>
                  <CartesianGrid stroke="#2e2e2e" />
                  <XAxis dataKey="bin" stroke="#a1a1aa" />
                  <YAxis stroke="#a1a1aa" allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#E50914" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="space-y-2">
            <h2 className="text-xl font-semibold">Heatmap</h2>
            <Heatmap rows={rows} />
          </section>
        </>
      ) : null}
    </div>
  );
}

function summarize(rows: RangeRow[]) {
  const reached = rows.filter((row) => row.status === "reached-1" && row.totalStoppingTime != null);
  const longest = reached.reduce<RangeRow | null>((best, row) => {
    if (!best || (row.totalStoppingTime ?? -1) > (best.totalStoppingTime ?? -1)) return row;
    return best;
  }, null);
  const highest = rows.reduce<RangeRow | null>((best, row) => {
    if (!best || BigInt(row.peak) > BigInt(best.peak)) return row;
    return best;
  }, null);
  const stride = Math.max(1, Math.ceil(reached.length / 1500));
  const scatter = reached.filter((_, index) => index % stride === 0).map((row, index) => ({
    index,
    start: row.start,
    steps: row.totalStoppingTime,
  }));
  const times = reached.map((row) => row.totalStoppingTime ?? 0);
  const max = Math.max(1, ...times);
  const bins = 16;
  const width = max / bins;
  const histogram = Array.from({ length: bins }, (_, index) => ({
    bin: Math.round(index * width),
    count: 0,
  }));
  for (const time of times) {
    const slot = Math.min(bins - 1, Math.floor(time / width));
    const bin = histogram[slot];
    if (bin) bin.count += 1;
  }
  return {
    reached: reached.length,
    unfinished: rows.length - reached.length,
    longest,
    highest,
    scatter,
    histogram,
  };
}

function Heatmap({ rows }: { rows: RangeRow[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<string | null>(null);
  const maxTime = Math.max(1, ...rows.map((row) => row.totalStoppingTime ?? 0));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const columns = 40;
    const cell = 10;
    const rowCount = Math.ceil(rows.length / columns);
    canvas.width = columns * cell;
    canvas.height = Math.max(cell, rowCount * cell);
    const context = canvas.getContext("2d");
    if (!context) return;
    rows.forEach((row, index) => {
      const intensity = row.totalStoppingTime == null ? 0.12 : 0.18 + (row.totalStoppingTime / maxTime) * 0.82;
      context.fillStyle = `rgba(229, 9, 20, ${intensity})`;
      context.fillRect((index % columns) * cell, Math.floor(index / columns) * cell, cell - 1, cell - 1);
    });
  }, [maxTime, rows]);

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        className="max-w-full rounded-md border border-line"
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const columns = 40;
          const cell = bounds.width / columns;
          const x = Math.floor((event.clientX - bounds.left) / cell);
          const y = Math.floor((event.clientY - bounds.top) / Math.max(1, bounds.height / Math.ceil(rows.length / columns)));
          const row = rows[y * columns + x];
          setHover(row ? `${formatInteger(row.start)} · ${row.totalStoppingTime ?? "unfinished"} steps` : null);
        }}
      />
      <p className="text-sm text-zinc-300">{hover ?? "Hover a cell. Brighter red means a longer finished stopping time."}</p>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block text-xs uppercase tracking-[0.16em] text-muted">
      {label}
      <input
        value={value}
        inputMode="numeric"
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-line bg-black/40 px-3 py-2 font-mono text-sm text-white"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-line bg-card p-3">
      <p className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">{label}</p>
      <p className="mt-1 font-mono text-lg">{value}</p>
    </div>
  );
}
