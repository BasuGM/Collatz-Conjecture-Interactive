import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GalleryDetail } from "@/components/gallery/gallery-detail";
import { allEntries, findEntry } from "@/content/gallery";

export function generateStaticParams() {
  return allEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = findEntry(slug);
  return { title: entry?.title ?? "Gallery" };
}

export default function GalleryEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<p className="px-6 py-10 text-zinc-400">Opening the sequence…</p>}>
      <GalleryEntry params={params} />
    </Suspense>
  );
}

async function GalleryEntry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = findEntry(slug);
  if (!entry) notFound();
  return <GalleryDetail entry={entry} category={entry.categoryTitle} />;
}
