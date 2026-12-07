"use client";

import { useCallback, useEffect, useRef } from "react";
import type { RangeRow } from "@/lib/collatz/range";
import type { Rule, SequenceResult } from "@/lib/collatz/sequence";
import type { WorkerResponse } from "@/lib/workers/protocol";

type RangeHandlers = {
  onProgress?: (done: number, total: number) => void;
  onDone: (outcome: { rows: RangeRow[]; cancelled: boolean }) => void;
  onError: (message: string) => void;
};

export function useCollatzWorker() {
  const workerRef = useRef<Worker | null>(null);
  const ranges = useRef(new Map<string, RangeHandlers>());
  const sequences = useRef(
    new Map<string, { resolve: (result: SequenceResult) => void; reject: (error: Error) => void }>(),
  );

  const ensure = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker(new URL("./collatz.worker.ts", import.meta.url));
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const message = event.data;
      if (message.type === "progress") {
        ranges.current.get(message.id)?.onProgress?.(message.done, message.total);
        return;
      }
      if (message.type === "range") {
        const handlers = ranges.current.get(message.id);
        ranges.current.delete(message.id);
        handlers?.onDone({ rows: message.rows, cancelled: message.cancelled });
        return;
      }
      if (message.type === "sequence") {
        const handlers = sequences.current.get(message.id);
        sequences.current.delete(message.id);
        handlers?.resolve(message.result);
        return;
      }
      if (message.type === "error") {
        ranges.current.get(message.id)?.onError(message.message);
        ranges.current.delete(message.id);
        sequences.current.get(message.id)?.reject(new Error(message.message));
        sequences.current.delete(message.id);
      }
    };
    workerRef.current = worker;
    return worker;
  }, []);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []);

  const runSequence = useCallback(
    (start: string, maxSteps: number, maxBits: number, rule: Rule) => {
      const id = crypto.randomUUID();
      const worker = ensure();
      const promise = new Promise<SequenceResult>((resolve, reject) => {
        sequences.current.set(id, { resolve, reject });
        worker.postMessage({
          type: "sequence",
          id,
          start,
          maxSteps,
          maxBits,
          multiplier: rule.multiplier.toString(),
          addend: rule.addend.toString(),
        });
      });
      return { id, promise };
    },
    [ensure],
  );

  const runRange = useCallback(
    (
      input: {
        from: string;
        to: string;
        maxSteps: number;
        maxBits: number;
        maxCount: number;
        rule: Rule;
      },
      handlers: RangeHandlers,
    ) => {
      const id = crypto.randomUUID();
      ranges.current.set(id, handlers);
      ensure().postMessage({
        type: "range",
        id,
        from: input.from,
        to: input.to,
        maxSteps: input.maxSteps,
        maxBits: input.maxBits,
        maxCount: input.maxCount,
        multiplier: input.rule.multiplier.toString(),
        addend: input.rule.addend.toString(),
      });
      return id;
    },
    [ensure],
  );

  const cancel = useCallback((id: string) => {
    workerRef.current?.postMessage({ type: "cancel", targetId: id });
  }, []);

  return { runSequence, runRange, cancel };
}
