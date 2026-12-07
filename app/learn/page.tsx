import type { Metadata } from "next";
import { LearnExperience } from "@/components/learn/learn-experience";

export const metadata: Metadata = { title: "Learn" };

export default function LearnPage() {
  return <LearnExperience />;
}
