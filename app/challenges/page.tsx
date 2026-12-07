import type { Metadata } from "next";
import { ChallengeBoard } from "@/components/challenges/challenge-board";
import { PageHero } from "@/components/layout/primitives";

export const metadata: Metadata = { title: "Challenges" };

export default function ChallengesPage() {
  return (
    <>
      <PageHero
        kicker="Challenges"
        title="Predict a step. Then let the rules answer."
        lede="Every check is computed from the same integer arithmetic as the studio. A correct guess is stored in this browser. Nothing here is a proof."
      />
      <ChallengeBoard />
    </>
  );
}
