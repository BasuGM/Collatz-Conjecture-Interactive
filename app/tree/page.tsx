import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { ChartFallback } from "@/components/viz/chart-fallback";
import { TreeSearch } from "./tree-search";

export const metadata: Metadata = { title: "Tree" };

export default function TreePage() {
  return (
    <>
      <PageHero
        kicker="Collatz tree"
        title="Every number that falls to 1 has a branch above it."
        lede="The tree grows backward from 1. Doubling is always a parent. Sometimes an odd integer is too, when 3n + 1 lands exactly here. The cycle’s back-edge is left out."
      />
      <Suspense fallback={<ChartFallback label="Growing the tree from 1…" />}>
        <TreeSearch />
      </Suspense>
    </>
  );
}
