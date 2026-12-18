import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { BRAND_NAME, CORE_KEYWORDS, SITE_URL } from "@/lib/seo";
import { COUNTRY_PAGES, getCountryPage } from "@/data/country-pages";

const SERVICES: Array<{ path: string; name: string }> = [
  { path: "/services/web-development", name: "Web Development" },
  { path: "/services/mobile-app-development", name: "Mobile App Development" },
  { path: "/services/ai-solutions", name: "AI Solutions & Automation" },
  { path: "/services/app-security", name: "App Security & Vibe-Coded App Fixes" },
  { path: "/services/digital-signage", name: "Digital Signage Software" },
  { path: "/services/crm-gohighlevel", name: "CRM & GoHighLevel" },
  { path: "/services/digital-marketing", name: "Digital Marketing & Design" },
];

const siteUrl = SITE_URL.replace(/\/$/, "");

export function countryMetadata(path: string): Metadata {
  const page = getCountryPage(path);
  const url = `${siteUrl}${page.path}`;
  return {
    title: { absolute: page.metaTitle },
    description: page.metaDescription,
    keywords: [...page.keywords, ...CORE_KEYWORDS.slice(0, 6)],
    alternates: { canonical: url },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url,
      siteName: BRAND_NAME,
      type: "website",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: page.h1 }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.metaTitle,
      description: page.metaDescription,
      images: ["/og-image.png"],
    },
  };
}

export default function CountryLandingPage({ path }: { path: string }) {
  const page = getCountryPage(path);
  const url = `${siteUrl}${page.path}`;
  const others = COUNTRY_PAGES.filter((p) => p.path !== page.path);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.metaTitle,
        description: page.metaDescription,
        isPartOf: { "@id": `${siteUrl}/#website` },
        about: { "@id": `${siteUrl}/#organization` },
        inLanguage: "en",
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: page.h1,
        serviceType: "Custom Software Development",
        description: page.intro,
        url,
        provider: { "@id": `${siteUrl}/#organization`, "@type": "Organization", name: BRAND_NAME, url: siteUrl },
        areaServed: { "@type": "Country", name: page.country },
        offers: {
          "@type": "Offer",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            minPrice: 25,
            maxPrice: 49,
            priceCurrency: "USD",
            unitText: "HOUR",
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: page.h1, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero title={page.h1} description={page.intro} badge={page.badge} breadcrumb={page.label} />

      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="pb-section-label mb-6 text-pb-muted">{page.badge}</p>

          <ul className="mb-14 grid gap-4 sm:grid-cols-3">
            {page.highlights.map((h) => (
              <li key={h.title} className="rounded-sm border border-pb-border bg-pb-secondary p-5">
                <h2 className="mb-2 font-display text-lg font-semibold text-pb-text">{h.title}</h2>
                <p className="text-base leading-7 text-pb-muted">{h.text}</p>
              </li>
            ))}
          </ul>

          {page.sections.map((section) => (
            <div key={section.heading} className="mb-10">
              <h2 className="mb-3 font-display text-2xl font-semibold text-pb-text">{section.heading}</h2>
              {section.paragraphs.map((p, i) => (
                <p key={i} className="mb-4 text-lg leading-8 text-pb-muted">
                  {p}
                </p>
              ))}
            </div>
          ))}

          <div className="mb-12">
            <h2 className="mb-4 font-display text-2xl font-semibold text-pb-text">Our services</h2>
            <ul className="flex flex-wrap gap-3">
              {SERVICES.map((s) => (
                <li key={s.path}>
                  <Link
                    href={s.path}
                    className="inline-flex rounded-full border border-pb-border px-4 py-2 text-sm font-medium text-pb-muted transition hover:border-pb-accent/40 hover:text-pb-text"
                  >
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-12">
            <h2 className="mb-5 font-display text-2xl font-semibold text-pb-text">
              Common questions from {page.label} clients
            </h2>
            {page.faqs.map((f) => (
              <div key={f.question} className="mb-6">
                <h3 className="mb-2 text-lg font-semibold text-pb-text">{f.question}</h3>
                <p className="text-base leading-7 text-pb-muted">{f.answer}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex rounded-full bg-pb-accent px-6 py-3 text-sm font-medium text-white transition hover:bg-[#6849e8]"
            >
              Get a project quote
            </Link>
            <Link
              href="/booking"
              className="inline-flex rounded-full border border-pb-border px-6 py-3 text-sm font-medium text-pb-text transition hover:border-pb-accent/40"
            >
              Book a call
            </Link>
          </div>

          <nav aria-label="Other regions we serve" className="mt-14 border-t border-pb-border pt-8">
            <h2 className="mb-4 font-display text-xl font-semibold text-pb-text">We also work with clients in</h2>
            <ul className="flex flex-wrap gap-3">
              {others.map((o) => (
                <li key={o.path}>
                  <Link
                    href={o.path}
                    className="inline-flex rounded-full border border-pb-border px-4 py-2 text-sm font-medium text-pb-muted transition hover:border-pb-accent/40 hover:text-pb-text"
                  >
                    {o.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </>
  );
}
