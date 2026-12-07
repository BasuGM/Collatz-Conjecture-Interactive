import type { RangeRow } from "@/lib/collatz/range";
import type { SequenceResult } from "@/lib/collatz/sequence";

export type WorkerRequest =
  | {
      type: "sequence";
      id: string;
      start: string;
      maxSteps: number;
      maxBits: number;
      multiplier: string;
      addend: string;
    }
  | {
      type: "range";
      id: string;
      from: string;
      to: string;
      maxSteps: number;
      maxBits: number;
      maxCount: number;
      multiplier: string;
      addend: string;
    }
  | { type: "cancel"; targetId: string };

export type WorkerResponse =
  | { type: "sequence"; id: string; result: SequenceResult }
  | { type: "range"; id: string; rows: RangeRow[]; cancelled: boolean }
  | { type: "progress"; id: string; done: number; total: number }
  | { type: "error"; id: string; message: string };
