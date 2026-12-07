import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { CompareSearch } from "./compare-search";

export const metadata: Metadata = { title: "Compare" };

export default function ComparePage() {
  return (
    <>
      <PageHero
        kicker="Sequence comparison"
        title="Race several integers toward 1."
        lede="Each series advances by one real transformation at a time. The first to reach 1 is the one with the shorter orbit, not the one drawn in a brighter color."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Lining up the sequences…</p>}>
        <CompareSearch />
      </Suspense>
    </>
  );
}
