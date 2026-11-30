'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { motion, type Variants } from 'framer-motion';
import siteContent from '@/data/site-content.json';
import { BRAND_NAME } from '@/lib/seo';
import type { HubNode } from './three/HubScene';

const HubScene = dynamic(() => import('./three/HubScene'), { ssr: false });

const heroCopy = siteContent.hero;

const NODE_META: Record<string, { label: string; href: string }> = {
  saas: { label: 'SaaS', href: '/services/web-development' },
  ai: { label: 'AI software', href: '/services/ai-solutions' },
  mobile: { label: 'Mobile apps', href: '/services/mobile-app-development' },
  crm: { label: 'CRM & GoHighLevel', href: '/services/crm-gohighlevel' },
  marketing: { label: 'Marketing', href: '/services/digital-marketing' },
  api: { label: 'API & cloud', href: '/services/web-development' },
};

const nodes: HubNode[] = heroCopy.serviceChips.map((c) => ({
  id: c.id,
  label: NODE_META[c.id]?.label ?? c.label,
  href: NODE_META[c.id]?.href ?? '/services',
}));

const TEAMS = [
  { title: 'Product & engineering', note: 'SaaS, web apps, mobile, APIs', href: '/services/web-development' },
  { title: 'AI & automation', note: 'Agents, chatbots, workflows', href: '/services/ai-solutions' },
  { title: 'CRM & growth', note: 'GoHighLevel, SEO, marketing', href: '/services/crm-gohighlevel' },
];

const rise: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, delay: 0.12 + i * 0.1, ease: [0.16, 1, 0.3, 1] },
  }),
};

function StaticCore() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden>
      <div className="relative h-44 w-44 rotate-45 rounded-[28px] bg-white shadow-[0_40px_80px_-20px_rgba(29,69,245,0.6),0_10px_0_0_#c9d2f5] sm:h-56 sm:w-56">
        <div className="absolute inset-5 rounded-[20px] bg-[#1d45f5] shadow-[0_6px_0_0_#0e2aa6]">
          <Image src="/images/brand/mark-alpha.png" alt="" fill sizes="220px" className="-rotate-45 object-contain p-8" priority />
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const [scene, setScene] = useState<'loading' | 'ready' | 'failed'>('loading');
  const onReady = useCallback(() => setScene('ready'), []);
  const onFail = useCallback(() => setScene('failed'), []);

  return (
    <>
      <section aria-labelledby="hero-heading" className="section-shell pt-1">
        <div className="relative isolate min-h-[min(920px,calc(100svh-1rem))] overflow-hidden rounded-[28px] bg-[#060b2e] text-white sm:rounded-[36px]">
          {/* Atmosphere */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 opacity-70"
            style={{
              backgroundImage:
                'radial-gradient(1px 1px at 12% 18%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 32% 72%, #fff 50%, transparent 51%), radial-gradient(1.5px 1.5px at 58% 12%, #cfd9ff 50%, transparent 51%), radial-gradient(1px 1px at 82% 64%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 91% 22%, #fff 50%, transparent 51%)',
            }}
          />
          <div aria-hidden className="pointer-events-none absolute right-[-8%] top-[0%] -z-10 h-[85%] w-[65%] rounded-full bg-[#1d45f5]/40 blur-[140px]" />
          <div aria-hidden className="pointer-events-none absolute bottom-[-25%] left-[-12%] -z-10 h-[55%] w-[45%] rounded-full bg-[#3d6bff]/25 blur-[120px]" />

          <div className="relative mx-auto grid max-w-[1360px] grid-cols-1 lg:min-h-[min(820px,calc(100svh-120px))] lg:grid-cols-12">
            {/* Copy */}
            <div className="relative z-10 flex flex-col justify-center px-5 pb-6 pt-16 sm:px-10 sm:pt-20 lg:col-span-5 lg:px-14 lg:pb-16 lg:pt-20">
              <motion.p
                custom={0}
                variants={rise}
                initial="hidden"
                animate="visible"
                className="font-display text-[13px] font-semibold tracking-[0.22em] text-[#8fa5ff]"
              >
                {BRAND_NAME.toUpperCase()}
              </motion.p>

              <motion.h1
                id="hero-heading"
                custom={1}
                variants={rise}
                initial="hidden"
                animate="visible"
                className="mt-5 font-display text-[clamp(2.5rem,1.5rem+3.5vw,4.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
              >
                {heroCopy.titleLine1.charAt(0) + heroCopy.titleLine1.slice(1).toLowerCase()}{' '}
                <span className="accent-serif bg-gradient-to-r from-[#8fa5ff] via-[#c9d4ff] to-[#8fa5ff] bg-[length:200%_100%] bg-clip-text text-transparent animate-gradient">
                  {heroCopy.titleGradientSoftware.toLowerCase()}
                </span>{' '}
                {heroCopy.titleLine2Amp} {heroCopy.titleGradientSmart.toLowerCase()}{' '}
                {heroCopy.titleGradientAccent.toLowerCase()}.
              </motion.h1>

              <motion.p
                custom={2}
                variants={rise}
                initial="hidden"
                animate="visible"
                className="mt-6 max-w-[30rem] text-[17px] leading-relaxed text-white/70"
              >
                {heroCopy.subtitle}
              </motion.p>

              <motion.div
                custom={3}
                variants={rise}
                initial="hidden"
                animate="visible"
                className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4"
              >
                <Link
                  href={heroCopy.primaryCta.href}
                  className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-white py-3 pl-6 pr-3 text-[15px] font-semibold text-[#060b2e] transition hover:bg-[#e6ebff]"
                >
                  {heroCopy.primaryCta.label}
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1d45f5] text-white transition-transform duration-300 group-hover:-rotate-45">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </Link>
                <Link href="/projects" className="group inline-flex items-center gap-2 text-[15px] font-medium text-white/85 transition hover:text-white">
                  See our work
                  <span aria-hidden className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </motion.div>
            </div>

            {/* Dominant 3D stage */}
            <div className="relative h-[380px] sm:h-[480px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[58%]">
              {scene !== 'ready' && <StaticCore />}
              {scene !== 'failed' && (
                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: scene === 'ready' ? 1 : 0, scale: scene === 'ready' ? 1 : 0.96 }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                >
                  <HubScene variant="stage" nodes={nodes} onReady={onReady} onFail={onFail} />
                </motion.div>
              )}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#060b2e] to-transparent lg:hidden"
              />
            </div>
          </div>

          {/* Capability strip inside stage */}
          <motion.ul
            custom={4}
            variants={rise}
            initial="hidden"
            animate="visible"
            className="relative z-10 mx-auto grid max-w-[1360px] grid-cols-1 border-t border-white/10 sm:grid-cols-3"
          >
            {TEAMS.map((t, i) => (
              <li key={t.title} className={i > 0 ? 'border-t border-white/10 sm:border-l sm:border-t-0' : ''}>
                <Link
                  href={t.href}
                  className="group flex items-center gap-4 px-5 py-5 transition-colors hover:bg-white/[0.04] sm:px-8 lg:px-10"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-white">{t.title}</span>
                    <span className="block text-sm text-white/55">{t.note}</span>
                  </span>
                  <span aria-hidden className="text-white/45 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white">
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </motion.ul>
        </div>
      </section>
    </>
  );
}
