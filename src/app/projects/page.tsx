import type { Metadata } from 'next';
import { getProjectsPage } from '@/lib/home-data';
import { SITE_URL } from '@/lib/seo';
import ProjectsPageContent from './ProjectsPageContent';
import { PROJECTS_PAGE_SIZE } from './page-size';

type Props = { searchParams: Promise<{ page?: string | string[]; q?: string | string[] }> };

const pageNumber = (page?: string | string[]) => Math.max(1, parseInt(String(page ?? '1'), 10) || 1);

/** Page 2 and up list different projects, so each one is its own page for search engines. */
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { page: raw, q } = await searchParams;
  const page = pageNumber(raw);
  if (page === 1 || q || !(await getProjectsPage(page, PROJECTS_PAGE_SIZE))) return {};
  return {
    title: `Projects & Case Studies, Page ${page}`,
    description: `Page ${page} of our projects: more case studies of websites, mobile apps, SaaS platforms and AI tools designed and built by the Pixalbotics team.`,
    alternates: { canonical: `${SITE_URL}/projects?page=${page}` },
  };
}

/** The first list is rendered on the server, so crawlers that do not run JavaScript see every project link. */
export default async function ProjectsPage({ searchParams }: Props) {
  const { page: raw, q } = await searchParams;
  const page = pageNumber(raw);
  const list = q ? null : await getProjectsPage(page, PROJECTS_PAGE_SIZE);
  return <ProjectsPageContent initial={list ? { ...list, page } : null} />;
}
