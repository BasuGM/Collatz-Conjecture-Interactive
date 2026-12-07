import { DEFAULT_LIMITS } from "@/lib/collatz/limits";

export type Rule = {
  multiplier: bigint;
  addend: bigint;
};

export const CLASSIC_RULE: Rule = { multiplier: 3n, addend: 1n };

export type StepApplied = "half" | "linear";

export type SequenceStep = {
  value: string;
  parity: "even" | "odd";
  applied: StepApplied | null;
};

export type SequenceStatus = "reached-1" | "cycle" | "step-limit" | "value-limit";

export type SequenceResult = {
  start: string;
  rule: { multiplier: string; addend: string };
  steps: SequenceStep[];
  totalStoppingTime: number | null;
  stoppingTime: number | null;
  peak: string;
  oddCount: number;
  evenCount: number;
  status: SequenceStatus;
  cycleStart: string | null;
  cycleLength: number | null;
  halted: "non-positive" | null;
};

export type IterateOptions = {
  maxSteps?: number;
  maxBits?: number;
  rule?: Rule;
};

export function isClassicRule(rule: Rule): boolean {
  return rule.multiplier === CLASSIC_RULE.multiplier && rule.addend === CLASSIC_RULE.addend;
}

export function bitLength(value: bigint): number {
  const magnitude = value < 0n ? -value : value;
  if (magnitude === 0n) return 0;
  return magnitude.toString(2).length;
}

export function applyRule(
  value: bigint,
  rule: Rule = CLASSIC_RULE,
): { next: bigint; parity: "even" | "odd"; applied: StepApplied } {
  if (value % 2n === 0n) {
    return { next: value / 2n, parity: "even", applied: "half" };
  }
  return {
    next: rule.multiplier * value + rule.addend,
    parity: "odd",
    applied: "linear",
  };
}

export function parseRule(multiplier: string, addend: string): Rule | null {
  if (!/^[1-9]\d*$/.test(multiplier)) return null;
  if (!/^(?:0|-?[1-9]\d*)$/.test(addend)) return null;
  const factor = BigInt(multiplier);
  if (factor % 2n === 0n) return null;
  return { multiplier: factor, addend: BigInt(addend) };
}

export function formatRule(rule: { multiplier: string; addend: string } | Rule): string {
  const multiplier = typeof rule.multiplier === "bigint" ? rule.multiplier.toString() : rule.multiplier;
  const addend = typeof rule.addend === "bigint" ? rule.addend : BigInt(rule.addend);
  if (addend === 0n) return `${multiplier}n`;
  if (addend > 0n) return `${multiplier}n + ${addend.toString()}`;
  return `${multiplier}n - ${(-addend).toString()}`;
}

type Runner = {
  done: boolean;
  advance: (count: number) => void;
  finish: () => SequenceResult;
};

export function iterate(start: bigint, options: IterateOptions = {}): SequenceResult {
  const runner = createRunner(start, options);
  const maxSteps = Math.max(0, options.maxSteps ?? DEFAULT_LIMITS.maxSteps);
  runner.advance(maxSteps + 1);
  return runner.finish();
}

