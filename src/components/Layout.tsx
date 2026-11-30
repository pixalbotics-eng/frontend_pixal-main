'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import SmoothScroll from './motion/SmoothScroll';
import AosInit from './motion/AosInit';
import { THEME_KEY } from '@/lib/theme';

const SiteBackdrop = dynamic(() => import('./three/SiteBackdrop'), { ssr: false });

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith('/admin');

  // Admin is light-only; restore the visitor's theme when they come back.
  useEffect(() => {
    const root = document.documentElement;
    if (isAdmin) {
      root.removeAttribute('data-theme');
      return;
    }
    if (!root.hasAttribute('data-theme')) {
      let t: string | null = null;
      try {
        t = localStorage.getItem(THEME_KEY);
      } catch {
        /* ignore */
      }
      if (t !== 'light' && t !== 'dark') t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.setAttribute('data-theme', t);
    }
  }, [isAdmin]);

  if (isAdmin) return <>{children}</>;

  return (
    <div className="site relative flex min-h-screen flex-col overflow-x-clip">
      <SiteBackdrop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>
      <SmoothScroll />
      <AosInit />
      <Header />
      <main id="main" className="relative z-10 flex-1">
        {children}
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
