"use client";

import dynamic from "next/dynamic";
import { ChartFallback } from "@/components/viz/chart-fallback";

export const LazyCollatzTree = dynamic(
  () => import("@/components/tree/collatz-tree").then((mod) => mod.CollatzTree),
  { ssr: false, loading: () => <ChartFallback label="Growing the tree from 1…" /> },
);
