import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "@/components/ui/Container";
import { getStudy, studies, studyDate } from "@/lib/research";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";
import { seoTitle } from "@/lib/slug";
import { STUDY_TITLES } from "@/data/blog-search-snippets";

const siteUrl = SITE_URL.replace(/\/$/, "");

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => studies.map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getStudy((await params).slug);
  if (!s) return {};
  const url = `${siteUrl}/research/${s.slug}`;
  const title = STUDY_TITLES[s.slug] ?? seoTitle(s.title, BRAND_NAME);
  return {
    title: { absolute: title },
    description: s.finding.slice(0, 158),
    alternates: { canonical: url },
    openGraph: { type: "article", title, description: s.finding, url, publishedTime: s.publishedAt, modifiedTime: s.updatedAt, images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Pixalbotics" }] },
  };
}

const link = "text-pb-text underline decoration-pb-accent underline-offset-4 hover:text-pb-blue";
const h2 = "font-display text-xl font-semibold text-pb-text";

export default async function StudyPage({ params }: Props) {
  const s = getStudy((await params).slug);
  if (!s) notFound();
  const url = `${siteUrl}/research/${s.slug}`;
  const org = { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: BRAND_NAME, url: siteUrl };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: s.title,
        description: s.finding,
        datePublished: s.publishedAt,
        dateModified: s.updatedAt,
        author: org,
        publisher: org,
        mainEntityOfPage: url,
        citation: s.sources.map((x) => x.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          { "@type": "ListItem", position: 2, name: "Research", item: `${siteUrl}/research` },
          { "@type": "ListItem", position: 3, name: s.title, item: url },
        ],
      },
    ],
  };

  return (
    <article className="bg-pb-bg py-12 sm:py-16 lg:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Container>
        <div className="mx-auto max-w-3xl">
          <Link href="/research" className={`text-sm ${link}`}>
            All research
          </Link>
          <h1 className="mt-6 font-display text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-pb-text sm:text-5xl">{s.title}</h1>
          <p className="mt-5 text-lg leading-8 text-pb-muted">{s.question}</p>
          <p className="mt-5 text-sm text-pb-muted">
            {s.area}. By the Pixalbotics team, <time dateTime={s.publishedAt}>{studyDate(s.publishedAt)}</time>
            {s.updatedAt !== s.publishedAt && (
              <>
                , updated <time dateTime={s.updatedAt}>{studyDate(s.updatedAt)}</time>
              </>
            )}
          </p>

          <section className="mt-10 rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary p-6 sm:p-8" aria-labelledby="finding">
            <h2 id="finding" className={h2}>
              What we found
            </h2>
            <p className="mt-3 text-lg leading-8 text-pb-text">{s.finding}</p>
          </section>

          <div className="pb-article mt-4 space-y-5 text-base leading-8 text-pb-muted sm:text-lg [&_h2]:font-display [&_h2]:font-semibold [&_h2]:text-pb-text [&_h3]:font-display [&_h3]:font-semibold [&_h3]:text-pb-text [&_strong]:text-pb-text" dangerouslySetInnerHTML={{ __html: s.content }} />

          <section className="mt-12 border-t border-pb-border pt-8" aria-labelledby="repeat">
            <h2 id="repeat" className={h2}>
              Repeat this test
            </h2>
            <p className="mt-3 leading-7 text-pb-muted">{s.setup}</p>
            <ul className="mt-3 space-y-2">
              {s.files.map((f) => (
                <li key={f.href}>
                  <a href={f.href} className={link} download>
                    {f.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8 border-t border-pb-border pt-8" aria-labelledby="sources">
            <h2 id="sources" className={h2}>
              Sources
            </h2>
            <ul className="mt-3 space-y-2">
              {s.sources.map((x) => (
                <li key={x.url}>
                  <a href={x.url} className={link} rel="noopener">
                    {x.title}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {studies.length > 1 && (
            <nav className="mt-8 border-t border-pb-border pt-8" aria-labelledby="more">
              <h2 id="more" className={h2}>
                More research
              </h2>
              <ul className="mt-3 space-y-2">
                {studies.filter((x) => x.slug !== s.slug).slice(0, 5).map((x) => (
                  <li key={x.slug}>
                    <Link href={`/research/${x.slug}`} className={link}>
                      {x.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <p className="mt-10 border-t border-pb-border pt-8 leading-7 text-pb-muted">
            {s.area.startsWith("AI") ? "Have a repeated job that a small AI could do?" : "Want this checked in your own app?"} See our{" "}
            <Link href={s.area.startsWith("AI") ? "/services/ai-solutions" : "/services/app-security"} className={link}>
              {s.area.startsWith("AI") ? "AI solutions" : "app security service"}
            </Link>{" "}
            or{" "}
            <Link href="/booking" className={link}>
              book a session
            </Link>
            .
          </p>
        </div>
      </Container>
    </article>
  );
}
