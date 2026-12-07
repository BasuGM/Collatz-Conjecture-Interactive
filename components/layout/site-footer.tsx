"use client";

import Link from "next/link";
import { usePreferences, type MotionPreference } from "@/lib/store/preferences";

const MODES: { id: MotionPreference; label: string }[] = [
  { id: "system", label: "System" },
  { id: "reduce", label: "Reduce" },
  { id: "allow", label: "Allow" },
];

export function SiteFooter() {
  const reducedMotion = usePreferences((state) => state.reducedMotion);
  const update = usePreferences((state) => state.update);

  return (
    <footer className="mt-16 border-t border-line px-6 py-10 text-sm text-zinc-400 sm:px-10 md:px-12 lg:px-16 xl:px-20">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl space-y-2">
          <p className="tracking-[0.18em] text-white">COLLATZ</p>
          <p>
            A checked computation is evidence about the numbers you tried. Evidence is not a proof of the conjecture.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2" role="group" aria-label="Motion preference">
            <span className="text-xs uppercase tracking-[0.16em]">Motion</span>
            {MODES.map((mode) => (
              <button
                key={mode.id}
                type="button"
                aria-pressed={reducedMotion === mode.id}
                onClick={() => update({ reducedMotion: mode.id })}
                className={`rounded-md px-3 py-2 ${reducedMotion === mode.id ? "bg-white text-black" : "bg-white/5 text-zinc-200"}`}
              >
                {mode.label}
              </button>
            ))}
          </div>
          <Link href="/mystery" className="text-zinc-200 hover:text-white">
            Read the unsolved mystery
          </Link>
        </div>
      </div>
    </footer>
  );
}
