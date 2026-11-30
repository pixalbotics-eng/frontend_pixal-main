import Link from "next/link";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";
import PageHero from "./PageHero";
import Stage3D from "./motion/Stage3D";
import { safeJsonLd } from "@/lib/security";

const SERVICES: Array<{ path: string; name: string }> = [
  { path: "/services/web-development", name: "Web Development" },
  { path: "/services/mobile-app-development", name: "Mobile App Development" },
  { path: "/services/ai-solutions", name: "AI Solutions & Automation" },
  { path: "/services/crm-gohighlevel", name: "CRM & GoHighLevel" },
  { path: "/services/digital-marketing", name: "Digital Marketing & Design" },
];

type SeoPageProps = {
  title: string;
  intro: string;
  sections: Array<{ heading: string; content: string }>;
  ctaHref?: string;
  ctaText?: string;
  /** kept for backwards compatibility */
  imageSrc?: string;
  imageAlt?: string;
  /** Path of this service page, e.g. "/services/web-development". Enables schema + related links. */
  path?: string;
  /** Emit a Service JSON-LD block (set false when the page renders its own). */
  serviceSchema?: boolean;
};

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default function SeoPage({
  title,
  intro,
  sections,
  ctaHref = "/contact",
  ctaText = "Request a consultation",
  path,
  serviceSchema = true,
}: SeoPageProps) {
  const siteUrl = SITE_URL.replace(/\/$/, "");
  const url = path ? `${siteUrl}${path}` : undefined;
  const related = path ? SERVICES.filter((s) => s.path !== path) : [];
  const jsonLd = url
    ? {
        "@context": "https://schema.org",
        "@graph": [
          ...(serviceSchema
            ? [
                {
                  "@type": "Service",
                  "@id": `${url}#service`,
                  name: title,
                  serviceType: title,
                  description: intro,
                  url,
                  provider: { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: BRAND_NAME, url: siteUrl },
                  areaServed: ["United States", "United Kingdom", "Australia", "United Arab Emirates", "Worldwide"],
                },
              ]
            : []),
          {
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
              { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/services` },
              { "@type": "ListItem", position: 3, name: title, item: url },
            ],
          },
        ],
      }
    : null;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }} />}
      <PageHero title={title} description={intro} badge={path ? "Service" : undefined} stageVariant="orbit" />

      <section className="bg-paper py-20 text-ink lg:py-28">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          {/* sticky contents */}
          <aside className="hidden lg:col-span-3 lg:block">
            <nav aria-label="On this page" className="sticky top-28">
              <p className="text-sm text-muted">On this page</p>
              <ol className="mt-4 space-y-2.5 border-l border-line pl-4 text-sm">
                {sections.map((s) => (
                  <li key={s.heading}>
                    <a href={`#${slug(s.heading)}`} className="text-ink-soft transition hover:text-brand">
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
              <Link href={ctaHref} className="mt-8 inline-flex rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper transition hover:bg-brand hover:text-white">
                {ctaText}
              </Link>
            </nav>
          </aside>

          <div className="lg:col-span-8 lg:col-start-5">
            {sections.map((s, i) => (
              <Stage3D key={s.heading} tilt={8} depth={60}>
                <article id={slug(s.heading)} className="scroll-mt-28 border-t border-line-strong py-10 first:border-t-0 first:pt-0">
                  <div className="flex items-baseline gap-5">
                    <span className="text-sm text-muted">{String(i + 1).padStart(2, "0")}</span>
                    <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">{s.heading}</h2>
                  </div>
                  <p className="mt-5 text-lg leading-8 text-ink-soft sm:pl-10">{s.content}</p>
                </article>
              </Stage3D>
            ))}

            <div className="mt-10 rounded-[28px] bg-brand p-8 text-white shadow-[0_8px_0_0_var(--brand-deep)] sm:p-12">
              <p className="font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">Ready to talk about your project?</p>
              <p className="mt-3 max-w-lg text-white/80">Tell us what you&rsquo;re building. You&rsquo;ll get a clear plan, timeline and estimate.</p>
              <Link href={ctaHref} className="mt-8 inline-flex rounded-full bg-white px-6 py-3.5 text-sm font-medium text-[#0e0f12] transition hover:bg-[#dfe5ff]">
                {ctaText}
              </Link>
            </div>

            {related.length > 0 && (
              <nav aria-label="Related services" className="mt-16">
                <h2 className="text-sm text-muted">Explore our other services</h2>
                <ul className="mt-4 border-t border-line-strong">
                  {related.map((s) => (
                    <li key={s.path} className="border-b border-line-strong">
                      <Link href={s.path} className="group flex items-center justify-between py-5 font-display text-2xl font-semibold tracking-tight transition hover:text-brand">
                        {s.name}
                        <span className="text-muted transition group-hover:translate-x-1 group-hover:text-brand">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
