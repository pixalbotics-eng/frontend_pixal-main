'use client';

import React from 'react';
import siteContent from '@/data/site-content.json';
import ScrollCard3D from './motion/ScrollCard3D';

const ps = siteContent.partnersSection;
const all = ps.partnerSets.flat();

export default function PartnersSection() {
  return (
    <section aria-labelledby="stack-heading" className="section-shell py-3 text-ink">
      <div className="section-island px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <div className="relative mx-auto max-w-[1360px]">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div data-aos="fade-up" data-aos-duration="500">
              <p className="text-sm text-muted">{ps.badge}</p>
              <h2
                id="stack-heading"
                className="mt-3 max-w-2xl font-display text-[clamp(1.85rem,1.2rem+2.2vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.035em] text-balance"
              >
                Built on the stack <span className="accent-serif text-brand">modern brands</span>&nbsp;trust
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft" data-aos="fade-left" data-aos-duration="500">
              {ps.subtitle}
            </p>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {all.map((p, i) => (
              <ScrollCard3D key={p.name} as="li" fill delay={(i % 6) * 0.03} maxTilt={12} className="rounded-2xl">
                <div className="card-3d-face group flex h-full min-h-[8.5rem] flex-col items-center justify-center gap-3 rounded-2xl px-3 text-center transition-colors hover:bg-brand">
                  <span className="card-3d-pop flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1 group-hover:scale-110">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.logoUrl} alt="" width={22} height={22} loading="lazy" className="h-[22px] w-[22px] object-contain" />
                  </span>
                  <span className="card-3d-pop font-display text-[15px] font-semibold tracking-tight transition-colors group-hover:text-white">
                    {p.name}
                  </span>
                  <span className="card-3d-pop pointer-events-none text-[11px] leading-tight text-white/0 transition group-hover:text-white/85">
                    {p.description}
                  </span>
                </div>
              </ScrollCard3D>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
