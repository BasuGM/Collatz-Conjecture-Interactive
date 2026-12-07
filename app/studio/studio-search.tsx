"use client";

import { useSearchParams } from "next/navigation";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import { parseScale, parseSpeed, parseStartParam } from "@/lib/collatz/share";

export function StudioSearch() {
  const params = useSearchParams();
  return (
    <StudioWorkspace
      initialStart={parseStartParam(params.get("n") ?? undefined, "27")}
      initialScale={parseScale(params.get("scale") ?? undefined)}
      initialSpeed={parseSpeed(params.get("speed") ?? undefined)}
    />
  );
}
