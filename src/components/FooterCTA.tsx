'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotionSafe } from './motion/useReducedMotionSafe';

/** Closing call to action: the brand mark rises out of a blue glow as you arrive. */
export default function FooterCTA({ bookHref }: { bookHref: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [55, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);
  const glow = useTransform(scrollYProgress, [0, 1], [0.2, 1]);

  return (
    <div ref={ref} className="relative isolate overflow-hidden">
      <motion.div
        aria-hidden
        style={{ opacity: reduce ? 1 : glow }}
        className="absolute left-1/2 top-[10%] -z-10 h-[70%] w-[80%] -translate-x-1/2 rounded-full bg-[#1d45f5]/35 blur-[140px]"
      />
      <div className="mx-auto flex max-w-[1360px] flex-col items-center px-5 pb-24 pt-24 text-center sm:px-8 lg:pb-32 lg:pt-32">
        <div style={{ perspective: 800 }} aria-hidden>
          <motion.div
            style={reduce ? undefined : { rotateX, y }}
            className="relative flex h-24 w-24 items-center justify-center rounded-[26px] bg-gradient-to-br from-[#3d6bff] to-[#1d45f5] shadow-[0_10px_0_0_#0e2aa6,0_40px_80px_-20px_rgba(29,69,245,0.9)]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/brand/mark-alpha.png" alt="" className="h-14 w-14 object-contain" />
          </motion.div>
        </div>
        <h2 className="mt-12 max-w-4xl font-display text-[2.6rem] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-7xl lg:text-[5.4rem]">
          Let&rsquo;s build something <span className="accent-serif text-[#a9b9ff]">remarkable.</span>
        </h2>
        <p className="mt-6 max-w-xl text-white/65">Tell us what you&rsquo;re planning. You&rsquo;ll get a clear scope, timeline and estimate — no obligation.</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href={bookHref} className="group inline-flex items-center gap-3 rounded-full bg-white py-3.5 pl-7 pr-3.5 text-[15px] font-semibold text-[#060b2e] transition hover:bg-[#e6ebff]">
            Book a discovery call
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d45f5] text-white transition-transform group-hover:-rotate-45">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
          <Link href="/contact" className="rounded-full border border-white/25 px-7 py-4 text-[15px] font-medium text-white transition hover:border-white hover:bg-white hover:text-[#060b2e]">
            Send a brief
          </Link>
        </div>
      </div>
    </div>
  );
}
