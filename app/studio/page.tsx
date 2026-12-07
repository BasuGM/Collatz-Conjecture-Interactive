import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import { parseScale, parseSpeed, parseStartParam } from "@/lib/collatz/share";

export const metadata: Metadata = { title: "Studio" };

type Query = Record<string, string | string[] | undefined>;

export default function StudioPage({ searchParams }: { searchParams: Promise<Query> }) {
  return (
    <>
      <PageHero
        kicker="Collatz Studio"
        title="Walk an orbit, one exact step at a time."
        lede="Type any positive integer. The studio uses arbitrary precision, shows every transformation, and keeps a shareable link. A limit is a stopped computation, not a proof of divergence."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Opening the studio…</p>}>
        <StudioSearch searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function StudioSearch({ searchParams }: { searchParams: Promise<Query> }) {
  const params = await searchParams;
  return (
    <StudioWorkspace
      initialStart={parseStartParam(params.n, "27")}
      initialScale={parseScale(params.scale)}
      initialSpeed={parseSpeed(params.speed)}
    />
  );
}
