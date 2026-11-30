import React from 'react';
import Link from 'next/link';
import Logo from './Logo';
import FooterCTA from './FooterCTA';
import {
  UK_PHONE_DISPLAY,
  UK_PHONE_E164,
  UK_PHONE_WA_DIGITS,
  PK_SALES_PHONE_DISPLAY,
  PK_SALES_PHONE_E164,
  PK_SALES_WHATSAPP_DIGITS,
} from '@/config/contact';
import siteContent from '@/data/site-content.json';

const ft = siteContent.footer;
const navCta = siteContent.navigation.cta;

function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  if (isExternal(href) || href.startsWith('mailto:')) {
    return (
      <a
        href={href}
        className="text-white/60 transition-colors hover:text-white"
        {...(isExternal(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className="text-white/60 transition-colors hover:text-white">
      {children}
    </Link>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#060b2e] text-white">
      <FooterCTA bookHref={navCta.href} />

      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 border-t border-night-line py-14 md:grid-cols-12">
          <div className="col-span-2 md:col-span-4">
            <Logo onDark />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">{ft.tagline}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {ft.socialLinks.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    {...(isExternal(s.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="inline-flex rounded-full border border-white/20 px-3.5 py-1.5 text-xs text-white/70 transition hover:border-white/50 hover:text-white"
                  >
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Quick links" className="md:col-span-2">
            <h3 className="text-sm text-white/45">{ft.quickLinksTitle}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {ft.quickLinks.map((l) => (
                <li key={l.href}>
                  <FooterLink href={l.href}>{l.label}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="md:col-span-2">
            <h3 className="text-sm text-white/45">{ft.companyTitle}</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {ft.companyLinks.map((l) => (
                <li key={l.href}>
                  <FooterLink href={l.href}>{l.label}</FooterLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-4">
            <h3 className="text-sm text-white/45">{ft.contactTitle}</h3>
            <dl className="mt-5 grid grid-cols-1 gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-white/45">Email</dt>
                <dd className="mt-1">
                  <a href={ft.contactEmailHref} className="text-white underline-offset-4 hover:underline">
                    {ft.contactEmailDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-white/45">Hours</dt>
                <dd className="mt-1 text-white/80">{ft.hoursLine}</dd>
              </div>
              <div>
                <dt className="text-white/45">{ft.phoneLabel}</dt>
                <dd className="mt-1 space-y-1">
                  <a href={`tel:${UK_PHONE_E164}`} className="block text-white/80 hover:text-white">
                    UK {UK_PHONE_DISPLAY}
                  </a>
                  <a href={`tel:${PK_SALES_PHONE_E164}`} className="block text-white/80 hover:text-white">
                    PK {PK_SALES_PHONE_DISPLAY}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-white/45">{ft.whatsappLabel}</dt>
                <dd className="mt-1 space-y-1">
                  <a
                    href={`https://wa.me/${UK_PHONE_WA_DIGITS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-white/80 hover:text-white"
                  >
                    UK chat
                  </a>
                  <a
                    href={`https://wa.me/${PK_SALES_WHATSAPP_DIGITS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-white/80 hover:text-white"
                  >
                    PK sales chat
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-night-line py-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {ft.copyrightBrand}. All rights reserved.
          </p>
          <ul className="flex gap-5">
            {ft.bottomLinks.map((l) => (
              <li key={l.href}>
                <FooterLink href={l.href}>{l.label}</FooterLink>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* oversized wordmark, cropped by the footer edge */}
      <p
        aria-hidden
        className="pointer-events-none select-none whitespace-nowrap px-4 font-display text-[22vw] font-semibold leading-[0.75] tracking-[-0.06em] text-white/[0.04] lg:px-12"
      >
        pixalbotics
      </p>
    </footer>
  );
}
