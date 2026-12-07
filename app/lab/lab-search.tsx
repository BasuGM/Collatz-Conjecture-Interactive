"use client";

import { useSearchParams } from "next/navigation";
import { LazyLab } from "@/components/lab/lazy-lab";
import { parseStartParam } from "@/lib/collatz/share";

export function LabSearch() {
  const params = useSearchParams();
  return (
    <LazyLab
      initialFrom={parseStartParam(params.get("from") ?? undefined, "1")}
      initialTo={parseStartParam(params.get("to") ?? undefined, "256")}
    />
  );
}
