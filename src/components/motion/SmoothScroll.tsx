'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

/**
 * Inertial smooth scrolling for the public site. Skipped for admin pages,
 * touch-first devices (native scroll feels better) and reduced motion.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const disabled = pathname?.startsWith('/admin');

  useEffect(() => {
    if (disabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, anchors: true });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [disabled]);

  return null;
}
