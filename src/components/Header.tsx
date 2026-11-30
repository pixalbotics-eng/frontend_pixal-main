'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import siteContent from '@/data/site-content.json';

const nav = siteContent.navigation;

const SERVICES = [
  { label: 'SaaS & web platforms', note: 'Next.js, Node, cloud', href: '/services/web-development' },
  { label: 'AI software & automation', note: 'LLM apps, agents, workflows', href: '/services/ai-solutions' },
  { label: 'Mobile apps', note: 'React Native, Flutter', href: '/services/mobile-app-development' },
  { label: 'CRM & GoHighLevel', note: 'Pipelines, funnels, AI bots', href: '/services/crm-gohighlevel' },
  { label: 'Marketing & design', note: 'SEO, ads, brand, UI', href: '/services/digital-marketing' },
];

const LINKS = [
  { label: 'Work', href: '/projects' },
  { label: 'Team', href: '/team' },
  { label: 'Blog', href: '/blogs' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

/** Text that rolls up to a duplicate on hover. */
function Roll({ children }: { children: string }) {
  return (
    <span className="relative block overflow-hidden">
      <span className="block transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-full">{children}</span>
      <span aria-hidden className="absolute inset-0 block translate-y-full transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:translate-y-0">
        {children}
      </span>
    </span>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [svcOpen, setSvcOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const pathname = usePathname();
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setSvcOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSvcOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(href));
  const openSvc = () => {
    window.clearTimeout(closeTimer.current);
    setSvcOpen(true);
  };
  const closeSvc = () => {
    closeTimer.current = window.setTimeout(() => setSvcOpen(false), 120);
  };

  const linkCls =
    'group relative flex h-9 items-center rounded-full px-3.5 text-[14.5px] font-medium text-ink-soft transition-colors hover:text-ink aria-[current=page]:text-ink';

  return (
    <header className="pointer-events-none sticky top-0 z-50 w-full px-3 pt-3 sm:px-5">
      <div
        className={`pointer-events-auto mx-auto flex items-center gap-4 rounded-[20px] border px-3 transition-all duration-500 ease-[cubic-bezier(.2,.8,.2,1)] sm:px-4 ${
          compact || open
            ? 'h-[60px] max-w-[1120px] border-line bg-surface/70 shadow-[0_12px_40px_-16px_rgba(7,10,18,0.28)] backdrop-blur-xl backdrop-saturate-160'
            : 'h-[68px] max-w-[1336px] border-transparent bg-transparent'
        }`}
      >
        <Logo className="pl-1" />

        <nav aria-label="Main" className="mx-auto hidden lg:block">
          <ul className="flex items-center gap-0.5">
            <li className="relative" onMouseEnter={openSvc} onMouseLeave={closeSvc}>
              <button
                type="button"
                aria-expanded={svcOpen}
                aria-controls="services-menu"
                onClick={() => setSvcOpen((v) => !v)}
                onFocus={openSvc}
                className={`${linkCls} gap-1.5 ${isActive('/services') ? 'text-ink' : ''}`}
              >
                <Roll>Services</Roll>
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition-transform duration-300 ${svcOpen ? 'rotate-180' : ''}`}>
                  <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                </svg>
              </button>
              <AnimatePresence>
                {svcOpen && (
                  <motion.div
                    id="services-menu"
                    initial={{ opacity: 0, y: 8, rotateX: -12 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    exit={{ opacity: 0, y: 6, rotateX: -8 }}
                    transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                    style={{ transformOrigin: '50% 0%', transformPerspective: 800 }}
                    className="absolute left-1/2 top-full w-[560px] -translate-x-1/2 pt-3"
                  >
                    <div className="grid grid-cols-[1fr_200px] overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_70px_-20px_rgba(14,15,18,0.35)]">
                      <ul className="p-2">
                        {SERVICES.map((s) => (
                          <li key={s.href + s.label}>
                            <Link href={s.href} className="group/item flex items-center justify-between rounded-xl px-3.5 py-3 transition hover:bg-paper">
                              <span>
                                <span className="block text-[15px] font-medium text-ink">{s.label}</span>
                                <span className="block text-[13px] text-muted">{s.note}</span>
                              </span>
                              <span className="text-muted opacity-0 transition group-hover/item:translate-x-0.5 group-hover/item:opacity-100">→</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link href="/services" className="relative flex flex-col justify-end bg-brand p-5 text-white">
                        <span aria-hidden className="absolute right-4 top-4 h-14 w-14 rotate-45 rounded-xl bg-white/15 shadow-[0_6px_0_0_rgba(0,0,0,0.15)]" />
                        <span className="font-display text-xl font-semibold leading-tight tracking-tight">Not sure what you need?</span>
                        <span className="mt-2 text-sm text-white/80">See every service →</span>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} aria-current={isActive(l.href) ? 'page' : undefined} className={linkCls}>
                  <Roll>{l.label}</Roll>
                  {isActive(l.href) && <span aria-hidden className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-brand" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <ThemeToggle />
          <Link
            href={nav.cta.href}
            className="group hidden h-10 items-center gap-2 rounded-full bg-ink pl-4 pr-1.5 text-sm font-medium text-paper shadow-[0_3px_0_0_rgba(0,0,0,0.25)] transition hover:-translate-y-px active:translate-y-px active:shadow-none sm:inline-flex"
          >
            <Roll>Start a project</Roll>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white transition-transform duration-300 group-hover:rotate-[-45deg]">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
          >
            <span className="relative block h-2.5 w-4" aria-hidden>
              <span className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? 'top-[5px] rotate-45' : 'top-0'}`} />
              <span className={`absolute left-0 h-[1.5px] w-4 bg-current transition-all duration-300 ${open ? 'top-[5px] -rotate-45' : 'top-[9px]'}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 20px)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0 round 20px)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0 round 20px)' }}
            transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-auto mx-auto mt-2 max-h-[calc(100svh-90px)] max-w-[1120px] overflow-y-auto rounded-[20px] border border-line bg-surface p-5 shadow-[0_30px_70px_-20px_rgba(14,15,18,0.35)] lg:hidden"
          >
            <p className="text-xs text-muted">Services</p>
            <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
              {SERVICES.map((s, i) => (
                <motion.li key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.03 }}>
                  <Link href={s.href} className="block rounded-xl bg-paper px-4 py-3">
                    <span className="block text-[15px] font-medium text-ink">{s.label}</span>
                    <span className="block text-xs text-muted">{s.note}</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <ul className="mt-5">
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.04 }}
                  className="border-t border-line"
                >
                  <Link
                    href={l.href}
                    className={`flex items-center justify-between py-3.5 font-display text-[1.75rem] font-semibold tracking-[-0.03em] ${isActive(l.href) ? 'text-brand' : 'text-ink'}`}
                  >
                    {l.label}
                    <span className="text-base text-muted">↗</span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <Link href={nav.cta.href} className="mt-4 flex w-full items-center justify-center rounded-full bg-brand py-3.5 text-[15px] font-medium text-white shadow-[0_4px_0_0_var(--brand-deep)]">
              Start a project
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
