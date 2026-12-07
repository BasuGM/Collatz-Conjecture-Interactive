import { applyRule, bitLength, CLASSIC_RULE, type Rule } from "@/lib/collatz/sequence";

export type Predecessor = {
  value: bigint;
  branch: "even" | "odd";
};

function forwardHits(start: bigint, target: bigint, rule: Rule): boolean {
  let current = start;
  const seen = new Set<string>();
  for (let index = 0; index < 128; index += 1) {
    if (current === target) return true;
    if (current <= 0n || bitLength(current) > 4096) return false;
    const key = current.toString();
    if (seen.has(key)) return false;
    seen.add(key);
    current = applyRule(current, rule).next;
  }
  return false;
}

export function predecessors(
  value: bigint,
  rule: Rule = CLASSIC_RULE,
  excludeCycleClosers = true,
): Predecessor[] {
  if (value <= 0n) return [];

  const found: Predecessor[] = [{ value: value * 2n, branch: "even" }];
  const factor = rule.multiplier;
  if (factor !== 0n && (value - rule.addend) % factor === 0n) {
    const candidate = (value - rule.addend) / factor;
    if (candidate > 0n && candidate % 2n === 1n) {
      const forward = applyRule(candidate, rule);
      const closesCycle = excludeCycleClosers && forwardHits(value, candidate, rule);
      if (forward.applied === "linear" && forward.next === value && !closesCycle) {
        found.push({ value: candidate, branch: "odd" });
      }
    }
  }
  return found;
}
