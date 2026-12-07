"use client";

import { useEffect, useState } from "react";

export function usePlayback(length: number, speed: number, resetKey: string, animate = true) {
  const safeLength = Math.max(1, length);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seenKey, setSeenKey] = useState(resetKey);

  if (seenKey !== resetKey) {
    setSeenKey(resetKey);
    setIndex(0);
    setPlaying(false);
  }

  if (!animate && playing) {
    setPlaying(false);
  }

  useEffect(() => {
    if (!playing || !animate) return;
    // 1× moves one step every 420ms. Faster settings skip ahead on that same beat
    // so 4× and 8× stay responsive instead of rebuilding the chart dozens of times a second.
    const stride = speed >= 1 ? speed : 1;
    const delay = speed >= 1 ? 420 : Math.round(420 / speed);
    const timer = window.setInterval(() => {
      setIndex((current) => {
        if (current >= safeLength - 1) {
          setPlaying(false);
          return current;
        }
        const next = Math.min(safeLength - 1, current + stride);
        if (next >= safeLength - 1) setPlaying(false);
        return next;
      });
    }, delay);
    return () => window.clearInterval(timer);
  }, [animate, playing, safeLength, speed]);

  return {
    index: Math.min(index, safeLength - 1),
    setIndex,
    playing,
    setPlaying,
    restart: () => {
      setIndex(0);
      setPlaying(animate);
    },
  };
}
