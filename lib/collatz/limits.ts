export const DEFAULT_LIMITS = {
  maxSteps: 100_000,
  maxBits: 16_384,
  maxBatch: 50_000,
  maxTreeDepth: 8,
  maxTreeNodes: 400,
} as const;

export const PLAYBACK_SPEEDS = [0.5, 1, 2, 4, 8] as const;

export type PlaybackSpeed = (typeof PLAYBACK_SPEEDS)[number];

/** Single orbits above this size leave the main thread. */
export function prefersWorker(start: string, maxSteps: number): boolean {
  return start.length > 180 || maxSteps > DEFAULT_LIMITS.maxSteps;
}

export function clampSteps(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_LIMITS.maxSteps;
  return Math.min(1_000_000, Math.max(10, Math.round(value)));
}

export function clampBits(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_LIMITS.maxBits;
  return Math.min(100_000, Math.max(8, Math.round(value)));
}
