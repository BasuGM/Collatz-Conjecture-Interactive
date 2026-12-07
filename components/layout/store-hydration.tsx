"use client";

import { useEffect } from "react";
import { useChallengeProgress } from "@/lib/store/challenges";
import { useHistory } from "@/lib/store/history";
import { usePreferences } from "@/lib/store/preferences";

export function StoreHydration() {
  useEffect(() => {
    void usePreferences.persist.rehydrate();
    void useHistory.persist.rehydrate();
    void useChallengeProgress.persist.rehydrate();
  }, []);
  return null;
}
