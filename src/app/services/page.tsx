import type { Metadata } from 'next';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import Services from '@/components/Services';
import Stage3D from '@/components/motion/Stage3D';
import { CORE_KEYWORDS, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: { absolute: 'Software Development & AI Services | Pixalbotics' },
  description:
    'Explore Pixalbotics software services, including web development, mobile app development, AI solutions, CRM & GoHighLevel, and digital marketing.',
  keywords: [...CORE_KEYWORDS, 'software services'],
  alternates: { canonical: `${SITE_URL}/services` },
};

const CATEGORIES = [
  { href: '/services/web-development', name: 'Web Development Services' },
  { href: '/services/mobile-app-development', name: 'Mobile App Development' },
  { href: '/services/ai-solutions', name: 'AI Solutions' },
  { href: '/services/crm-gohighlevel', name: 'CRM & GoHighLevel' },
  { href: '/services/digital-marketing', name: 'Digital Marketing & Design' },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Our Services"
        description="Software development and growth solutions tailored for growth-focused brands."
        badge="Expert Solutions"
        topic="backend"
        stageVariant="ring"
      />
      <Services />

      <section className="bg-paper pb-20 text-ink lg:pb-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12">
          <Stage3D tilt={8} depth={50}>
            <nav aria-label="Service categories" data-aos="fade-up">
              <p className="text-sm text-muted">All categories</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,1.2rem+2.5vw,3.25rem)] font-semibold tracking-[-0.04em]">
                Pick a service to go <span className="accent-serif text-brand">deeper</span>
              </h2>
              <ul className="mt-8 border-t border-line-strong">
                {CATEGORIES.map((s, i) => (
                  <li key={s.href} className="border-b border-line-strong" data-aos="fade-up" data-aos-delay={i * 60}>
                    <Link
                      href={s.href}
                      className="group flex items-center justify-between py-5 font-display text-2xl font-semibold tracking-tight transition hover:text-brand sm:text-3xl"
                    >
                      {s.name}
                      <span className="text-muted transition group-hover:translate-x-1 group-hover:text-brand">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Stage3D>
        </div>
      </section>
    </>
  );
}
