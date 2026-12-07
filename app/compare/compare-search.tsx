"use client";

import { useSearchParams } from "next/navigation";
import { CompareWorkspace } from "@/components/compare/compare-workspace";
import { parseScale, parseStartList } from "@/lib/collatz/share";

export function CompareSearch() {
  const params = useSearchParams();
  return (
    <CompareWorkspace
      initialStarts={parseStartList(params.get("n") ?? undefined, ["7", "27", "97"])}
      initialScale={parseScale(params.get("scale") ?? undefined)}
    />
  );
}
