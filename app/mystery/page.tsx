import type { Metadata } from "next";
import { PageHero } from "@/components/layout/primitives";
import { furtherReading, mysterySections } from "@/content/mystery";

export const metadata: Metadata = { title: "The Unsolved Mystery" };

export default function MysteryPage() {
  return (
    <>
      <PageHero
        kicker="The unsolved mystery"
        title="Simple to state. Still not proved."
        lede="The Collatz conjecture has been checked far beyond any number you will type here. A finite check, however far it goes, is not a proof."
      />
      <article className="mx-auto max-w-3xl space-y-12 px-6 py-12 sm:px-10 lg:max-w-4xl">
        {mysterySections.map((section) => (
          <section key={section.id} className="space-y-4">
            <h2 className="text-3xl font-semibold">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="text-lg leading-8 text-zinc-200">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <p data-testid="mystery-evidence" className="text-lg leading-8 text-white">
          Checked ranges and finished orbits are evidence. Evidence is not a proof.
        </p>
        <section className="space-y-3">
          <h2 className="text-3xl font-semibold">Further reading</h2>
          <ul className="space-y-2">
            {furtherReading.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-zinc-100 underline decoration-accent underline-offset-4" target="_blank" rel="noreferrer">
                  {item.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </>
  );
}
