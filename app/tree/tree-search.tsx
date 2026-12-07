"use client";

import { useSearchParams } from "next/navigation";
import { LazyCollatzTree } from "@/components/tree/lazy-tree";
import { DEFAULT_LIMITS } from "@/lib/collatz/limits";
import { parseStartParam } from "@/lib/collatz/share";

export function TreeSearch() {
  const params = useSearchParams();
  const depth = Math.min(DEFAULT_LIMITS.maxTreeDepth, Math.max(1, Number(params.get("depth")) || 4));
  return <LazyCollatzTree initialDepth={depth} initialPath={parseStartParam(params.get("n") ?? undefined, "")} />;
}
