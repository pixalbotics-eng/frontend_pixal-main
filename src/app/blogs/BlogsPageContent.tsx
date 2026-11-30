'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import PageHero from '@/components/PageHero';
import Image from 'next/image';
import Link from 'next/link';
import { images } from '@/images';
import { blogsApi, type Blog } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import EmptyState from '@/components/ui/EmptyState';
import ListPagination from '@/components/ui/ListPagination';
import { useRefetchOnWindowFocus } from '@/hooks';
import { SEO_BLOG_POSTS } from '@/lib/seo';
import { type PaginationMeta } from '@/lib/pagination';
import { blogPath } from '@/lib/slug';
import { SectionIntro, ArrowGlyph } from '@/components/ui/Section';
import Card3D from '@/components/motion/Card3D';

const PAGE_SIZE = 9;

function getBlogImage(blog: Blog, index: number) {
  const url = getDisplayImageUrl(blog);
  if (url) return url;
  const fallbacks = [
    images.robots.heroMain,
    images.robots.solution1,
    images.robots.solution2,
    images.robots.solution3,
    images.robots.solution4,
    images.robots.empoweringTop,
  ];
  return fallbacks[index % fallbacks.length];
}

function formatDate(s: string) {
  try {
    return new Date(s).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return s;
  }
}

function BlogsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const pageFromUrl = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const skipScrollRef = useRef(true);

  const setPage = useCallback(
    (next: number) => {
      const p = Math.max(1, next);
      const params = new URLSearchParams(searchParams.toString());
      if (p <= 1) params.delete('page');
      else params.set('page', String(p));
      const q = params.toString();
      router.push(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const fetchBlogs = useCallback(() => {
    setLoading(true);
    blogsApi
      .getAll({ page: pageFromUrl, limit: PAGE_SIZE, sortBy: '-createdAt' })
      .then((res) => {
        const list = res.data?.blogs ?? [];
        if (list.length === 0 && pageFromUrl > 1) {
          setPage(1);
          return;
        }
        setBlogs(list);
        setPagination(res.pagination ?? null);
      })
      .catch(() => {
        setBlogs([]);
        setPagination(null);
      })
      .finally(() => setLoading(false));
  }, [pageFromUrl, setPage]);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  useRefetchOnWindowFocus(fetchBlogs);

  useEffect(() => {
    if (skipScrollRef.current) {
      skipScrollRef.current = false;
      return;
    }
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pageFromUrl]);

  const [featured, ...rest] = blogs;

  return (
    <>
      <PageHero
        title="Our Blog"
        description="Stay updated with the latest trends, insights, and best practices in AI, technology, and software development"
        badge="Latest Updates"
        topic="frontend"
        stageVariant="orbit"
      />

      {/* SEO guides band */}
      <section className="border-b border-line bg-surface py-16 text-ink lg:py-20">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" data-aos="fade-up">
            <div>
              <p className="text-sm text-muted">Featured guides</p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,1.2rem+1.8vw,2.75rem)] font-semibold tracking-[-0.03em]">
                SEO & growth <span className="accent-serif text-brand">playbooks</span>
              </h2>
            </div>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {SEO_BLOG_POSTS.map((post, i) => (
              <Link
                key={post.slug}
                href={`/blogs/${post.slug}`}
                data-aos="fade-up"
                data-aos-delay={i * 80}
                className="group rounded-[24px] border border-line bg-paper p-6 transition hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_24px_40px_-28px_rgba(29,69,245,0.4)]"
              >
                <span className="font-display text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight transition group-hover:text-brand">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{post.description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                  Read <ArrowGlyph />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section ref={sectionRef} className="relative overflow-hidden bg-paper py-20 text-ink lg:py-28">
        <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <SectionIntro
            label="All articles"
            title={
              <>
                Notes from the <span className="accent-serif text-brand">build floor</span>
              </>
            }
            lead="Practical writing on software, AI automation, CRM and growth — written by the people shipping the work."
          />

          {loading ? (
            <div className="mt-16 flex flex-col items-center justify-center py-16 text-muted">
              <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />
              <p>Loading blogs...</p>
            </div>
          ) : blogs.length === 0 ? (
            <div className="mt-16">
              <EmptyState message="No blogs yet." />
            </div>
          ) : (
            <>
              {/* Lead feature */}
              {featured && (
                <div className="mt-16" data-aos="zoom-in-up">
                  <Card3D max={6} className="rounded-[28px]">
                    <Link href={blogPath(featured)} className="group grid overflow-hidden rounded-[28px] border border-line bg-surface lg:grid-cols-12">
                      <div className="relative aspect-[16/10] lg:col-span-7 lg:aspect-auto lg:min-h-[360px]">
                        <Image
                          src={getBlogImage(featured, 0)}
                          alt={featured.name}
                          fill
                          sizes="(min-width:1024px) 58vw, 100vw"
                          className="object-cover transition duration-700 group-hover:scale-[1.03]"
                          priority
                          unoptimized={typeof getBlogImage(featured, 0) === 'string' && String(getBlogImage(featured, 0)).startsWith('http')}
                        />
                      </div>
                      <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-5" style={{ transform: 'translateZ(24px)' }}>
                        <p className="text-sm text-muted">{formatDate(featured.createdAt)}</p>
                        <h3 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight transition group-hover:text-brand">
                          {featured.name}
                        </h3>
                        <p className="mt-4 text-ink-soft">
                          {(featured.content ? featured.content.replace(/<[^>]*>/g, '') : '').slice(0, 160)}
                          …
                        </p>
                        <span className="mt-8 inline-flex items-center gap-2 text-sm font-medium underline decoration-line-strong underline-offset-[6px]">
                          Read article <ArrowGlyph />
                        </span>
                      </div>
                    </Link>
                  </Card3D>
                </div>
              )}

              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                {rest.map((blog, index) => {
                  const imageSrc = getBlogImage(blog, index + 1);
                  const plain = blog.content ? blog.content.replace(/<[^>]*>/g, '') : '';
                  const excerpt = plain ? plain.slice(0, 110) + (plain.length > 110 ? '...' : '') : 'No excerpt.';
                  return (
                    <div
                      key={blog._id}
                      data-aos={index % 3 === 0 ? 'fade-up' : index % 3 === 1 ? 'fade-up' : 'zoom-in'}
                      data-aos-delay={Math.min((index % 3) * 70, 210)}
                    >
                      <Card3D max={7} className="rounded-[26px]">
                        <article className="flex h-full flex-col overflow-hidden rounded-[26px] border border-line bg-surface">
                          <Link href={blogPath(blog)} className="group block h-full">
                            <div className="relative aspect-[16/10] overflow-hidden bg-paper">
                              <Image
                                src={imageSrc}
                                alt={blog.name}
                                fill
                                sizes="(max-width:768px) 100vw, (max-width:1024px) 50vw, 33vw"
                                className="object-cover transition duration-700 group-hover:scale-[1.04]"
                                unoptimized={typeof imageSrc === 'string' && imageSrc.startsWith('http')}
                              />
                            </div>
                            <div className="flex flex-grow flex-col p-6" style={{ transform: 'translateZ(18px)' }}>
                              <p className="text-sm text-muted">{formatDate(blog.createdAt)}</p>
                              <h3 className="mt-2 font-display text-xl font-semibold leading-snug tracking-tight transition group-hover:text-brand sm:text-2xl">
                                {blog.name}
                              </h3>
                              <p className="mt-3 flex-grow text-sm leading-relaxed text-ink-soft">{excerpt}</p>
                              <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-brand">
                                Read more <ArrowGlyph />
                              </span>
                            </div>
                          </Link>
                        </article>
                      </Card3D>
                    </div>
                  );
                })}
              </div>
              <ListPagination meta={pagination} onPageChange={setPage} isLoading={loading} />
            </>
          )}
        </div>
      </section>
    </>
  );
}

function BlogsPageFallback() {
  return (
    <>
      <PageHero
        title="Our Blog"
        description="Stay updated with the latest trends, insights, and best practices in AI, technology, and software development"
        badge="Latest Updates"
        topic="frontend"
        stageVariant="orbit"
      />
      <section className="bg-paper py-20">
        <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-center px-5 py-16 text-muted">
          <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />
          <p>Loading blogs...</p>
        </div>
      </section>
    </>
  );
}

export default function BlogsPageContent() {
  return (
    <Suspense fallback={<BlogsPageFallback />}>
      <BlogsPageInner />
    </Suspense>
  );
}
