"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type ChallengeState = {
  correct: string[];
  markCorrect: (id: string) => void;
  reset: () => void;
};

export const useChallengeProgress = create<ChallengeState>()(
  persist(
    (set, get) => ({
      correct: [],
      markCorrect: (id) => {
        if (get().correct.includes(id)) return;
        set({ correct: [...get().correct, id] });
      },
      reset: () => set({ correct: [] }),
    }),
    { name: "collatz-challenges", skipHydration: true },
  ),
);
