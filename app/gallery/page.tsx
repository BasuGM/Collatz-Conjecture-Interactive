import type { Metadata } from "next";
import { EpisodeCard, PageHero, Shelf } from "@/components/layout/primitives";
import { gallery } from "@/content/gallery";

export const metadata: Metadata = { title: "Gallery" };

export default function GalleryPage() {
  return (
    <>
      <PageHero
        kicker="Mathematical gallery"
        title="Orbits worth stopping for."
        lede="Short falls, long climbs, record-setters, and the calm powers of two. Every card opens a player. Every statistic was computed, and every statistic has a range."
      />
      {gallery.categories.map((category) => (
        <Shelf key={category.id} eyebrow={category.title} title={category.description}>
          {category.entries.map((entry) => (
            <EpisodeCard
              key={entry.slug}
              href={`/gallery/${entry.slug}`}
              kicker={entry.totalStoppingTime == null ? "Unresolved" : `${entry.totalStoppingTime} steps`}
              title={entry.title}
              copy={entry.blurb}
            />
          ))}
        </Shelf>
      ))}
    </>
  );
}
