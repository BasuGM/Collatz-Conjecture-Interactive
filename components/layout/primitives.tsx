import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHero({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="relative overflow-hidden border-b border-line px-6 py-12 sm:px-10 md:px-12 md:py-16 lg:px-16 lg:py-20 xl:px-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(229,9,20,0.2),transparent_46%)]" />
      <div className="relative max-w-3xl xl:max-w-4xl">
        <p className="text-xs uppercase tracking-[0.22em] text-accent">{kicker}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-300 sm:text-lg sm:leading-8">{lede}</p>
      </div>
    </header>
  );
}

export function Shelf({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-12">
      <div className="px-6 sm:px-10 md:px-12 lg:px-16 xl:px-20">
        {eyebrow ? <p className="text-xs uppercase tracking-[0.2em] text-accent">{eyebrow}</p> : null}
        <h2 className="mt-1 text-2xl font-semibold md:text-3xl">{title}</h2>
      </div>
      <div className="relative">
        <div className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pt-1 pb-4 sm:px-10 md:px-12 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-16 xl:grid-cols-4 xl:px-20">
          {children}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#141414] to-transparent lg:hidden" aria-hidden="true" />
      </div>
    </section>
  );
}

export function EpisodeCard({
  href,
  kicker,
  title,
  copy,
}: {
  href: string;
  kicker: string;
  title: string;
  copy: string;
}) {
  return (
    <Link
      href={href}
      className="group relative w-72 shrink-0 snap-start overflow-hidden rounded-md border border-line bg-card transition-transform duration-300 hover:-translate-y-1 hover:border-accent/70 lg:w-full lg:min-w-0"
    >
      <div className="h-28 bg-[linear-gradient(135deg,rgba(229,9,20,0.55),transparent_55%),linear-gradient(#1c1c1c,#111)]" />
      <div className="space-y-2 p-4">
        <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">{kicker}</p>
        <h3 className="text-xl font-semibold group-hover:text-accent">{title}</h3>
        <p className="line-clamp-3 text-sm leading-6 text-zinc-300">{copy}</p>
      </div>
    </Link>
  );
}

export function StatRail({
  items,
}: {
  items: { label: string; value: string; testId?: string }[];
}) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1">
      {items.map((item) => (
        <div key={item.label} className="rounded-md border border-line bg-card/80 px-3 py-3">
          <dt className="text-[11px] uppercase tracking-[0.16em] text-muted">{item.label}</dt>
          <dd data-testid={item.testId} className="mt-1 font-mono text-xl break-all text-white">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Disclaimer({
  children,
  quiet = false,
}: {
  children: ReactNode;
  quiet?: boolean;
}) {
  return (
    <p
      className={cn(
        "rounded-md border px-4 py-3 text-sm leading-6",
        quiet ? "border-line bg-card text-zinc-300" : "border-accent/40 bg-accent/10 text-zinc-100",
      )}
    >
      {children}
    </p>
  );
}
