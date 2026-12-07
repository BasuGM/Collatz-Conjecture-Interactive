import data from "@/content/gallery.json";

export type GalleryEntry = {
  slug: string;
  n: string;
  title: string;
  blurb: string;
  totalStoppingTime: number | null;
  peak: string;
  status: string;
};

export type GalleryCategory = {
  id: string;
  title: string;
  description: string;
  entries: GalleryEntry[];
};

export const gallery = data as { categories: GalleryCategory[] };

export function allEntries() {
  return gallery.categories.flatMap((category) =>
    category.entries.map((entry) => ({
      ...entry,
      categoryId: category.id,
      categoryTitle: category.title,
    })),
  );
}

export function findEntry(slug: string) {
  return allEntries().find((entry) => entry.slug === slug) ?? null;
}
