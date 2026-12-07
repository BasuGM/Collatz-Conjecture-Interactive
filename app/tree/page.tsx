import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { LazyCollatzTree } from "@/components/tree/lazy-tree";
import { ChartFallback } from "@/components/viz/chart-fallback";
import { DEFAULT_LIMITS } from "@/lib/collatz/limits";
import { parseStartParam } from "@/lib/collatz/share";

export const metadata: Metadata = { title: "Tree" };

type Query = Record<string, string | string[] | undefined>;

export default function TreePage({ searchParams }: { searchParams: Promise<Query> }) {
  return (
    <>
      <PageHero
        kicker="Collatz tree"
        title="Every number that falls to 1 has a branch above it."
        lede="The tree grows backward from 1. Doubling is always a parent. Sometimes an odd integer is too, when 3n + 1 lands exactly here. The cycle’s back-edge is left out."
      />
      <Suspense fallback={<ChartFallback label="Growing the tree from 1…" />}>
        <TreeSearch searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function TreeSearch({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  const raw = Array.isArray(params.depth) ? params.depth[0] : params.depth;
  const depth = Math.min(DEFAULT_LIMITS.maxTreeDepth, Math.max(1, Number(raw) || 4));
  return <LazyCollatzTree initialDepth={depth} initialPath={parseStartParam(params.n, "")} />;
}
