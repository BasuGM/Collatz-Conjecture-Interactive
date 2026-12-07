import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { SimulatorSearch } from "./simulator-search";

export const metadata: Metadata = { title: "Alternative rules" };

export default function SimulatorPage() {
  return (
    <>
      <PageHero
        kicker="Alternative rules"
        title="Change the odd step. Watch what the experiment does."
        lede="3n + 1 is the conjecture. 5n + 1 and 7n + 1 are toys with different behavior. A cycle in a toy is not a verdict on the original problem."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Setting up the experiment…</p>}>
        <SimulatorSearch />
      </Suspense>
    </>
  );
}