export async function iterateCancellable(
  start: bigint,
  options: IterateOptions = {},
  shouldCancel: () => boolean = () => false,
): Promise<{ cancelled: true } | { cancelled: false; result: SequenceResult }> {
  const runner = createRunner(start, options);
  while (!runner.done) {
    if (shouldCancel()) return { cancelled: true };
    runner.advance(1_000);
    if (!runner.done) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  return { cancelled: false, result: runner.finish() };
}

function createRunner(start: bigint, options: IterateOptions): Runner {
  const rule = options.rule ?? CLASSIC_RULE;
  const maxSteps = Math.max(0, options.maxSteps ?? DEFAULT_LIMITS.maxSteps);
  const maxBits = Math.max(1, options.maxBits ?? DEFAULT_LIMITS.maxBits);
  const classic = isClassicRule(rule);
  const ruleSnapshot = {
    multiplier: rule.multiplier.toString(),
    addend: rule.addend.toString(),
  };

  const steps: SequenceStep[] = [];
  const seen = new Map<bigint, number>();
  let current = start;
  let peak = start;
  let oddCount = 0;
  let evenCount = 0;
  let stoppingTime: number | null = null;
  let totalStoppingTime: number | null = null;
  let status: SequenceStatus = "step-limit";
  let cycleStart: string | null = null;
  let cycleLength: number | null = null;
  let halted: SequenceResult["halted"] = null;
  let done = false;

  const finish = (): SequenceResult => ({
    start: start.toString(),
    rule: ruleSnapshot,
    steps,
    totalStoppingTime,
    stoppingTime,
    peak: peak.toString(),
    oddCount,
    evenCount,
    status,
    cycleStart,
    cycleLength,
    halted,
  });

  const stop = (nextStatus: SequenceStatus, nextHalted: SequenceResult["halted"] = null) => {
    status = nextStatus;
    halted = nextHalted;
    done = true;
  };

  if (start <= 0n) {
    steps.push({
      value: start.toString(),
      parity: start % 2n === 0n ? "even" : "odd",
      applied: null,
    });
    stop("value-limit", "non-positive");
  } else if (bitLength(start) > maxBits) {
    steps.push({
      value: start.toString(),
      parity: start % 2n === 0n ? "even" : "odd",
      applied: null,
    });
    stop("value-limit");
  }

  const note = (value: bigint, index: number) => {
    if (value > peak) peak = value;
    if (stoppingTime === null && value < start) stoppingTime = index;
    if (value === 1n && totalStoppingTime === null) totalStoppingTime = index;
  };

  return {
    get done() {
      return done;
    },
    advance(count: number) {
      let remaining = count;
      while (!done && remaining > 0) {
        remaining -= 1;
        const index = steps.length;
        if (bitLength(current) > maxBits) {
          stop("value-limit");
          return;
        }

        const previous = seen.get(current);
        if (previous !== undefined) {
          cycleStart = current.toString();
          cycleLength = index - previous;
          stop("cycle");
          return;
        }

        const parity: "even" | "odd" = current % 2n === 0n ? "even" : "odd";
        note(current, index);

        if (current === 1n && classic) {
          steps.push({ value: "1", parity: "odd", applied: null });
          stop("reached-1");
          return;
        }

        if (index >= maxSteps) {
          steps.push({ value: current.toString(), parity, applied: null });
          stop("step-limit");
          return;
        }

        seen.set(current, index);
        const applied = applyRule(current, rule);
        if (applied.applied === "half") evenCount += 1;
        else oddCount += 1;
        steps.push({ value: current.toString(), parity, applied: applied.applied });

        if (applied.next <= 0n) {
          stop("value-limit", "non-positive");
          return;
        }

        current = applied.next;
      }
    },
    finish,
  };
}

export function explainTransition(step: SequenceStep, next: string | null, rule: Rule): string {
  if (step.applied === "half" && next) {
    return `${step.value} is even, so divide by 2 to get ${next}.`;
  }
  if (step.applied === "linear" && next) {
    return `${step.value} is odd, so ${formatRule(rule)} sends it to ${next}.`;
  }
  if (step.value === "1" && isClassicRule(rule)) {
    return "The orbit has reached 1. One more odd step would make 4, and the familiar 4 → 2 → 1 loop would begin. Stopping here is the end of the journey, not a proof about every integer.";
  }
  return `${step.value} is the last term this run computed.`;
}

export function cycleValues(result: SequenceResult): string[] {
  if (result.status !== "cycle" || result.cycleStart == null) return [];
  const startIndex = result.steps.findIndex((step) => step.value === result.cycleStart);
  if (startIndex < 0) return [];
  return result.steps.slice(startIndex).map((step) => step.value);
}

export function sequenceToText(result: SequenceResult): string {
  return [
    "# Collatz sequence",
    `# start: ${result.start}`,
    `# rule: ${formatRule(result.rule)}`,
    `# status: ${result.status}`,
    `# total stopping time: ${result.totalStoppingTime ?? "unresolved within limits"}`,
    `# peak: ${result.peak}`,
    "# A finished finite run is evidence about these inputs only. It is not a proof.",
    ...result.steps.map((step) => step.value),
  ].join("\n");
}

export function statusCopy(result: SequenceResult): { title: string; detail: string } {
  switch (result.status) {
    case "reached-1":
      return {
        title: "Reached 1",
        detail: "This orbit joined the 4 → 2 → 1 cycle. One completed journey is not a proof of the conjecture.",
      };
    case "cycle":
      return {
        title: "Cycle detected",
        detail: "These values repeated. Under a modified rule, a cycle is an observation about that experiment, not a theorem about the classic conjecture.",
      };
    case "step-limit":
      return {
        title: "Step limit reached",
        detail: "The computation stopped before it could finish. An unfinished run is not evidence that the sequence diverges.",
      };
    case "value-limit":
      return {
        title: "Value limit reached",
        detail:
          result.halted === "non-positive"
            ? "The value left the positive integers, so this run is inconclusive. It is not a proof of divergence."
            : "The terms grew past the digit limit. Stopping there is not evidence that the sequence diverges.",
      };
  }
}
