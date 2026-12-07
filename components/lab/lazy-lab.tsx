"use client";

import dynamic from "next/dynamic";

export const LazyLab = dynamic(
  () => import("@/components/lab/lab-experience").then((mod) => mod.LabExperience),
  {
    ssr: false,
    loading: () => <p className="px-6 py-10 text-zinc-400">Preparing the laboratory…</p>,
  },
);
