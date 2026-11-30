'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { LinkedinIcon, InstagramIcon, MailIcon } from './ui/Icons';
import { teamApi, type TeamMember } from '@/api';
import { getDisplayImageUrl } from '@/api/config';
import EmptyState from './ui/EmptyState';
import { useRefetchOnWindowFocus } from '@/hooks';
import { SectionIntro } from './ui/Section';
import Card3D from './motion/Card3D';
import Stage3D from './motion/Stage3D';

const PlayCanvasStage = dynamic(() => import('./three/PlayCanvasStage'), { ssr: false });

function getMemberImage(member: TeamMember) {
  const url = getDisplayImageUrl(member);
  return url || null;
}

function getRoleSortOrder(member: TeamMember): number {
  const rawRole = (member.role || member.position || '').toLowerCase().trim();
  const normalizedRole = rawRole.replace(/[\s_-]+/g, '');
  if (normalizedRole.includes('ceo')) return 0;
  if (normalizedRole.includes('cofounder') || normalizedRole.includes('founder')) return 1;
  if (normalizedRole.includes('cto')) return 2;
  if (normalizedRole.includes('teamlead')) return 3;
  return 4;
}

function sortTeamByRole(members: TeamMember[]): TeamMember[] {
  return [...members].sort((a, b) => getRoleSortOrder(a) - getRoleSortOrder(b));
}

export default function TeamSection() {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const membersPerPage = 10;

  const fetchTeam = useCallback(
    (page = currentPage + 1) => {
      setLoading(true);
      teamApi
        .getAll({ page, limit: membersPerPage })
        .then((res) => {
          setTeamMembers(res.data?.team ?? []);
          setTotalPages(Math.max(1, res.pagination?.totalPages ?? 1));
        })
        .catch(() => setTeamMembers([]))
        .finally(() => setLoading(false));
    },
    [currentPage],
  );

  useEffect(() => {
    void Promise.resolve().then(() => fetchTeam(currentPage + 1));
  }, [fetchTeam, currentPage]);

  useRefetchOnWindowFocus(fetchTeam);

  const currentMembers = useMemo(() => sortTeamByRole(teamMembers), [teamMembers]);
  const activePage = Math.min(currentPage, totalPages - 1);

  return (
    <>
      <section className="relative overflow-hidden bg-paper py-20 text-ink lg:py-28">
        <div className="relative mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <SectionIntro
            label="People"
            title={
              <>
                The minds behind the <span className="accent-serif text-brand">build</span>
              </>
            }
            lead="Engineers, designers and marketers shipping software, AI and growth systems for teams worldwide."
          />

          <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {loading ? (
              <div className="col-span-full flex flex-col items-center justify-center py-16 text-muted">
                <div className="mb-3 h-10 w-10 animate-spin rounded-full border-2 border-line border-t-brand" />
                <p>Loading team...</p>
              </div>
            ) : teamMembers.length === 0 ? (
              <div className="col-span-full">
                <EmptyState message="No team members yet." />
              </div>
            ) : (
              currentMembers.map((member, index) => {
                const imgUrl = getMemberImage(member);
                const initials = member.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2);
                return (
                  <div
                    key={member._id}
                    data-aos={index % 3 === 0 ? 'fade-up' : index % 3 === 1 ? 'zoom-in' : 'fade-left'}
                    data-aos-delay={Math.min((index % 3) * 80, 240)}
                  >
                    <Card3D max={8} className="rounded-[26px]">
                      <article className="flex h-full flex-col overflow-hidden rounded-[26px] border border-line bg-surface p-6 sm:p-8">
                        <div className="relative mx-auto mb-6 h-28 w-28 sm:h-32 sm:w-32" style={{ transform: 'translateZ(28px)' }}>
                          <div className="h-full w-full overflow-hidden rounded-full border border-line-strong bg-paper shadow-[0_18px_40px_-24px_rgba(29,69,245,0.45)]">
                            {imgUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={imgUrl} alt={member.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-brand/10">
                                <span className="font-display text-3xl font-semibold text-brand">{initials}</span>
                              </div>
                            )}
                          </div>
                          <span className="absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-surface bg-accent" aria-hidden />
                        </div>

                        <div className="flex flex-grow flex-col text-center" style={{ transform: 'translateZ(20px)' }}>
                          <h3 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{member.name}</h3>
                          {(member.role || member.position) && (
                            <p className="mt-2 text-sm font-medium text-brand">{member.role || member.position}</p>
                          )}
                          {member.bio ? (
                            <div
                              className="rich-content mt-4 text-left text-sm leading-relaxed text-ink-soft sm:text-base"
                              dangerouslySetInnerHTML={{ __html: member.bio }}
                            />
                          ) : (
                            <p className="mt-4 text-ink-soft">—</p>
                          )}
                        </div>

                        <div className="mt-6 flex items-center justify-center gap-2 border-t border-line pt-5" style={{ transform: 'translateZ(24px)' }}>
                          <a
                            href="mailto:info@pixalbotic.com"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-brand hover:text-brand"
                            aria-label="Email"
                          >
                            <MailIcon size={18} />
                          </a>
                          <a
                            href="https://www.instagram.com/Pixal_Botics"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-brand hover:text-brand"
                            aria-label="Instagram"
                          >
                            <InstagramIcon size={18} />
                          </a>
                          <a
                            href="https://www.linkedin.com/company/pixalbotics"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-brand hover:text-brand"
                            aria-label="LinkedIn"
                          >
                            <LinkedinIcon size={18} />
                          </a>
                        </div>
                      </article>
                    </Card3D>
                  </div>
                );
              })
            )}
          </div>

          {!loading && teamMembers.length > 0 && totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-4" data-aos="fade-up">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => (prev - 1 + totalPages) % totalPages)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
                aria-label="Previous page"
              >
                Previous
              </button>
              <div className="flex items-center gap-2">
                {Array.from({ length: totalPages }).map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setCurrentPage(index)}
                    className={`h-2 rounded-full transition-all ${
                      index === activePage ? 'w-8 bg-brand' : 'w-2 bg-line hover:bg-muted'
                    }`}
                    aria-label={`Go to page ${index + 1}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => (prev + 1) % totalPages)}
                className="rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
                aria-label="Next page"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Join CTA with PlayCanvas */}
      <section className="bg-night py-20 text-white lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="lg:col-span-6" data-aos="fade-right">
            <Stage3D tilt={6} depth={40}>
              <p className="text-sm text-white/50">Careers</p>
              <h3 className="mt-3 font-display text-[clamp(2rem,1.3rem+2.2vw,3.25rem)] font-semibold tracking-[-0.04em]">
                Join the <span className="accent-serif text-[#8fa5ff]">team</span>
              </h3>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/70">
                We&apos;re always looking for people who care about craft, AI and shipping real products. Tell us what you build.
              </p>
              <Link
                href="/contact"
                className="mt-8 inline-flex rounded-full bg-brand px-6 py-3.5 text-sm font-medium text-white shadow-[0_6px_0_0_var(--brand-deep)] transition hover:brightness-110"
              >
                View open positions
              </Link>
            </Stage3D>
          </div>
          <div className="relative lg:col-span-6" data-aos="zoom-in" data-aos-delay="100">
            <div className="relative mx-auto aspect-square max-w-md overflow-hidden rounded-[32px] border border-white/10 bg-[#080e2a]">
              <PlayCanvasStage variant="orbit" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
