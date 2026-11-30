'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import Stage3D from './motion/Stage3D';

const PlayCanvasStage = dynamic(() => import('./three/PlayCanvasStage'), { ssr: false });

type ComingSoonSectionProps = {
  title?: string;
  description: string;
  progress?: number;
  ctaHref?: string;
  ctaLabel?: string;
};

const ease = [0.16, 1, 0.3, 1] as const;

export default function ComingSoonSection({
  title = 'Coming Soon',
  description,
  progress = 75,
  ctaHref = '/contact',
  ctaLabel = 'Talk to us instead',
}: ComingSoonSectionProps) {
  const pct = Math.min(100, Math.max(0, progress));

  return (
    <section className="relative overflow-hidden bg-paper py-20 text-ink lg:py-28">
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-6" data-aos="fade-right">
          <Stage3D tilt={8} depth={60}>
            <p className="text-sm text-muted">In progress</p>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
              className="mt-4 font-display text-[clamp(2rem,1.4rem+2.5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.04em]"
            >
              {title}
            </motion.h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">{description}</p>

            <div className="mt-10 max-w-sm">
              <div className="h-1.5 overflow-hidden rounded-full bg-line">
                <motion.div
                  className="h-full rounded-full bg-brand"
                  initial={{ width: '0%' }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 1.4, delay: 0.25, ease }}
                />
              </div>
              <p className="mt-2 text-sm text-muted">{pct}% complete</p>
            </div>

            <Link
              href={ctaHref}
              className="mt-10 inline-flex rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-paper transition hover:bg-brand hover:text-white"
            >
              {ctaLabel}
            </Link>
          </Stage3D>
        </div>

        <div className="relative lg:col-span-6" data-aos="zoom-in" data-aos-delay="120">
          <div className="relative mx-auto aspect-square max-w-md overflow-hidden rounded-[32px] border border-line bg-night shadow-[0_40px_80px_-36px_rgba(29,69,245,0.45)]">
            <PlayCanvasStage variant="ring" />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_35%,rgba(6,11,46,0.35)_100%)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
