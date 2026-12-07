"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type HistoryState = {
  recent: string[];
  remember: (start: string) => void;
};

export const useHistory = create<HistoryState>()(
  persist(
    (set, get) => ({
      recent: [],
      remember: (start) => {
        if (!/^[1-9]\d*$/.test(start)) return;
        const recent = [start, ...get().recent.filter((item) => item !== start)].slice(0, 12);
        set({ recent });
      },
    }),
    { name: "collatz-history", skipHydration: true },
  ),
);
