"use client";

import { useSearchParams } from "next/navigation";
import { SimulatorExperience } from "@/components/simulator/simulator-experience";
import { parseScale, parseStartParam } from "@/lib/collatz/share";

export function SimulatorSearch() {
  const params = useSearchParams();
  const multiplier = params.get("a") ?? undefined;
  const addend = params.get("b") ?? undefined;
  return (
    <SimulatorExperience
      initialStart={parseStartParam(params.get("n") ?? undefined, "27")}
      initialMultiplier={multiplier && /^[1-9]\d*$/.test(multiplier) ? multiplier : "3"}
      initialAddend={addend && /^-?\d+$/.test(addend) ? addend : "1"}
      initialScale={parseScale(params.get("scale") ?? undefined)}
    />
  );
}
