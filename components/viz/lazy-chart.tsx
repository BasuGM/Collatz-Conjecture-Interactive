"use client";

import dynamic from "next/dynamic";
import { ChartFallback } from "@/components/viz/chart-fallback";

export const LazyTrajectoryChart = dynamic(
  () => import("@/components/viz/trajectory-chart").then((mod) => mod.TrajectoryChart),
  { ssr: false, loading: () => <ChartFallback /> },
);
