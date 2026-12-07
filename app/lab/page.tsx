import type { Metadata } from "next";
import { Suspense } from "react";
import { LazyLab } from "@/components/lab/lazy-lab";
import { PageHero } from "@/components/layout/primitives";
import { parseStartParam } from "@/lib/collatz/share";

export const metadata: Metadata = { title: "Laboratory" };

type Query = Record<string, string | string[] | undefined>;

export default function LabPage({ searchParams }: { searchParams: Promise<Query> }) {
  return (
    <>
      <PageHero
        kicker="Mathematical laboratory"
        title="Census a finite range. Then stop claiming more than that."
        lede="Scan a block of integers in a background worker. The scatter, the distribution, and the heatmap describe that block alone."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Preparing the laboratory…</p>}>
        <LabSearch searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function LabSearch({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  return <LazyLab initialFrom={parseStartParam(params.from, "1")} initialTo={parseStartParam(params.to, "256")} />;
}
