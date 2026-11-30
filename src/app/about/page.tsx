import Link from 'next/link';
import PageHero from '@/components/PageHero';
import AboutSection from '@/components/AboutSection';
import Testimonials from '@/components/Testimonials';
import Stage3D from '@/components/motion/Stage3D';
import siteContent from '@/data/site-content.json';
import seoContent from '@/data/seo-content.json';

const aboutSeo = seoContent.pages.about;

const ABOUT_DETAILS = [
  {
    heading: 'What Pixalbotics Does',
    content:
      'Pixalbotics is a software development and AI company that builds a business end to end: custom web platforms and SaaS products, mobile apps, AI automation and chatbots, CRM and GoHighLevel systems, and the branding, logo and SEO that help people find you. Clients come to us with an idea or a broken process, and we turn it into working technology that the team actually uses.',
  },
  {
    heading: 'How We Work With Clients',
    content:
      'We work with startups, agencies and growing companies across the United States, United Kingdom, Australia and the UAE. Every engagement starts with a short discovery phase to agree on goals and scope, followed by design, development in small reviewable milestones, testing, and launch. Communication stays in writing on a shared board with regular calls scheduled around your time zone, and we stay on after launch for support and new features.',
  },
  {
    heading: 'Why Teams Choose Us',
    content:
      'Because design, engineering, AI and marketing sit in one team, nothing gets lost between agencies. We keep client work confidential, explain technical decisions in plain language, and measure success by business outcomes such as leads, bookings, time saved and revenue, rather than by the number of features shipped.',
  },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const metadata = {
  title: aboutSeo.metadataTitle,
  description: aboutSeo.metadataDescription,
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  const ph = siteContent.pages.about.pageHero;

  return (
    <>
      <PageHero title={ph.title} description={ph.description} badge={ph.badge} topic={ph.topic} stageVariant="core" />
      <AboutSection />

      <section className="bg-paper py-20 text-ink lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <aside className="hidden lg:col-span-3 lg:block" data-aos="fade-right">
            <nav aria-label="On this page" className="sticky top-28">
              <p className="text-sm text-muted">On this page</p>
              <ol className="mt-4 space-y-2.5 border-l border-line pl-4 text-sm">
                {ABOUT_DETAILS.map((s) => (
                  <li key={s.heading}>
                    <a href={`#${slug(s.heading)}`} className="text-ink-soft transition hover:text-brand">
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
              <Link
                href="/contact"
                className="mt-8 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-brand hover:text-white"
              >
                Start a conversation
              </Link>
            </nav>
          </aside>

          <div className="lg:col-span-8 lg:col-start-5">
            {ABOUT_DETAILS.map((s, i) => (
              <div key={s.heading} data-aos="fade-up" data-aos-delay={i * 80}>
                <Stage3D tilt={8} depth={60}>
                  <article
                    id={slug(s.heading)}
                    className="scroll-mt-28 border-t border-line-strong py-10 first:border-t-0 first:pt-0"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="text-sm text-muted">{String(i + 1).padStart(2, '0')}</span>
                      <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{s.heading}</h2>
                    </div>
                    <p className="mt-5 text-lg leading-8 text-ink-soft sm:pl-10">{s.content}</p>
                  </article>
                </Stage3D>
              </div>
            ))}

            <div
              className="mt-10 rounded-[28px] bg-brand p-8 text-white shadow-[0_8px_0_0_var(--brand-deep)] sm:p-12"
              data-aos="zoom-in"
            >
              <p className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Ready to build with us?
              </p>
              <p className="mt-3 max-w-lg text-white/80">
                Tell us what you&rsquo;re shipping. You&rsquo;ll get a clear plan, timeline and estimate.
              </p>
              <Link
                href="/booking"
                className="mt-8 inline-flex rounded-full bg-white px-6 py-3.5 text-sm font-medium text-[#0e0f12] transition hover:bg-[#dfe5ff]"
              >
                Book a free consult
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Testimonials />
    </>
  );
}
