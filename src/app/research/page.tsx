import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import { studies, studyDate } from "@/lib/research";
import { SITE_URL } from "@/lib/seo";

const siteUrl = SITE_URL.replace(/\/$/, "");
const url = `${siteUrl}/research`;
const description =
  "Small, repeatable software and security tests by the Pixalbotics team. Every study includes the method, the raw results, the limits and the script.";

export const metadata: Metadata = {
  title: { absolute: "Software and Security Research | Pixalbotics" },
  description,
  alternates: { canonical: url },
  openGraph: { title: "Software and security research by Pixalbotics", description, url, images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "Pixalbotics" }] },
};

const RULES = [
  { name: "We test our own systems", text: "Tests run on code and data we make ourselves. We never test someone else's live system without written permission." },
  { name: "You can repeat it", text: "Each study comes with the script and the raw results, so you can run it and check us." },
  { name: "We state the limits", text: "A small test proves a small thing. Each study says what it does not show." },
];

export default function ResearchPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Pixalbotics research",
    url,
    description,
    hasPart: studies.map((s) => ({ "@type": "TechArticle", headline: s.title, url: `${url}/${s.slug}`, datePublished: s.publishedAt })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="border-b border-pb-border bg-pb-bg py-14 sm:py-20 lg:py-24">
        <Container>
          <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.06] tracking-[-0.04em] text-pb-text sm:text-5xl lg:text-6xl">
            We test it, then show our work
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-pb-muted">
            Our team runs small tests on questions that come up when building and securing software. We publish what we
            measured, how we did it and what it does not prove.
          </p>
        </Container>
      </section>

      <section className="border-b border-pb-border bg-pb-secondary py-14 sm:py-20">
        <Container>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-pb-text sm:text-4xl">Studies</h2>
          <ul className="mt-8 divide-y divide-pb-border border-y border-pb-border">
            {studies.map((s) => (
              <li key={s.slug} className="grid gap-4 py-8 lg:grid-cols-[12rem_1fr] lg:gap-10">
                <div className="text-sm leading-6 text-pb-muted">
                  <time dateTime={s.publishedAt}>{studyDate(s.publishedAt)}</time>
                  <p>{s.area}</p>
                </div>
                <div>
                  <h3 className="max-w-2xl font-display text-2xl font-semibold leading-tight text-pb-text">
                    <Link href={`/research/${s.slug}`} className="hover:text-pb-blue">
                      {s.title}
                    </Link>
                  </h3>
                  <p className="mt-3 max-w-2xl leading-7 text-pb-muted">{s.finding}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="bg-pb-bg py-14 sm:py-20">
        <Container>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-pb-text sm:text-4xl">How we work</h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-3">
            {RULES.map((r) => (
              <div key={r.name}>
                <dt className="font-display text-lg font-semibold text-pb-text">{r.name}</dt>
                <dd className="mt-2 leading-7 text-pb-muted">{r.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-2xl leading-7 text-pb-muted">
            Found a mistake, or have a question we should test? Write to{" "}
            <a href="mailto:info@pixalbotic.com" className="font-medium text-pb-text underline decoration-pb-accent underline-offset-4 hover:text-pb-blue">
              info@pixalbotic.com
            </a>
            . We correct studies in the open and show the date of the change.
          </p>
        </Container>
      </section>
    </>
  );
}
