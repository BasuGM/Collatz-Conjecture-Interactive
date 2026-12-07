"use client";

import { useSyncExternalStore } from "react";
import { usePreferences, type MotionPreference } from "@/lib/store/preferences";

function subscribe(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function systemReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useMotionAllowed() {
  const reduced = useSyncExternalStore(subscribe, systemReduced, () => false);
  const override = usePreferences((state) => state.reducedMotion);
  return motionAllowed(override, reduced);
}

function motionAllowed(override: MotionPreference, reduced: boolean) {
  if (override === "system") return !reduced;
  return override === "allow";
}
