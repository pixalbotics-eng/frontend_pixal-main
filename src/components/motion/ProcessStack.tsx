'use client';

import React, { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { useReducedMotionSafe } from './useReducedMotionSafe';
import ScrollCard3D from './ScrollCard3D';

const STEPS = [
  {
    k: 'Discover',
    t: 'Scope the real problem',
    d: 'Workshops, an audit of what you already run, and a written scope with fixed milestones, so cost and timeline are clear before any code.',
    tags: ['Requirements', 'Tech audit', 'Estimate'],
    tone: 'card-3d-face text-ink',
  },
  {
    k: 'Design',
    t: 'Prototype before we build',
    d: 'Flows, UI and architecture you can click through. Decisions get made on real screens, not on assumptions.',
    tags: ['UX flows', 'UI system', 'Architecture'],
    tone: 'card-3d-face bg-brand-soft text-ink',
  },
  {
    k: 'Build',
    t: 'Ship in short, visible sprints',
    d: 'Weekly demos on a staging link, code review, automated tests and security checks on every release.',
    tags: ['Sprints', 'QA', 'CI/CD'],
    tone: 'bg-brand text-white border-brand',
  },
  {
    k: 'Grow',
    t: 'Launch, measure, improve',
    d: 'Monitoring, CRM and automation wiring, SEO and marketing, and a support plan after go-live.',
    tags: ['Launch', 'Analytics', 'Support'],
    tone: 'card-3d-face-night',
  },
];

function StickyCard({
  i,
  total,
  progress,
  step,
}: {
  i: number;
  total: number;
  progress: MotionValue<number>;
  step: (typeof STEPS)[number];
}) {
  const start = i / total;
  const end = (i + 1) / total;
  const last = i === total - 1;
  const scale = useTransform(progress, [start, end], [1, last ? 1 : 0.92]);
  const rotateX = useTransform(progress, [start, end], [0, last ? 0 : 12]);
  const y = useTransform(progress, [start, end], [0, last ? 0 : -28]);

  return (
    <div className="sticky top-24 flex h-[70vh] items-start justify-center pt-4 lg:top-28" style={{ perspective: 1400 }}>
      <motion.article
        style={{ scale, rotateX, y, transformOrigin: '50% 0%', top: `${i * 16}px` }}
        className={`relative grid min-h-[400px] w-full grid-cols-1 gap-8 overflow-hidden rounded-[28px] border p-8 shadow-[0_40px_80px_-40px_rgba(14,15,18,0.4)] sm:p-12 lg:grid-cols-12 ${step.tone}`}
      >
        <div className="flex flex-col justify-between lg:col-span-6">
          <p className="text-sm opacity-60">
            Step {i + 1} of {total}
          </p>
          <p className="mt-6 font-display text-[4.2rem] font-semibold leading-[0.9] tracking-[-0.05em] sm:text-[6.5rem]">{step.k}</p>
        </div>
        <div className="flex flex-col justify-end lg:col-span-6">
          <h3 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{step.t}</h3>
          <p className="mt-4 text-[17px] leading-relaxed opacity-75">{step.d}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {step.tags.map((t) => (
              <li key={t} className="rounded-full border border-current/20 px-3.5 py-1.5 text-sm opacity-80">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </motion.article>
    </div>
  );
}

export default function ProcessStack() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  return (
    <section aria-labelledby="process-heading" className="section-shell py-3 text-ink">
      <div className="section-island relative overflow-hidden px-5 pb-16 pt-20 sm:px-8 lg:px-12 lg:pb-24 lg:pt-28">
        <div className="relative mx-auto max-w-[1360px]" data-aos="fade-up" data-aos-duration="500">
          <p className="mb-5 text-sm text-muted">How we work</p>
          <h2
            id="process-heading"
            className="max-w-[18ch] font-display text-[clamp(2.2rem,1.3rem+3.2vw,4.2rem)] font-semibold leading-[1] tracking-[-0.04em] text-balance"
          >
            Four steps. <span className="accent-serif text-brand">No&nbsp;black&nbsp;box.</span>
          </h2>
        </div>

        {reduce ? (
          <ul className="relative mx-auto mt-12 grid max-w-[1360px] gap-4 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <ScrollCard3D key={s.k} as="li" delay={i * 0.08} className="rounded-[24px]">
                <article className={`rounded-[24px] border p-8 ${s.tone}`}>
                  <p className="text-sm opacity-60">Step {i + 1}</p>
                  <h3 className="mt-2 font-display text-3xl font-semibold">
                    {s.k}: {s.t}
                  </h3>
                  <p className="mt-3 opacity-75">{s.d}</p>
                </article>
              </ScrollCard3D>
            ))}
          </ul>
        ) : (
          <div ref={ref} className="relative mx-auto max-w-[1360px] pt-10">
            {STEPS.map((s, i) => (
              <StickyCard key={s.k} i={i} total={STEPS.length} progress={scrollYProgress} step={s} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
