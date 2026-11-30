'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import siteContent from '@/data/site-content.json';
import { BRAND_ALTERNATE, BRAND_NAME } from '@/lib/seo';
import { getContentIcon } from '@/data/icon-registry';
import CountUp from './motion/CountUp';
import ScrollCard3D from './motion/ScrollCard3D';

const PlayCanvasAmbient = dynamic(() => import('./three/PlayCanvasAmbient'), { ssr: false });

const ab = siteContent.aboutSection;
const stats = siteContent.hero.stats;

function Intro() {
  return (
    <>
      {ab.introSpans.map((s, i) => {
        if (s.type === 'strongBrand') {
          return (
            <span key={i} className="text-white">
              {s.brandKey === 'alternate' ? BRAND_ALTERNATE : BRAND_NAME}
            </span>
          );
        }
        if (s.type === 'mutedPink' || s.type === 'mutedCyan') {
          return (
            <span key={i} className="accent-serif text-white">
              {s.text}
            </span>
          );
        }
        return <React.Fragment key={i}>{s.text}</React.Fragment>;
      })}
    </>
  );
}

export default function AboutSection() {
  return (
    <section aria-labelledby="about-heading" className="section-shell space-y-3 pt-3 text-ink">
      <div className="section-island-night relative isolate min-h-[400px] overflow-hidden px-5 py-20 sm:px-10 lg:px-14 lg:py-28">
        <PlayCanvasAmbient intensity="bold" className="opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060b2e]/92 via-[#060b2e]/75 to-[#060b2e]/35" />

        <div className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4" data-aos="fade-right">
            <p className="text-sm tracking-wide text-[#8fa5ff]">{ab.badge}</p>
            <h2 id="about-heading" className="mt-3 font-display text-[clamp(1.75rem,1.3rem+1.4vw,2.75rem)] font-semibold tracking-tight">
              {ab.headlineLead}
              <span className="accent-serif text-[#a9b9ff]">{ab.headlineAccent}</span>
            </h2>
          </div>
          <div className="lg:col-span-8" data-aos="fade-up" data-aos-delay="100">
            <p className="font-display text-[clamp(1.45rem,1.05rem+1.5vw,2.5rem)] font-medium leading-[1.2] tracking-[-0.025em] text-white/75">
              <Intro />
            </p>
          </div>
        </div>

        <dl className="relative z-10 mx-auto mt-14 grid max-w-[1360px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <ScrollCard3D key={s.label} as="div" delay={i * 0.08} maxTilt={9} className="rounded-2xl">
              <div className="card-3d-face flex items-end justify-between gap-4 rounded-2xl p-6 text-[#070a12]">
                <dt className="card-3d-pop max-w-[9rem] text-sm leading-snug text-[#5b5e66]">{s.label}</dt>
                <dd className="card-3d-pop accent-serif text-5xl leading-none text-[#1d45f5]">
                  <CountUp value={s.value} />
                </dd>
              </div>
            </ScrollCard3D>
          ))}
        </dl>
      </div>

      <div className="section-island px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4" data-aos="slide-right">
            <p className="text-sm text-muted">Why teams pick us</p>
            <p className="mt-4 font-display text-[clamp(1.75rem,1.3rem+1.5vw,2.75rem)] font-semibold leading-tight tracking-[-0.03em]">
              One partner from first sketch to <span className="accent-serif text-brand">growth</span>.
            </p>
            <p className="mt-5 text-[17px] leading-relaxed text-ink-soft">{ab.paragraph2}</p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href={ab.ctas.exploreServices.href}
                className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-paper transition hover:bg-brand hover:text-white"
              >
                {ab.ctas.exploreServices.label}
              </Link>
              <Link href={ab.ctas.viewWork.href} className="text-sm font-medium underline decoration-line-strong underline-offset-[6px]">
                {ab.ctas.viewWork.label}
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {ab.features.map((f, i) => {
              const Icon = getContentIcon(f.icon);
              return (
                <ScrollCard3D key={f.title} as="li" delay={i * 0.07} maxTilt={10} className="rounded-2xl">
                  <div className="card-3d-face group rounded-2xl p-6">
                    <span className="card-3d-pop flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                      <Icon size={20} />
                    </span>
                    <h3 className="card-3d-pop mt-5 font-display text-xl font-semibold tracking-tight">{f.title}</h3>
                    <p className="card-3d-pop mt-2 text-[15px] leading-relaxed text-ink-soft">{f.description}</p>
                  </div>
                </ScrollCard3D>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
