'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { testimonialsApi, type Testimonial } from '@/api';
import { useReducedMotionSafe } from './motion/useReducedMotionSafe';
import ScrollCard3D from './motion/ScrollCard3D';

function Stars({ n }: { n: number }) {
  const count = Math.max(0, Math.min(5, Math.round(n)));
  return (
    <span className="flex gap-0.5 text-[#ffb800]" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill={i < count ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8L12 2.5z" />
        </svg>
      ))}
    </span>
  );
}

const nameOf = (t: Testimonial) => t.clientName ?? t.name ?? 'Client';
const textOf = (t: Testimonial) => t.reviewText ?? t.content ?? '';
const starsOf = (t: Testimonial) => t.stars ?? t.rating ?? 5;

export default function Testimonials({ initialTestimonials = [] }: { initialTestimonials?: Testimonial[] }) {
  const [items, setItems] = useState<Testimonial[]>(initialTestimonials);
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotionSafe();

  useEffect(() => {
    if (initialTestimonials.length > 0) return;
    testimonialsApi
      .getAll()
      .then((res) => setItems(res.data?.testimonials ?? []))
      .catch(() => setItems([]));
  }, [initialTestimonials.length]);

  const list = items.slice(0, 10);
  const n = list.length;
  const go = useCallback((d: number) => setState(([i]) => [(i + d + n) % n, d]), [n]);

  useEffect(() => {
    if (n < 2 || paused || reduce) return;
    const t = window.setInterval(() => go(1), 7000);
    return () => window.clearInterval(t);
  }, [n, paused, reduce, go]);

  if (n === 0) return null;
  const t = list[index];
  const avg = list.reduce((s, x) => s + starsOf(x), 0) / n;

  return (
    <section aria-labelledby="reviews-heading" className="section-shell py-3">
      <div className="section-island-brand relative isolate overflow-hidden px-5 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto max-w-[1100px] text-center">
          <p className="text-sm text-white/75" data-aos="fade-down">
            Client words
          </p>
          <h2
            id="reviews-heading"
            className="mt-3 font-display text-[clamp(2.2rem,1.4rem+3vw,3.75rem)] font-semibold tracking-[-0.04em]"
            data-aos="fade-up"
            data-aos-delay="60"
          >
            Clients&rsquo; <span className="accent-serif">love letters</span>
          </h2>

          <div
            className="relative mx-auto mt-12 max-w-3xl"
            style={{ perspective: 1400 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <ScrollCard3D maxTilt={7} className="rounded-[28px]" delay={0.1}>
              <div className="relative min-h-[280px]">
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.figure
                    key={t._id ?? index}
                    custom={dir}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: dir * 40, scale: 0.96 }}
                    animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: dir * -40, scale: 0.96 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="card-3d-face absolute inset-0 flex flex-col justify-center rounded-[28px] px-6 py-10 text-[#070a12] sm:px-12 sm:py-12"
                    aria-live="polite"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div className="card-3d-pop flex items-center justify-center gap-3">
                      <span className="font-display text-lg font-semibold">{avg.toFixed(1)}</span>
                      <Stars n={starsOf(t)} />
                    </div>
                    <blockquote className="card-3d-pop mx-auto mt-6 max-w-2xl whitespace-pre-line font-display text-xl leading-[1.45] tracking-[-0.015em] sm:text-[1.55rem]">
                      &ldquo;{textOf(t)}&rdquo;
                    </blockquote>
                    <figcaption className="card-3d-pop mt-8 flex items-center justify-center gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#3d6bff] to-[#1d45f5] font-display font-semibold text-white">
                        {nameOf(t).trim().charAt(0).toUpperCase()}
                      </span>
                      <span className="text-left">
                        <span className="block text-sm font-semibold">{nameOf(t)}</span>
                        <span className="block text-xs text-[#5b5e66]">Verified client</span>
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
            </ScrollCard3D>

            {n > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous review"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 transition hover:bg-white hover:text-[#1d45f5]"
                >
                  ←
                </button>
                <div className="flex gap-1.5">
                  {list.map((x, k) => (
                    <button
                      key={x._id ?? k}
                      type="button"
                      onClick={() => setState([k, k > index ? 1 : -1])}
                      aria-label={`Show review ${k + 1}`}
                      aria-current={k === index}
                      className={`h-1.5 rounded-full transition-all ${k === index ? 'w-8 bg-white' : 'w-1.5 bg-white/45'}`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next review"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 transition hover:bg-white hover:text-[#1d45f5]"
                >
                  →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
