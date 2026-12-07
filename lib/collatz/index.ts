export { DEFAULT_LIMITS, PLAYBACK_SPEEDS, prefersWorker } from "@/lib/collatz/limits";
export {
  CLASSIC_RULE,
  applyRule,
  bitLength,
  cycleValues,
  explainTransition,
  formatRule,
  isClassicRule,
  iterate,
  iterateCancellable,
  parseRule,
  sequenceToText,
  statusCopy,
} from "@/lib/collatz/sequence";
export type {
  IterateOptions,
  Rule,
  SequenceResult,
  SequenceStatus,
  SequenceStep,
  StepApplied,
} from "@/lib/collatz/sequence";
export { predecessors } from "@/lib/collatz/reverse";
export type { Predecessor } from "@/lib/collatz/reverse";
export { chartCoordinate, formatInteger, isEvenDecimal, parsePositiveInteger, randomStart } from "@/lib/collatz/format";
export { compareQuery, parseScale, parseSpeed, parseStartList, parseStartParam, studioQuery } from "@/lib/collatz/share";
export { scanRangeAsync, summarize } from "@/lib/collatz/range";
export type { RangeRow } from "@/lib/collatz/range";
