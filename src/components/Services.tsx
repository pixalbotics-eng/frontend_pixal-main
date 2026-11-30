'use client';

import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import siteContent from '@/data/site-content.json';
import { getContentIcon } from '@/data/icon-registry';
import { TextLink } from './ui/Section';
import ScrollCard3D from './motion/ScrollCard3D';

const PlayCanvasAmbient = dynamic(() => import('./three/PlayCanvasAmbient'), { ssr: false });

const sv = siteContent.servicesSection;

const OFFERS = [
  {
    title: 'SaaS & web platforms',
    href: '/services/web-development',
    from: 'SaaS Products',
    gets: ['Multi-tenant SaaS & dashboards', 'Next.js / React front ends', 'Node.js & NestJS APIs', 'Subscriptions & Stripe billing'],
    tags: ['Next.js', 'Node.js', 'PostgreSQL'],
  },
  {
    title: 'AI software & automation',
    href: '/services/ai-solutions',
    from: 'AI Modern Solutions',
    gets: ['AI agents & chatbots', 'Document & data automation', 'LLM features inside your product', 'n8n / Zapier workflows'],
    tags: ['OpenAI', 'Python', 'n8n'],
  },
  {
    title: 'Mobile apps',
    href: '/services/mobile-app-development',
    from: 'Mobile App Development',
    gets: ['iOS & Android from one codebase', 'Offline-ready, push notifications', 'App Store & Play Store launch', 'Analytics & crash reporting'],
    tags: ['React Native', 'Flutter', 'Firebase'],
  },
  {
    title: 'CRM & GoHighLevel',
    href: '/services/crm-gohighlevel',
    from: 'CRMs & GoHighLevel',
    gets: ['GoHighLevel setup & snapshots', 'Pipelines, funnels & calendars', 'SMS, email & AI follow-ups', 'Custom CRM integrations'],
    tags: ['GoHighLevel', 'Zapier', 'Twilio'],
  },
  {
    title: 'E-commerce, marketing & design',
    href: '/services/digital-marketing',
    from: 'Digital Marketing & Design',
    gets: ['Shopify & custom stores', 'UI/UX and brand design', 'SEO & content that ranks', 'Paid ads & conversion tracking'],
    tags: ['Shopify', 'Figma', 'SEO'],
  },
];

const byTitle = Object.fromEntries(sv.cards.map((c) => [c.title, c]));

export default function Services() {
  return (
    <section aria-labelledby="services-heading" className="section-shell py-3 text-ink">
      <div className="section-island relative overflow-hidden px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="relative mx-auto max-w-[1360px]">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7" data-aos="fade-up" data-aos-duration="500">
              <p className="mb-5 text-sm text-muted">{sv.headerBadge}</p>
              <h2
                id="services-heading"
                className="font-display text-[clamp(2.2rem,1.4rem+3vw,4.2rem)] font-semibold leading-[1] tracking-[-0.04em] text-balance"
              >
                What we <span className="accent-serif text-brand">build</span> for&nbsp;you
              </h2>
            </div>
            <div className="flex flex-col items-start gap-5 lg:col-span-5" data-aos="fade-left" data-aos-duration="500">
              <p className="max-w-md text-[17px] leading-relaxed text-ink-soft">{sv.subtitle}</p>
              <TextLink href="/services">All services</TextLink>
            </div>
          </div>

          {/* 3 + 2 layout: no orphan card on md/lg */}
          <ul className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
            {OFFERS.map((o, i) => {
              const card = byTitle[o.from] ?? byTitle[o.from.replace('GoHighLevel', 'Gohighlevel')];
              const Icon = getContentIcon(card?.icon ?? 'RocketIcon');
              const featured = i === 0;
              const topRow = i < 3;
              return (
                <ScrollCard3D
                  key={o.title}
                  as="li"
                  fill
                  delay={(i % 3) * 0.05}
                  maxTilt={featured ? 6 : 10}
                  wrapperClassName={
                    topRow
                      ? 'xl:col-span-2'
                      : i === 3
                        ? 'xl:col-span-3 xl:col-start-1'
                        : 'xl:col-span-3'
                  }
                  className="rounded-[24px]"
                >
                  <Link
                    href={o.href}
                    className={`group relative flex h-full flex-col overflow-hidden rounded-[24px] p-7 sm:p-8 ${
                      featured ? 'card-3d-face-night' : 'card-3d-face'
                    } h-full`}
                  >
                    {featured && <PlayCanvasAmbient intensity="soft" className="opacity-50" />}
                    {featured && <div className="absolute inset-0 bg-gradient-to-br from-[#060b2e]/90 to-[#060b2e]/70" />}
                    <div className="relative z-10 flex h-full flex-col">
                      <div className="card-3d-pop flex items-start justify-between">
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-2xl transition group-hover:scale-105 ${
                            featured ? 'bg-brand text-white' : 'bg-brand-soft text-brand group-hover:bg-brand group-hover:text-white'
                          }`}
                        >
                          <Icon size={22} />
                        </span>
                        <span className={`text-sm ${featured ? 'text-white/45' : 'text-muted'}`}>
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="card-3d-pop mt-7 font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.03em]">
                        {o.title}
                      </h3>
                      <p className={`card-3d-pop mt-3 text-[15px] leading-relaxed ${featured ? 'text-white/65' : 'text-ink-soft'}`}>
                        {card?.description}
                      </p>
                      <ul
                        className={`card-3d-pop mt-5 space-y-2 border-t pt-5 text-[14px] ${
                          featured ? 'border-white/10 text-white/85' : 'border-line text-ink'
                        }`}
                      >
                        {o.gets.slice(0, featured ? 4 : 3).map((g) => (
                          <li key={g} className="flex items-start gap-2.5">
                            <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${featured ? 'bg-[#8fa5ff]' : 'bg-brand'}`} />
                            {g}
                          </li>
                        ))}
                      </ul>
                      <span
                        className={`card-3d-pop mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold ${
                          featured ? 'text-white' : 'text-brand'
                        }`}
                      >
                        Learn more
                        <span aria-hidden className="transition-transform group-hover:translate-x-1">
                          →
                        </span>
                      </span>
                    </div>
                  </Link>
                </ScrollCard3D>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
