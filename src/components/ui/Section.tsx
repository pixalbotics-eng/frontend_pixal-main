'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';

/** Fade/rise on first scroll into view. */
export function Reveal({
  children,
  delay = 0,
  className = '',
  as = 'div',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: 'div' | 'li' | 'article';
}) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}

/** Section header: small label, large heading on the left, lead/actions on the right. */
export function SectionIntro({
  label,
  title,
  lead,
  aside,
  id,
}: {
  label: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  aside?: React.ReactNode;
  id?: string;
}) {
  return (
    <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7" data-aos="fade-up">
        <p className="mb-5 text-sm text-muted">{label}</p>
        <h2
          id={id}
          className="font-display text-[clamp(2.2rem,1.3rem+3.2vw,4.2rem)] font-semibold leading-[1] tracking-[-0.04em] text-ink"
        >
          {title}
        </h2>
      </div>
      {(lead || aside) && (
        <div className="flex flex-col items-start gap-6 lg:col-span-5 lg:pb-2" data-aos="fade-up" data-aos-delay="80">
          {lead && <p className="max-w-md text-[17px] leading-relaxed text-ink-soft">{lead}</p>}
          {aside}
        </div>
      )}
    </div>
  );
}

/** Card that tilts toward the pointer (mouse only). */
export function TiltCard({ children, className = '', max = 6 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(px * max * 2).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-py * max * 2).toFixed(2)}deg`);
  };
  const onLeave = () => {
    ref.current?.style.setProperty('--rx', '0deg');
    ref.current?.style.setProperty('--ry', '0deg');
  };
  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={`tilt ${className}`}>
      {children}
    </div>
  );
}

export const ArrowGlyph = ({ className = '' }: { className?: string }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Underlined text link with arrow, used for "view all" actions. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="group inline-flex items-center gap-2 text-[15px] font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-[6px] transition hover:decoration-ink"
    >
      {children}
      <ArrowGlyph className="transition-transform group-hover:translate-x-1" />
    </a>
  );
}
