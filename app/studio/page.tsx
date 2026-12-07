import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { StudioSearch } from "./studio-search";

export const metadata: Metadata = { title: "Studio" };

export default function StudioPage() {
  return (
    <>
      <PageHero
        kicker="Collatz Studio"
        title="Walk an orbit, one exact step at a time."
        lede="Type any positive integer. The studio uses arbitrary precision, shows every transformation, and keeps a shareable link. A limit is a stopped computation, not a proof of divergence."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Opening the studio…</p>}>
        <StudioSearch />
      </Suspense>
    </>
  );
}
