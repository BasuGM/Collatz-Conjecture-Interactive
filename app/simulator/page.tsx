import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { SimulatorExperience } from "@/components/simulator/simulator-experience";
import { parseScale, parseStartParam, firstQueryValue } from "@/lib/collatz/share";

export const metadata: Metadata = { title: "Alternative rules" };

type Query = Record<string, string | string[] | undefined>;

export default function SimulatorPage({ searchParams }: { searchParams: Promise<Query> }) {
  return (
    <>
      <PageHero
        kicker="Alternative rules"
        title="Change the odd step. Watch what the experiment does."
        lede="3n + 1 is the conjecture. 5n + 1 and 7n + 1 are toys with different behavior. A cycle in a toy is not a verdict on the original problem."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Setting up the experiment…</p>}>
        <SimulatorSearch searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SimulatorSearch({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  const multiplier = firstQueryValue(params.a);
  const addend = firstQueryValue(params.b);
  return (
    <SimulatorExperience
      initialStart={parseStartParam(params.n, "27")}
      initialMultiplier={multiplier && /^[1-9]\d*$/.test(multiplier) ? multiplier : "3"}
      initialAddend={addend && /^-?\d+$/.test(addend) ? addend : "1"}
      initialScale={parseScale(params.scale)}
    />
  );
}
