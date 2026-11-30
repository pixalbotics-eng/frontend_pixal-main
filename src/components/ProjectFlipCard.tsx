'use client';

import type { ComponentType, KeyboardEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';

import { ArrowRightIcon } from './ui/Icons';
import { projectPath } from '@/lib/slug';

/** Desktop / trackpad: CSS hover flip. Touch phones: tap to flip (hover is unreliable). */
function usePrefersHoverFlip(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined') return () => {};
      const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia('(hover: hover) and (pointer: fine)').matches,
    () => true,
  );
}

export function projectDescriptionPreview(description: string | undefined, maxLen = 140): string {
  if (!description) return 'No description.';
  const plain = description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (!plain) return 'No description.';
  return plain.slice(0, maxLen) + (plain.length > maxLen ? '...' : '');
}

type IconComponent = ComponentType<{ className?: string; size?: number }>;

export interface ProjectFlipCardProps {
  project: { _id: string; name: string };
  imageSrc: string | StaticImageData;
  index: number;
  isInView?: boolean;
  gradient?: string;
  Icon?: IconComponent;
  descriptionPreview: string;
  imagePriority?: boolean;
}

export default function ProjectFlipCard({
  project,
  imageSrc,
  index,
  descriptionPreview,
  imagePriority,
}: ProjectFlipCardProps) {
  const num = String(index + 1).padStart(2, '0');
  const prefersHoverFlip = usePrefersHoverFlip();
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (prefersHoverFlip) setFlipped(false);
  }, [prefersHoverFlip]);

  const handleCardClick = useCallback(
    (e: MouseEvent) => {
      if (prefersHoverFlip) return;
      if ((e.target as HTMLElement).closest('a')) return;
      setFlipped((f) => !f);
    },
    [prefersHoverFlip],
  );

  const handleCardKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (prefersHoverFlip) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      setFlipped((f) => !f);
    },
    [prefersHoverFlip],
  );

  const detailHint = prefersHoverFlip ? 'Hover for details' : 'Tap for details';

  return (
    <article
      data-aos={index % 2 === 0 ? 'fade-up' : 'zoom-in'}
      data-aos-delay={Math.min((index % 3) * 70, 210)}
      tabIndex={prefersHoverFlip ? undefined : 0}
      aria-expanded={prefersHoverFlip ? undefined : flipped}
      aria-label={
        prefersHoverFlip
          ? `${project.name}, hover to see project details`
          : flipped
            ? `${project.name}, details shown, tap to go back`
            : `${project.name}, tap to see project details`
      }
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      className={`group relative h-[min(90vw,460px)] sm:h-[430px] outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${!prefersHoverFlip ? 'cursor-pointer touch-manipulation' : ''}`}
    >
      <div className="h-full w-full [perspective:1400px]">
        <div
          className={`relative h-full w-full rounded-[26px] border border-line bg-surface [transform-style:preserve-3d] ease-[cubic-bezier(0.23,1,0.32,1)] ${
            prefersHoverFlip
              ? 'transition-[transform,box-shadow,border-color] duration-[800ms] group-hover:[transform:rotateY(180deg)] group-hover:border-brand/30 group-hover:shadow-[0_28px_50px_-28px_rgba(29,69,245,0.45)]'
              : `transition-[transform,box-shadow,border-color] duration-500 ${flipped ? '[transform:rotateY(180deg)] border-brand/30 shadow-[0_28px_50px_-28px_rgba(29,69,245,0.45)]' : ''}`
          }`}
        >
          {/* Front */}
          <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[26px] bg-surface [backface-visibility:hidden]">
            <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-2.5 sm:px-5">
              <span className="rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Project</span>
              <span className="font-display text-xs tabular-nums text-muted">{num}</span>
            </div>

            <div className="relative min-h-0 flex-1 overflow-hidden bg-paper">
              <Image
                src={imageSrc}
                alt={project.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center"
                priority={imagePriority}
                unoptimized={typeof imageSrc === 'string' ? imageSrc.startsWith('http') : false}
              />
            </div>

            <div className="shrink-0 border-t border-line bg-surface/95 px-4 py-3 backdrop-blur-sm sm:px-5 sm:py-3.5">
              <p className="line-clamp-2 font-display text-base font-semibold leading-snug tracking-tight text-ink sm:text-lg">
                {project.name}
              </p>
              <p className="mt-1 text-xs text-muted">{detailHint}</p>
            </div>
          </div>

          {/* Back */}
          <div className="absolute inset-0 flex flex-col overflow-hidden rounded-[26px] border border-line bg-night p-6 text-white sm:p-7 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#8fa5ff]">Overview</p>
            <h3 className="mt-2 font-display text-xl font-semibold leading-tight tracking-tight sm:text-2xl">{project.name}</h3>
            <div className="mt-3 h-1 w-12 shrink-0 rounded-full bg-accent" />
            <p className="mt-4 flex-1 overflow-hidden text-sm leading-relaxed text-white/70 sm:text-base line-clamp-8">
              {descriptionPreview}
            </p>
            <Link
              href={projectPath(project)}
              onClick={(e) => e.stopPropagation()}
              className="mt-5 flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-brand py-3 text-sm font-medium text-white shadow-[0_4px_0_0_var(--brand-deep)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <span>View project</span>
              <ArrowRightIcon size={16} className="opacity-95" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
