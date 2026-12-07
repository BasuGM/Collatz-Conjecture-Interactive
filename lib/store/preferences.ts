"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { clampBits, clampSteps, DEFAULT_LIMITS, type PlaybackSpeed } from "@/lib/collatz/limits";

export type MotionPreference = "system" | "reduce" | "allow";

type PreferenceValues = {
  reducedMotion: MotionPreference;
  scale: "linear" | "log";
  speed: PlaybackSpeed;
  maxSteps: number;
  maxBits: number;
};

type Preferences = PreferenceValues & {
  update: (partial: Partial<PreferenceValues>) => void;
};

export const usePreferences = create<Preferences>()(
  persist(
    (set) => ({
      reducedMotion: "system",
      scale: "linear",
      speed: 1,
      maxSteps: DEFAULT_LIMITS.maxSteps,
      maxBits: DEFAULT_LIMITS.maxBits,
      update: (partial) =>
        set({
          ...partial,
          ...(partial.maxSteps !== undefined ? { maxSteps: clampSteps(partial.maxSteps) } : {}),
          ...(partial.maxBits !== undefined ? { maxBits: clampBits(partial.maxBits) } : {}),
        }),
    }),
    { name: "collatz-preferences", skipHydration: true },
  ),
);
