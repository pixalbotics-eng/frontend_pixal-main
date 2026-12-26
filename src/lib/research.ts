import { STUDIES } from "@/content/research";

export interface Study {
  slug: string;
  title: string;
  question: string;
  finding: string;
  area: string;
  publishedAt: string;
  updatedAt: string;
  setup: string;
  files: { label: string; href: string }[];
  sources: { title: string; url: string }[];
  content: string;
}

/** Newest first. */
export const studies: Study[] = [...STUDIES].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const getStudy = (slug: string) => studies.find((s) => s.slug === slug) ?? null;

export const studyDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
