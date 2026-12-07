import { scanRangeAsync } from "@/lib/collatz/range";
import { iterateCancellable, parseRule } from "@/lib/collatz/sequence";
import type { WorkerRequest, WorkerResponse } from "@/lib/workers/protocol";

const cancelled = new Set<string>();

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
};

scope.onmessage = (event) => {
  const message = event.data;

  if (message.type === "cancel") {
    cancelled.add(message.targetId);
    return;
  }

  const rule = parseRule(message.multiplier, message.addend);
  if (!rule) {
    scope.postMessage({
      type: "error",
      id: message.id,
      message: "The odd step needs a positive odd multiplier and an integer addend.",
    });
    return;
  }

  if (message.type === "sequence") {
    void iterateCancellable(
      BigInt(message.start),
      { maxSteps: message.maxSteps, maxBits: message.maxBits, rule },
      () => cancelled.has(message.id),
    ).then((outcome) => {
      cancelled.delete(message.id);
      if (outcome.cancelled) {
        scope.postMessage({ type: "error", id: message.id, message: "cancelled" });
        return;
      }
      scope.postMessage({ type: "sequence", id: message.id, result: outcome.result });
    });
    return;
  }

  void scanRangeAsync(
    BigInt(message.from),
    BigInt(message.to),
    {
      maxSteps: message.maxSteps,
      maxBits: message.maxBits,
      maxCount: message.maxCount,
      rule,
    },
    () => cancelled.has(message.id),
    (done, total) => {
      scope.postMessage({ type: "progress", id: message.id, done, total });
    },
  ).then((outcome) => {
    cancelled.delete(message.id);
    scope.postMessage({
      type: "range",
      id: message.id,
      rows: outcome.rows,
      cancelled: outcome.cancelled,
    });
  });
};
