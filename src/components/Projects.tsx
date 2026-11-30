'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { images } from '@/images';
import { projectsApi, type Project, getProjectDisplayImage } from '@/api';
import { projectPath } from '@/lib/slug';
import { projectDescriptionPreview } from './ProjectFlipCard';
import { ArrowGlyph } from './ui/Section';
import { useReducedMotionSafe } from './motion/useReducedMotionSafe';
import ScrollCard3D from './motion/ScrollCard3D';

const FALLBACKS = [images.robots.solution1, images.robots.solution2, images.robots.solution3, images.robots.solution4];

function imageFor(project: Project, i: number) {
  return getProjectDisplayImage(project) || FALLBACKS[i % FALLBACKS.length];
}

const TAG_RULES: [RegExp, string][] = [
  [/\bsaas\b/i, 'SaaS'],
  [/\bai\b|agent|chatbot|machine learning/i, 'AI'],
  [/mobile app|\bios\b|android|react native|flutter/i, 'Mobile app'],
  [/e-?commerce|shop|store|checkout/i, 'E-commerce'],
  [/crm|gohighlevel|ghl/i, 'CRM'],
  [/dashboard|analytics|trading/i, 'Dashboard'],
  [/booking|rental|travel/i, 'Booking platform'],
  [/ui\/?ux|design|showcase/i, 'UI/UX'],
  [/web ?app|website|platform/i, 'Web app'],
];

function tagsFor(p: Project) {
  const text = `${p.name} ${p.description ?? ''}`;
  const out: string[] = [];
  for (const [re, t] of TAG_RULES) if (re.test(text) && !out.includes(t)) out.push(t);
  return out.slice(0, 3);
}

export default function Projects({ initialProjects = [] }: { initialProjects?: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const reduce = useReducedMotionSafe();
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start end', 'end start'] });
  const x = useTransform(scrollYProgress, [0.1, 0.9], ['0%', '-35%']);
  const smoothX = useSpring(x, { stiffness: 70, damping: 28 });

  useEffect(() => {
    if (initialProjects.length > 0) {
      setLoading(false);
      return;
    }
    projectsApi
      .getAll({ page: 1, limit: 6, sortBy: '-createdAt' })
      .then((res) => setProjects(res.data?.projects ?? []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [initialProjects.length]);

  const items = projects.slice(0, 6);

  return (
    <section aria-labelledby="work-heading" className="section-shell py-3">
      <div className="section-island-night relative isolate overflow-hidden pb-16 pt-20 lg:pb-24 lg:pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[50vh] w-[70%] -translate-x-1/2 rounded-full bg-[#1d45f5]/30 blur-[140px]"
        />

        <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-12">
          <div data-aos="fade-up">
            <p className="text-sm text-white/55">Selected work</p>
            <h2
              id="work-heading"
              className="mt-3 max-w-3xl font-display text-[clamp(2.2rem,1.3rem+3.2vw,4.2rem)] font-semibold leading-[1] tracking-[-0.04em]"
            >
              Real products, <span className="accent-serif text-[#a9b9ff]">shipped</span> for real clients
            </h2>
          </div>
          <Link
            href="/projects"
            data-aos="fade-up"
            data-aos-delay="80"
            className="group inline-flex min-h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-[#060b2e]"
          >
            All projects <ArrowGlyph className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div ref={trackRef} className="mx-auto mt-14 max-w-[1360px] px-3 sm:px-6 lg:px-10">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[0, 1, 2].map((k) => (
                <div key={k} className="aspect-[4/5] animate-pulse rounded-[24px] bg-white/5" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="text-white/70">Projects will appear here soon.</p>
          ) : (
            <>
              {/* Desktop: horizontal scroll-linked 3D card row */}
              <div className="hidden overflow-hidden lg:block">
                <motion.ul
                  style={reduce ? undefined : { x: smoothX }}
                  className="flex w-max gap-5 pb-4"
                >
                  {items.map((p, i) => {
                    const src = imageFor(p, i);
                    const tags = tagsFor(p);
                    return (
                      <ScrollCard3D
                        key={p._id}
                        as="li"
                        delay={i * 0.06}
                        maxTilt={8}
                        wrapperClassName="w-[min(420px,36vw)] shrink-0"
                        className="rounded-[24px]"
                      >
                        <Link href={projectPath(p)} className="card-3d-face-night group block overflow-hidden rounded-[24px]">
                          <div className="relative aspect-[4/3] overflow-hidden">
                            <Image
                              src={src}
                              alt={p.name}
                              fill
                              sizes="420px"
                              className="object-cover object-top transition duration-700 group-hover:scale-[1.06]"
                              unoptimized={typeof src === 'string' && src.startsWith('http')}
                            />
                            <span className="card-3d-pop absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#060b2e]">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="card-3d-pop p-6">
                            <h3 className="font-display text-xl font-semibold tracking-tight">{p.name}</h3>
                            {tags.length > 0 && (
                              <ul className="mt-3 flex flex-wrap gap-1.5">
                                {tags.map((t) => (
                                  <li key={t} className="rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] text-[#b9c6ff]">
                                    {t}
                                  </li>
                                ))}
                              </ul>
                            )}
                            <p className="mt-3 line-clamp-2 text-sm text-white/60">
                              {projectDescriptionPreview(p.description, 110)}
                            </p>
                            <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#a9b9ff]">
                              View case study <ArrowGlyph className="transition-transform group-hover:translate-x-1" />
                            </span>
                          </div>
                        </Link>
                      </ScrollCard3D>
                    );
                  })}
                </motion.ul>
              </div>

              {/* Mobile / tablet: 3D card grid */}
              <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
                {items.map((p, i) => {
                  const src = imageFor(p, i);
                  const tags = tagsFor(p);
                  return (
                    <ScrollCard3D key={p._id} as="li" delay={(i % 2) * 0.08} className="rounded-[24px]">
                      <Link href={projectPath(p)} className="card-3d-face-night group flex h-full flex-col overflow-hidden rounded-[24px]">
                        <div className="relative aspect-[16/11] overflow-hidden">
                          <Image
                            src={src}
                            alt={p.name}
                            fill
                            sizes="(min-width:640px) 50vw, 100vw"
                            className="object-cover object-top transition duration-700 group-hover:scale-[1.05]"
                            unoptimized={typeof src === 'string' && src.startsWith('http')}
                          />
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                          {tags.length > 0 && (
                            <ul className="mt-2 flex flex-wrap gap-1.5">
                              {tags.map((t) => (
                                <li key={t} className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] text-[#b9c6ff]">
                                  {t}
                                </li>
                              ))}
                            </ul>
                          )}
                          <p className="mt-2 line-clamp-2 flex-1 text-sm text-white/60">
                            {projectDescriptionPreview(p.description, 90)}
                          </p>
                        </div>
                      </Link>
                    </ScrollCard3D>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
