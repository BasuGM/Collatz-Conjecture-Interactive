import Link from "next/link";
import { HeroCanvas } from "@/components/landing/hero-canvas";
import { EpisodeCard, Shelf } from "@/components/layout/primitives";
import { Button } from "@/components/ui/button";
import { chapters } from "@/content/chapters";
import { gallery } from "@/content/gallery";
import { formatInteger } from "@/lib/collatz/format";
import { iterate } from "@/lib/collatz/sequence";

const popularStarts = ["1", "2", "3", "6", "7", "27", "97"];

export default function HomePage() {
  const popular = popularStarts.map((start) => {
    const result = iterate(BigInt(start));
    return { start, steps: result.totalStoppingTime, peak: result.peak };
  });
  const records = gallery.categories.find((category) => category.id === "records");

  return (
    <div>
      <section className="relative min-h-[calc(100svh-4rem)] overflow-hidden">
        <HeroCanvas />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,20,20,0.2)_0%,rgba(20,20,20,0.78)_58%,#141414_100%)] lg:bg-[linear-gradient(90deg,#141414_0%,rgba(20,20,20,0.94)_32%,rgba(20,20,20,0.72)_52%,rgba(20,20,20,0.18)_78%,transparent_100%)]" />
        <div className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-end px-6 py-12 sm:px-10 md:px-12 md:py-16 lg:justify-center lg:px-16 lg:py-20 xl:px-20">
          <div className="max-w-xl sm:max-w-2xl lg:max-w-3xl xl:max-w-4xl">
            <p className="text-xs uppercase tracking-[0.28em] text-accent">An unsolved problem</p>
            <h1 data-testid="hero-title" className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl">
              Collatz
            </h1>
            <p className="mt-4 max-w-xl text-2xl leading-snug text-zinc-100 sm:text-3xl xl:max-w-3xl xl:text-4xl xl:leading-tight">
              Two simple rules. Infinite numbers. One unsolved mystery.
            </p>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-300 sm:text-lg sm:leading-8 xl:max-w-2xl xl:text-xl">
              Halve the even numbers. Send an odd number n to 3n + 1. Every journey anyone has finished comes back to 1, and nobody has proved that all of them do.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/studio" data-testid="start-exploring">
                  Start Exploring
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/learn" data-testid="learn-more">
                  Learn More
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Shelf eyebrow="Featured" title="Mathematical journeys">
        <EpisodeCard href="/legendary-27" kicker="Case study" title="The legendary 27" copy="111 steps and a climb to 9,232. The early terms never warn you." />
        <EpisodeCard href="/compare?n=26,27,28" kicker="Neighbors" title="26, 27, and 28" copy="Three consecutive integers. Three different shapes." />
        <EpisodeCard href="/gallery/powers-1024" kicker="A straight fall" title="1,024" copy="A power of two only divides by two. The mystery lives everywhere else." />
        <EpisodeCard href="/tree" kicker="Looking backward" title="The tree above 1" copy="Every integer that reaches 1 has a branch somewhere above the cycle." />
      </Shelf>

      <Shelf eyebrow="Episodes" title="Learn the conjecture">
        {chapters.map((chapter) => (
          <EpisodeCard
            key={chapter.id}
            href={`/learn#${chapter.id}`}
            kicker={`Episode ${chapter.episode}`}
            title={chapter.title}
            copy={chapter.summary}
          />
        ))}
      </Shelf>

      <Shelf eyebrow="Try these" title="Popular starting numbers">
        {popular.map((item) => (
          <EpisodeCard
            key={item.start}
            href={`/studio?n=${item.start}`}
            kicker={`${item.steps ?? 0} ${item.steps === 1 ? "step" : "steps"}`}
            title={formatInteger(item.start)}
            copy={`Peaks at ${formatInteger(item.peak)}. Open the orbit and walk it one step at a time.`}
          />
        ))}
      </Shelf>

      {records ? (
        <Shelf eyebrow="Records in a finite range" title={records.title}>
          {records.entries.map((entry) => (
            <EpisodeCard key={entry.slug} href={`/gallery/${entry.slug}`} kicker={records.title} title={entry.title} copy={entry.blurb} />
          ))}
        </Shelf>
      ) : null}
    </div>
  );
}
