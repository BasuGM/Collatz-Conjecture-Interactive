import { describe, expect, it } from "vitest";
import { scanRangeAsync } from "@/lib/collatz/range";
import { predecessors } from "@/lib/collatz/reverse";
import {
  applyRule,
  cycleValues,
  iterate,
  parseRule,
  statusCopy,
} from "@/lib/collatz/sequence";

describe("classic Collatz orbits", () => {
  it("treats 1 as already finished", () => {
    const result = iterate(1n);
    expect(result.status).toBe("reached-1");
    expect(result.totalStoppingTime).toBe(0);
    expect(result.steps.map((step) => step.value)).toEqual(["1"]);
    expect(result.oddCount).toBe(0);
    expect(result.evenCount).toBe(0);
  });

  it("computes the orbit of 6", () => {
    const result = iterate(6n);
    expect(result.steps.map((step) => step.value)).toEqual(["6", "3", "10", "5", "16", "8", "4", "2", "1"]);
    expect(result.totalStoppingTime).toBe(8);
    expect(result.peak).toBe("16");
    expect(result.oddCount).toBe(2);
    expect(result.evenCount).toBe(6);
    expect(result.status).toBe("reached-1");
  });

  it("computes the orbit of 7", () => {
    const result = iterate(7n);
    expect(result.totalStoppingTime).toBe(16);
    expect(result.peak).toBe("52");
    expect(result.status).toBe("reached-1");
  });

  it("matches the famous orbit of 27", () => {
    const result = iterate(27n);
    expect(result.status).toBe("reached-1");
    expect(result.totalStoppingTime).toBe(111);
    expect(result.peak).toBe("9232");
    expect(result.steps[0]?.value).toBe("27");
    expect(result.steps.at(-1)?.value).toBe("1");
    expect(result.oddCount + result.evenCount).toBe(111);
  });

  it("sends powers of two straight to 1", () => {
    for (const exponent of [1, 2, 5, 10, 16]) {
      const start = 2n ** BigInt(exponent);
      const result = iterate(start);
      expect(result.totalStoppingTime).toBe(exponent);
      expect(result.peak).toBe(start.toString());
      expect(result.oddCount).toBe(0);
      expect(result.evenCount).toBe(exponent);
      expect(result.stoppingTime).toBe(1);
    }
  });
});

describe("limits and cycles", () => {
  it("stops at a step limit without calling the run divergent", () => {
    const result = iterate(27n, { maxSteps: 5 });
    expect(result.status).toBe("step-limit");
    expect(result.totalStoppingTime).toBeNull();
    expect(result.steps).toHaveLength(6);
    expect(statusCopy(result).detail.toLowerCase()).toContain("not evidence");
  });

  it("stops at a value limit before recording an oversized term", () => {
    const result = iterate(27n, { maxBits: 10 });
    expect(result.status).toBe("value-limit");
    expect(result.status).not.toBe("reached-1");
    for (const step of result.steps) {
      expect(BigInt(step.value).toString(2).length).toBeLessThanOrEqual(10);
    }
  });

  it("detects the 5n+1 cycle through 13", () => {
    const result = iterate(13n, {
      rule: { multiplier: 5n, addend: 1n },
      maxSteps: 10_000,
    });
    expect(result.status).toBe("cycle");
    expect(cycleValues(result)).toContain("13");
    expect(result.totalStoppingTime).toBeNull();
  });

  it("reports a cycle through 1 for a non-classic rule", () => {
    const result = iterate(1n, { rule: { multiplier: 5n, addend: 1n } });
    expect(result.status).toBe("cycle");
    expect(cycleValues(result)[0]).toBe("1");
  });

  it("rejects an even multiplier", () => {
    expect(parseRule("4", "1")).toBeNull();
    expect(parseRule("5", "1")).toEqual({ multiplier: 5n, addend: 1n });
  });
});

describe("reverse tree", () => {
  it("sends every predecessor forward to its child", () => {
    for (let value = 1n; value <= 200n; value += 1n) {
      for (const predecessor of predecessors(value)) {
        expect(applyRule(predecessor.value).next).toBe(value);
      }
    }
  });

  it("keeps the doubling edge and drops the 4 → 2 → 1 back-edge", () => {
    expect(predecessors(1n).map((item) => item.value)).toEqual([2n]);
    expect(predecessors(4n).map((item) => item.value)).toEqual([8n]);
    expect(predecessors(16n).map((item) => item.value)).toEqual([32n, 5n]);
  });
});

describe("range scans", () => {
  it("reaches 1 for every start from 1 through 20", async () => {
    const { rows, cancelled } = await scanRangeAsync(1n, 20n, { maxSteps: 10_000 });
    expect(cancelled).toBe(false);
    expect(rows).toHaveLength(20);
    expect(rows.every((row) => row.status === "reached-1")).toBe(true);
  });
});
