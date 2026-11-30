'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotionSafe } from './motion/useReducedMotionSafe';
import { ARMOR_BUST_PARTS, type BustMode } from './three/PlayCanvasArmorBust';

const PlayCanvasArmorBust = dynamic(() => import('./three/PlayCanvasArmorBust'), { ssr: false });

interface PageHeroProps {
  title: string;
  description?: string;
  badge?: string;
  /** kept for backwards compatibility with existing pages */
  topic?: string;
  /** render the title as the page h1 (default true) */
  asH1?: boolean;
  /** kept for API compat — bust scene ignores crystal variants */
  stageVariant?: string;
}

const ease = [0.16, 1, 0.3, 1] as const;

function StaticBust() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
      <div className="relative flex w-40 flex-col items-center sm:w-48">
        <div className="h-16 w-28 rounded-t-[40%] bg-[#1a1c22] shadow-[0_0_40px_-10px_rgba(61,107,255,0.7)]" />
        <div className="mt-[-6px] h-10 w-16 rounded-full bg-[#6b6b70]" />
        <div className="mt-2 flex w-full items-start justify-between gap-1">
          <div className="h-10 w-12 rounded-full bg-[#1a1c22]" />
          <div className="h-14 flex-1 rounded-md bg-[#14161c]" />
          <div className="h-10 w-12 rounded-full bg-[#1a1c22]" />
        </div>
        <div className="mt-3 h-3 w-28 rounded-full bg-[#2a2d36]" />
        <div className="mt-1 h-2 w-36 rounded-full bg-[#3a3d48]" />
      </div>
    </div>
  );
}

export default function PageHero({ title, description, badge, asH1 = true }: PageHeroProps) {
  const words = title.trim().split(/\s+/);
  const lastWord = words.length > 1 ? words.pop() : null;
  const Heading = asH1 ? motion.h1 : motion.h2;
  const reduce = useReducedMotionSafe();
  const [scene, setScene] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [mode, setMode] = useState<BustMode>('assembled');
  const [parts, setParts] = useState<{ id: string; label: string; color: string }[]>([...ARMOR_BUST_PARTS]);
  const onReady = useCallback(() => setScene('ready'), []);
  const onFail = useCallback(() => setScene('failed'), []);

  return (
    <section className="relative overflow-hidden bg-night text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(1px 1px at 14% 22%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 38% 68%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 72% 18%, #cfd9ff 50%, transparent 51%), radial-gradient(1px 1px at 88% 58%, #fff 50%, transparent 51%)',
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -right-[10%] top-[-20%] h-[90%] w-[55%] rounded-full bg-brand/35 blur-[130px]" />
      <div aria-hidden className="pointer-events-none absolute -bottom-[30%] left-[-15%] h-[55%] w-[45%] rounded-full bg-[#7c3aed]/20 blur-[110px]" />

      <div className="relative mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-8 px-5 pb-10 pt-14 sm:px-8 sm:pt-16 lg:grid-cols-12 lg:gap-10 lg:px-12 lg:pb-14 lg:pt-20">
        <div className="lg:col-span-6">
          {badge && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease }}
              className="inline-flex items-center gap-3 rounded-full border border-white/12 bg-white/5 px-4 py-1.5 text-sm text-white/75 backdrop-blur-sm"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-accent" aria-hidden />
              {badge}
            </motion.p>
          )}
          <Heading
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.06, ease }}
            className="mt-6 font-display text-[clamp(2.6rem,1.4rem+4.5vw,5.4rem)] font-semibold leading-[0.95] tracking-[-0.045em]"
          >
            {words.join(' ')}
            {lastWord && (
              <>
                {' '}
                <span className="accent-serif text-[#8fa5ff]">{lastWord}</span>
              </>
            )}
          </Heading>
          {description && (
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.16, ease }}
              className="mt-7 max-w-xl text-lg leading-relaxed text-white/70"
            >
              {description}
            </motion.p>
          )}

          {/* Model mode toggle */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28, ease }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <div className="inline-flex rounded-full border border-white/12 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setMode('assembled')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === 'assembled' ? 'bg-brand text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                Assembled
              </button>
              <button
                type="button"
                onClick={() => setMode('breakdown')}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  mode === 'breakdown' ? 'bg-brand text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                Breakdown
              </button>
            </div>
            <span className="text-xs text-white/40">Hard-surface armor bust · drag look with mouse</span>
          </motion.div>

          {/* Part legend — shows in breakdown */}
          <AnimatePresence>
            {mode === 'breakdown' && (
              <motion.ul
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease }}
                className="mt-6 grid max-w-lg grid-cols-1 gap-2 sm:grid-cols-2"
              >
                {parts.map((p, i) => (
                  <li
                    key={p.id}
                    data-aos="fade-up"
                    data-aos-delay={i * 40}
                    className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white/80"
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: p.color }} aria-hidden />
                    <span className="font-medium">{p.label}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>

        <div className="relative lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.12, ease }}
            className="relative mx-auto aspect-[5/6] w-full max-w-[480px] overflow-hidden rounded-[32px] border border-white/10 bg-black/70 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.85)] sm:max-w-none lg:aspect-square"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(29,69,245,0.25),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(124,58,237,0.2),transparent_50%)]"
            />
            {(scene !== 'ready' || reduce) && <StaticBust />}
            {!reduce && (
              <div className={`absolute inset-0 transition-opacity duration-700 ${scene === 'ready' ? 'opacity-100' : 'opacity-0'}`}>
                <PlayCanvasArmorBust
                  mode={mode}
                  onReady={onReady}
                  onFail={onFail}
                  onParts={setParts}
                />
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-16">
              <p className="text-center text-xs font-medium uppercase tracking-[0.22em] text-white/45">
                {mode === 'breakdown' ? 'Exploded parts view' : 'Tactical armor bust'}
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="relative mx-auto flex max-w-[1360px] items-center gap-4 px-5 pb-8 sm:px-8 lg:px-12" data-aos="fade-up">
        <span className="text-xs font-medium uppercase tracking-[0.28em] text-white/40">Scroll</span>
        <span className="h-px flex-1 bg-white/10" aria-hidden />
        <span className="inline-flex h-8 w-5 items-start justify-center rounded-full border border-white/20 p-1" aria-hidden>
          <span className="h-1.5 w-1 animate-bounce rounded-full bg-accent" />
        </span>
      </div>
    </section>
  );
}
