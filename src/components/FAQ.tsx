'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import siteContent from '@/data/site-content.json';
import { HOME_FAQS } from '@/lib/seo';
import { SectionIntro } from './ui/Section';
import { useReducedMotionSafe } from './motion/useReducedMotionSafe';

const fs = siteContent.faqSection;
const ease = [0.16, 1, 0.3, 1] as const;

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const reduce = useReducedMotionSafe();

  return (
    <section aria-labelledby="faq-heading" className="section-shell py-3 text-ink">
      <div className="section-island px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="relative mx-auto max-w-[1360px]">
          <SectionIntro id="faq-heading" label="FAQ" title={fs.title} lead={fs.subtitle} />

          <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <ul className="space-y-2.5 lg:col-span-9 lg:col-start-4">
              {HOME_FAQS.map((f, i) => {
                const isOpen = open === i;
                const panelId = `faq-panel-${i}`;
                return (
                  <motion.li
                    key={f.question}
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.16), ease }}
                  >
                    <div
                      className={`overflow-hidden rounded-[20px] border px-5 transition-colors duration-300 sm:px-6 ${
                        isOpen
                          ? 'border-white/12 bg-[#0a1238] text-white shadow-[0_24px_50px_-28px_rgba(0,0,0,0.65)]'
                          : 'border-line bg-surface/95 text-ink shadow-[0_16px_40px_-28px_rgba(7,10,18,0.28)]'
                      }`}
                    >
                      <h3>
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? null : i)}
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          className="flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className={`font-display text-sm ${isOpen ? 'text-[#8fa5ff]' : 'text-brand'}`}>
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className={`font-display text-lg font-semibold tracking-tight sm:text-xl ${isOpen ? 'text-white' : 'text-ink'}`}>
                              {f.question}
                            </span>
                          </span>
                          <span
                            aria-hidden
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-transform duration-300 ${
                              isOpen ? 'rotate-45 border-white bg-white text-[#060b2e]' : 'border-line-strong text-ink-soft'
                            }`}
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                          </span>
                        </button>
                      </h3>
                      <div id={panelId} className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                        <div className="overflow-hidden">
                          <p className={`max-w-3xl pb-5 pl-9 leading-relaxed ${isOpen ? 'text-white/85' : 'text-ink-soft'}`}>
                            {f.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>

            <motion.div
              className="lg:col-span-9 lg:col-start-4"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: 0.08, ease }}
            >
              <div className="flex flex-col gap-5 rounded-[20px] border border-line bg-gradient-to-br from-brand-soft/90 to-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                <div>
                  <p className="font-display text-2xl font-semibold">{fs.sideTitle}</p>
                  <p className="mt-1 text-sm text-ink-soft">{fs.sideBody}</p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link href={fs.contactCta.href} className="inline-flex min-h-11 items-center rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-deep">
                    {fs.contactCta.label}
                  </Link>
                  <Link href={fs.bookingCta.href} className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 py-2.5 text-sm font-semibold text-ink hover:border-ink">
                    {fs.bookingCta.label}
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
