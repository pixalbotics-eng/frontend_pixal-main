'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import AOS from 'aos';
import 'aos/dist/aos.css';

/** Boot AOS once and refresh on route changes. Honours prefers-reduced-motion. */
export default function AosInit() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    AOS.init({
      duration: 900,
      easing: 'ease-out-cubic',
      once: true,
      offset: 70,
      delay: 0,
      mirror: false,
      anchorPlacement: 'top-bottom',
      disable: reduce,
    });
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => AOS.refresh(), 50);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
