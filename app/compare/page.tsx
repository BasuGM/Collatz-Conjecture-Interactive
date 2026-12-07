import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareWorkspace } from "@/components/compare/compare-workspace";
import { PageHero } from "@/components/layout/primitives";
import { parseScale, parseStartList } from "@/lib/collatz/share";

export const metadata: Metadata = { title: "Compare" };

type Query = Record<string, string | string[] | undefined>;

export default function ComparePage({ searchParams }: { searchParams: Promise<Query> }) {
  return (
    <>
      <PageHero
        kicker="Sequence comparison"
        title="Race several integers toward 1."
        lede="Each series advances by one real transformation at a time. The first to reach 1 is the one with the shorter orbit, not the one drawn in a brighter color."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Lining up the sequences…</p>}>
        <CompareSearch searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CompareSearch({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  return <CompareWorkspace initialStarts={parseStartList(params.n, ["7", "27", "97"])} initialScale={parseScale(params.scale)} />;
}
