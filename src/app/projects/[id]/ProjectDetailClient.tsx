'use client';

import React, { useEffect, useState } from 'react';
import PageHero from '@/components/PageHero';
import ProjectDetailGallery from '@/components/projects/ProjectDetailGallery';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { getAssetUrl, getDisplayImageUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import { ArrowLeftIcon } from '@/components/ui/Icons';
import { images } from '@/images';
import Stage3D from '@/components/motion/Stage3D';

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return s;
  }
}

function getProjectImage(project: Project) {
  const url = getProjectDisplayImage(project);
  if (url) return url;
  return images.robots.solution1;
}

interface Props {
  id: string;
  initialProject: Project | null;
}

const ease = [0.16, 1, 0.3, 1] as const;

export default function ProjectDetailClient({ id, initialProject }: Props) {
  const [project, setProject] = useState<Project | null>(initialProject);
  const [loading, setLoading] = useState(!initialProject);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (initialProject) return;
    projectsApi
      .getById(id)
      .then((res) => {
        setProject(res.data?.project ?? null);
        setNotFound(!res.data?.project);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id, initialProject]);

  if (loading) {
    return (
      <main className="min-h-[70vh] overflow-x-hidden bg-night">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-8 h-4 w-40 animate-pulse rounded-full bg-white/10" />
          <div className="relative overflow-hidden rounded-3xl bg-white/5">
            <div className="aspect-[16/10] min-h-[220px] w-full animate-pulse bg-white/10" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound || !project) {
    return (
      <>
        <PageHero title="Project Not Found" description="The project you are looking for does not exist." badge="Project" topic="backend" />
        <section className="bg-paper py-16">
          <div className="mx-auto max-w-[860px] px-5">
            <EmptyState message="This project does not exist or was removed." showSubtitle={false} />
            <div className="mt-6 text-center">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
              >
                <ArrowLeftIcon size={16} />
                Back to Projects
              </Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  const imageSrc = getProjectImage(project);
  const coverOnlyUrl = getDisplayImageUrl(project);
  const galleryUrls = (project.images ?? [])
    .map((p) => getAssetUrl(p))
    .filter(Boolean)
    .filter((url) => !coverOnlyUrl || url !== coverOnlyUrl);

  return (
    <main className="overflow-x-hidden bg-night text-white">
      <header className="sticky top-0 z-30 border-b border-night-line bg-night/80 backdrop-blur-xl">
        <div className="mx-auto flex min-w-0 max-w-[1360px] items-center justify-between gap-3 px-5 py-3 sm:px-8 lg:px-12">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-medium text-white/70 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeftIcon className="transition-transform group-hover:-translate-x-0.5" size={16} />
            All projects
          </Link>
          <span className="hidden text-xs font-medium uppercase tracking-[0.2em] text-white/40 sm:inline">Case study</span>
        </div>
      </header>

      <section className="relative">
        <div className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen max-w-[100vw]">
          <div className="relative mx-auto h-[min(70vh,880px)] min-h-[220px] w-full max-w-[1800px] sm:h-[min(78vh,880px)] sm:min-h-[280px] md:min-h-[360px]">
            <Image
              src={imageSrc}
              alt={project.name}
              fill
              priority
              className="object-cover object-center"
              sizes="100vw"
              unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[var(--night)] via-[color-mix(in_srgb,var(--night)_55%,transparent)] to-[color-mix(in_srgb,var(--night)_35%,transparent)]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[color-mix(in_srgb,var(--night)_80%,transparent)] via-transparent to-[color-mix(in_srgb,var(--night)_40%,transparent)]" />
          </div>
        </div>
        <div className="relative z-10 mx-auto -mt-20 max-w-4xl px-5 pb-12 text-center sm:-mt-32 sm:pb-16 md:-mt-40 md:pb-20">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-[#8fa5ff]">Selected work</p>
            <h1 className="mt-3 break-words text-balance font-display text-2xl font-semibold leading-[1.1] tracking-[-0.04em] text-white sm:mt-4 sm:text-4xl md:text-5xl lg:text-6xl">
              {project.name}
            </h1>
            <p className="mt-4 text-sm tabular-nums text-white/50">{formatDate(project.createdAt)}</p>
          </motion.div>
        </div>
      </section>

      <div className="relative rounded-t-[1.5rem] bg-paper pb-14 pt-6 text-ink sm:rounded-t-[2rem] sm:pb-20 sm:pt-8 md:rounded-t-[2.5rem] md:pb-28 md:pt-10">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="flex min-w-0 flex-col gap-10 sm:gap-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-12 xl:gap-16">
            <Stage3D
              tilt={6}
              depth={40}
              className={`order-1 min-w-0 w-full ${galleryUrls.length > 0 ? 'lg:col-span-5' : 'lg:col-span-12 lg:mx-auto lg:max-w-3xl'}`}
            >
              <motion.article
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease }}
                className="project-overview-article relative overflow-hidden rounded-[26px] border border-line bg-surface px-5 py-8 sm:px-8 sm:py-10"
              >
                <div className="pointer-events-none absolute left-0 top-0 h-full w-[3px] bg-brand" aria-hidden />
                <div className="relative">
                  <p className="inline-flex rounded-full bg-brand/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand">
                    Overview
                  </p>
                  <h2 className="mt-3 font-display text-xl font-semibold tracking-tight sm:text-2xl">About this project</h2>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Story, scope, and what we shipped.</p>
                  {project.description ? (
                    <div
                      className="rich-content project-overview-content mt-7 text-[1.0625rem] leading-[1.82] text-ink-soft"
                      dangerouslySetInnerHTML={{ __html: project.description }}
                    />
                  ) : (
                    <p className="mt-7 text-muted">No description available.</p>
                  )}
                </div>
              </motion.article>
            </Stage3D>

            {galleryUrls.length > 0 ? (
              <div className="order-2 min-w-0 w-full lg:col-span-7" data-aos="fade-up">
                <ProjectDetailGallery projectName={project.name} urls={galleryUrls} />
              </div>
            ) : null}
          </div>

          <div className="mt-12 flex justify-center sm:mt-16">
            <Link
              href="/projects"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-line bg-surface px-6 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
            >
              <ArrowLeftIcon size={16} />
              Back to all projects
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
