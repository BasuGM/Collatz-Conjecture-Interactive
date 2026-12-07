import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/primitives";
import { LabSearch } from "./lab-search";

export const metadata: Metadata = { title: "Laboratory" };

export default function LabPage() {
  return (
    <>
      <PageHero
        kicker="Mathematical laboratory"
        title="Census a finite range. Then stop claiming more than that."
        lede="Scan a block of integers in a background worker. The scatter, the distribution, and the heatmap describe that block alone."
      />
      <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Preparing the laboratory…</p>}>
        <LabSearch />
      </Suspense>
    </>
  );
}
