import { DEFAULT_LIMITS } from "@/lib/collatz/limits";
import { iterate, type IterateOptions, type SequenceResult, type SequenceStatus } from "@/lib/collatz/sequence";

export type RangeRow = {
  start: string;
  status: SequenceStatus;
  totalStoppingTime: number | null;
  stoppingTime: number | null;
  peak: string;
  oddCount: number;
  evenCount: number;
  stepsComputed: number;
};

export function summarize(result: SequenceResult): RangeRow {
  return {
    start: result.start,
    status: result.status,
    totalStoppingTime: result.totalStoppingTime,
    stoppingTime: result.stoppingTime,
    peak: result.peak,
    oddCount: result.oddCount,
    evenCount: result.evenCount,
    stepsComputed: Math.max(0, result.steps.filter((step) => step.applied !== null).length),
  };
}

export async function scanRangeAsync(
  from: bigint,
  to: bigint,
  options: IterateOptions & { maxCount?: number } = {},
  shouldCancel: () => boolean = () => false,
  onProgress?: (done: number, total: number) => void,
): Promise<{ rows: RangeRow[]; cancelled: boolean }> {
  const maxCount = options.maxCount ?? DEFAULT_LIMITS.maxBatch;
  const span = to >= from ? to - from + 1n : 0n;
  const total = Number(span > BigInt(maxCount) ? BigInt(maxCount) : span);
  const rows: RangeRow[] = [];

  for (let value = from; value <= to && rows.length < maxCount; value += 1n) {
    if (shouldCancel()) {
      onProgress?.(rows.length, total);
      return { rows, cancelled: true };
    }
    rows.push(summarize(iterate(value, options)));
    if (rows.length % 20 === 0) {
      onProgress?.(rows.length, total);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }

  onProgress?.(rows.length, total);
  return { rows, cancelled: false };
}
