'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { images } from '@/images';
import { blogsApi, type Blog } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import { blogPath } from '@/lib/slug';
import { SectionIntro, ArrowGlyph } from './ui/Section';
import ScrollCard3D from './motion/ScrollCard3D';

const FALLBACKS = [images.robots.heroMain, images.robots.solution1, images.robots.solution2];

function formatDate(s: string) {
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function BlogSection({ initialBlogs = [] }: { initialBlogs?: Blog[] }) {
  const [blogs, setBlogs] = useState<Blog[]>(initialBlogs);
  const [loading, setLoading] = useState(initialBlogs.length === 0);

  useEffect(() => {
    if (initialBlogs.length > 0) {
      setLoading(false);
      return;
    }
    blogsApi
      .getAll({ page: 1, limit: 3, sortBy: '-createdAt' })
      .then((res) => setBlogs(res.data?.blogs ?? []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, [initialBlogs.length]);

  const [lead, ...rest] = blogs.slice(0, 3);

  return (
    <section aria-labelledby="blog-heading" className="section-shell py-3 text-ink">
      <div className="section-island relative overflow-hidden px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="relative mx-auto max-w-[1360px]">
          <SectionIntro
            id="blog-heading"
            label="Journal"
            title={
              <>
                Notes from the <span className="accent-serif text-brand">build floor</span>
              </>
            }
            aside={
              <Link
                href="/blogs"
                className="group inline-flex w-fit items-center gap-2 text-[15px] font-medium underline decoration-line-strong underline-offset-[6px]"
              >
                All articles <ArrowGlyph />
              </Link>
            }
          />

          {loading ? (
            <div className="mt-16 grid gap-4 lg:grid-cols-12" aria-busy="true">
              <div className="h-80 animate-pulse rounded-[26px] bg-paper-2/80 lg:col-span-7" />
              <div className="space-y-4 lg:col-span-5">
                <div className="h-36 animate-pulse rounded-[22px] bg-paper-2/80" />
                <div className="h-36 animate-pulse rounded-[22px] bg-paper-2/80" />
              </div>
            </div>
          ) : !lead ? (
            <p className="mt-16 text-ink-soft">New articles are on the way.</p>
          ) : (
            <div className="mt-16 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <ScrollCard3D wrapperClassName="lg:col-span-7" delay={0.05} maxTilt={8} className="rounded-[26px]">
                <Link href={blogPath(lead)} className="card-3d-face group block overflow-hidden rounded-[26px]">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {(() => {
                      const src = getDisplayImageUrl(lead) || FALLBACKS[0];
                      return (
                        <Image
                          src={src}
                          alt={lead.name}
                          fill
                          sizes="(min-width:1024px) 58vw, 100vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.05]"
                          unoptimized={typeof src === 'string' && src.startsWith('http')}
                        />
                      );
                    })()}
                    <span className="card-3d-pop absolute left-5 top-5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#060b2e]">
                      Latest
                    </span>
                  </div>
                  <div className="card-3d-pop p-6 sm:p-7">
                    <p className="text-sm text-muted">{formatDate(lead.createdAt)}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight transition-colors group-hover:text-brand sm:text-3xl">
                      {lead.name}
                    </h3>
                  </div>
                </Link>
              </ScrollCard3D>

              <ul className="flex flex-col gap-4 lg:col-span-5">
                {rest.map((b, i) => {
                  const src = getDisplayImageUrl(b) || FALLBACKS[(i + 1) % FALLBACKS.length];
                  return (
                    <ScrollCard3D key={b._id} as="li" delay={0.1 + i * 0.08} maxTilt={9} className="rounded-[22px]">
                      <Link href={blogPath(b)} className="card-3d-face group grid grid-cols-[1fr_110px] gap-4 overflow-hidden rounded-[22px] p-4">
                        <div className="card-3d-pop">
                          <p className="text-sm text-muted">{formatDate(b.createdAt)}</p>
                          <h3 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight transition-colors group-hover:text-brand sm:text-xl">
                            {b.name}
                          </h3>
                        </div>
                        <div className="card-3d-pop relative aspect-square overflow-hidden rounded-xl border border-line">
                          <Image
                            src={src}
                            alt=""
                            fill
                            sizes="110px"
                            className="object-cover transition duration-500 group-hover:scale-105"
                            unoptimized={typeof src === 'string' && src.startsWith('http')}
                          />
                        </div>
                      </Link>
                    </ScrollCard3D>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
