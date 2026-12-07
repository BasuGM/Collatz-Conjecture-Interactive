import type { Metadata } from "next";
import { PageHero } from "@/components/layout/primitives";
import { LegendaryExperience } from "@/components/legendary/legendary-experience";

export const metadata: Metadata = { title: "The Legendary 27" };

export default function LegendaryPage() {
  return (
    <>
      <PageHero
        kicker="The legendary 27"
        title="A small start. A long, unruly climb."
        lede="Twenty-seven takes 111 steps and rises to 9,232. Then it falls into the same 4 → 2 → 1 cycle as everything else we have been able to finish."
      />
      <LegendaryExperience />
    </>
  );
}
