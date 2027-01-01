import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { guidesFor } from "@/data/service-guides";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";

const SERVICES: Array<{ path: string; name: string }> = [
  { path: "/services/web-development", name: "Web Development" },
  { path: "/services/mobile-app-development", name: "Mobile App Development" },
  { path: "/services/ai-solutions", name: "AI Solutions & Automation" },
  { path: "/services/app-security", name: "App Security & Vibe-Coded App Fixes" },
  { path: "/services/digital-signage", name: "Digital Signage Software" },
  { path: "/services/crm-gohighlevel", name: "CRM & GoHighLevel" },
  { path: "/services/digital-marketing", name: "Digital Marketing & Design" },
  { path: "/services/ai-search-optimization", name: "AI Search Optimization" },
  { path: "/services/white-label-development", name: "White-Label Development for Agencies" },
];

type SeoPageProps = {
  title: string;
  intro: string;
  sections: Array<{ heading: string; content: string }>;
  ctaHref?: string;
  ctaText?: string;
  imageSrc?: string;
  imageAlt?: string;
  path?: string;
  serviceSchema?: boolean;
  secondLink?: { href: string; text: string };
};

export default function SeoPage({
  title,
  intro,
  sections,
  ctaHref = "/contact",
  ctaText = "Request a consultation",
  imageSrc = "/pixalbotics-logo.png",
  imageAlt = "software development illustration",
  path,
  serviceSchema = true,
  secondLink,
}: SeoPageProps) {
  const siteUrl = SITE_URL.replace(/\/$/, "");
  const url = path ? `${siteUrl}${path}` : undefined;
  const related = path ? SERVICES.filter((s) => s.path !== path) : [];
  const guides = guidesFor(path);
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
                  provider: {
                    "@type": "Organization",
                    "@id": `${siteUrl}/#organization`,
                    name: BRAND_NAME,
                    url: siteUrl,
                  },
                  areaServed: [
                    "United States",
                    "United Kingdom",
                    "Australia",
                    "United Arab Emirates",
                    "Pakistan",
                    "Worldwide",
                  ],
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
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      )}
      <PageHero title={title} description={intro} />
      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative mb-10 h-64 w-full overflow-hidden rounded-sm border border-pb-border bg-pb-secondary sm:h-80">
            <Image src={imageSrc} alt={imageAlt} fill className="object-cover" />
          </div>
          {sections.map((section) => (
            <div key={section.heading} className="mb-8">
              <h2 className="mb-3 font-display text-2xl font-semibold text-pb-text">
                {section.heading}
              </h2>
              <p className="text-lg leading-8 text-pb-muted">{section.content}</p>
            </div>
          ))}
          <Link
            href={ctaHref}
            className="inline-flex rounded-full bg-pb-accent px-6 py-3 text-sm font-medium text-white transition hover:bg-[#0057d6]"
          >
            {ctaText}
          </Link>
          {secondLink && (
            <Link href={secondLink.href} className="ml-5 inline-flex py-3 text-base font-medium text-pb-accent hover:underline">
              {secondLink.text}
            </Link>
          )}
          {guides.length > 0 && (
            <nav aria-label="Related guides" className="mt-14 border-t border-pb-border pt-8">
              <h2 className="mb-4 font-display text-xl font-semibold text-pb-text">
                Guides to read before you decide
              </h2>
              <ul className="space-y-3">
                {guides.map((g) => (
                  <li key={g.href}>
                    <Link href={g.href} className="text-lg leading-7 text-pb-accent hover:underline">
                      {g.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {related.length > 0 && (
            <nav aria-label="Related services" className="mt-14 border-t border-pb-border pt-8">
              <h2 className="mb-4 font-display text-xl font-semibold text-pb-text">
                Explore our other services
              </h2>
              <ul className="flex flex-wrap gap-3">
                {related.map((s) => (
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
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
