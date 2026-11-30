'use client';

import seoContent from '@/data/seo-content.json';
import { SITE_URL } from '@/lib/seo';
import { SectionIntro } from './ui/Section';
import ScrollCard3D from './motion/ScrollCard3D';

const ha = seoContent.homeArticle;

type PillarCard = (typeof ha.pillarCards)[number] & { id?: string };

const keyOf = (card: PillarCard, i: number) => (typeof card.id === 'string' && card.id ? card.id : `pillar-${i}`);
const withSite = (t: string) => t.replace(/\{\{SITE_URL\}\}/g, SITE_URL);

export default function HomeArticleSection() {
  return (
    <section aria-labelledby="article-heading" className="section-shell py-3 text-ink">
      <div className="section-island px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1360px]">
          <SectionIntro id="article-heading" label={ha.badge} title={ha.title} />

          <ScrollCard3D delay={0.05} maxTilt={5} className="mt-14 rounded-[28px]" wrapperClassName="mt-14">
            <article className="card-3d-face overflow-hidden rounded-[28px] p-7 sm:p-10 lg:p-12">
              <div className="card-3d-pop mx-auto max-w-3xl space-y-6 text-lg leading-8 text-ink-soft [&>p:first-child]:text-xl [&>p:first-child]:text-ink">
                {ha.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </article>
          </ScrollCard3D>

          <details className="group mt-10">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-line-strong bg-surface/80 px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">Read the full overview</span>
              <span className="hidden group-open:inline">Show less</span>
              <span aria-hidden className="transition-transform group-open:rotate-180">
                ↓
              </span>
            </summary>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
              {ha.pillarCards.map((card, i) => (
                <ScrollCard3D
                  key={keyOf(card as PillarCard, i)}
                  as="article"
                  delay={0.06 + i * 0.06}
                  maxTilt={8}
                  className="rounded-[22px]"
                  wrapperClassName={card.colSpanWide ? 'md:col-span-2' : ''}
                >
                  <div className="card-3d-face h-full rounded-[22px] p-8 sm:p-10">
                    <h3 className="card-3d-pop font-display text-2xl font-semibold tracking-tight text-ink">{card.title}</h3>
                    <div className="card-3d-pop mt-4 space-y-4 leading-7 text-ink-soft">
                      {card.paragraphs.map((para, j) => (
                        <p key={j}>{para}</p>
                      ))}
                    </div>
                  </div>
                </ScrollCard3D>
              ))}
            </div>

            <ScrollCard3D delay={0.2} maxTilt={6} className="mt-4 rounded-[22px]" wrapperClassName="mt-4">
              <div className="card-3d-face rounded-[22px] bg-gradient-to-br from-brand-soft to-surface p-8 sm:p-10">
                <h3 className="card-3d-pop font-display text-2xl font-semibold tracking-tight text-ink">{ha.closing.title}</h3>
                <div className="card-3d-pop mt-4 space-y-4 leading-7 text-ink-soft">
                  {ha.closing.paragraphs.map((para, i) => (
                    <p key={i}>{withSite(para)}</p>
                  ))}
                </div>
              </div>
            </ScrollCard3D>
          </details>
        </div>
      </div>
    </section>
  );
}
