'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import PageHero from '@/components/PageHero';
import { images } from '@/images';
import ProjectFlipCard, { projectDescriptionPreview } from '@/components/ProjectFlipCard';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import EmptyState from '@/components/ui/EmptyState';
import ListPagination from '@/components/ui/ListPagination';
import { useRefetchOnWindowFocus } from '@/hooks';
import { type PaginationMeta } from '@/lib/pagination';
import { SectionIntro } from '@/components/ui/Section';

const PAGE_SIZE = 9;

function getProjectImage(project: Project, index: number) {
  const url = getProjectDisplayImage(project);
  if (url) return url;
  const fallbacks = [
    images.robots.solution1,
    images.robots.solution2,
    images.robots.solution3,
    images.robots.solution4,
    images.robots.unlockPotential,
    images.robots.smartRetail,
  ];
  return fallbacks[index % fallbacks.length];
}

function ProjectsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const pageFromUrl = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const skipScrollRef = useRef(true);

  const setPage = useCallback(
    (next: number) => {
      const p = Math.max(1, next);
      const params = new URLSearchParams(searchParams.toString());
      if (p <= 1) params.delete('page');
      else params.set('page', String(p));
      const q = params.toString();
      router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const fetchProjects = useCallback(() => {
    setLoading(true);
    projectsApi
      .getAll({ page: pageFromUrl, limit: PAGE_SIZE, sortBy: '-createdAt' })
      .then((res) => {
        const list = res.data?.projects ?? [];
        if (list.length === 0 && pageFromUrl > 1) {
          setPage(1);
          return;
        }
        setProjects(list);
        setPagination(res.pagination ?? null);
      })
      .catch(() => {
        setProjects([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [pageFromUrl, setPage]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useRefetchOnWindowFocus(fetchProjects);

  useEffect(() => {
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return;
    }
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pageFromUrl]);

  return (
    <>
      <PageHero
        title="Our Projects"
        description="Explore our portfolio of cutting-edge solutions that drive business growth and technological excellence"
        badge="Portfolio"
        topic="backend"
        stageVariant="core"
      />

      <section ref={sectionRef} className="relative overflow-hidden bg-paper py-20 text-ink lg:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-night/[0.04] to-transparent"
        />
        <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <SectionIntro
            label="Selected work"
            title={
              <>
                Products we&apos;ve <span className="accent-serif text-brand">shipped</span>
              </>
            }
            lead="Web apps, mobile products, AI systems and CRM builds — real client work with real outcomes. Hover or tap a card to flip."
          />

          {loading ? (
            <div className="mt-16 flex flex-col items-center justify-center py-16 text-muted">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />
              <p>Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-16">
              <EmptyState message="No projects yet." />
            </div>
          ) : (
            <>
              <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {projects.map((project, index) => (
                  <ProjectFlipCard
                    key={project._id}
                    project={project}
                    imageSrc={getProjectImage(project, index)}
                    index={index}
                    descriptionPreview={projectDescriptionPreview(project.description)}
                    imagePriority={index < 3}
                  />
                ))}
              </div>
              <ListPagination meta={pagination} onPageChange={setPage} isLoading={loading} />
            </>
          )}
        </div>
      </section>
    </>
  );
}

function ProjectsPageFallback() {
  return (
    <>
      <PageHero
        title="Our Projects"
        description="Explore our portfolio of cutting-edge solutions that drive business growth and technological excellence"
        badge="Portfolio"
        topic="backend"
        stageVariant="core"
      />
      <section className="bg-paper py-20">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-center px-5 py-16 text-muted">
          <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />
          <p>Loading projects...</p>
        </div>
      </section>
    </>
  );
}

export default function ProjectsPageContent() {
  return (
    <Suspense fallback={<ProjectsPageFallback />}>
      <ProjectsPageInner />
    </Suspense>
  );
}
