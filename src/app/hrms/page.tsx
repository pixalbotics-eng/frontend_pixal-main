import type { Metadata } from "next";
import Link from "next/link";
import Container from "@/components/ui/Container";
import EarlyAccessForm from "@/components/hrms/EarlyAccessForm";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";

const siteUrl = SITE_URL.replace(/\/$/, "");
const url = `${siteUrl}/hrms`;
const description =
  "HR, ERP and team chat in one system, built by Pixalbotics. Launching soon. Join the early access list and see it before the public release.";

export const metadata: Metadata = {
  title: { absolute: "HRMS Software with ERP and Team Chat | Pixalbotics" },
  description,
  keywords: [
    "HRMS software",
    "HRMS with ERP",
    "HR software for small business",
    "HRMS and team chat",
    "all in one HR and ERP system",
  ],
  alternates: { canonical: url },
  openGraph: { title: "HR, ERP and team chat in one system", description, url },
};

const TODAY = [
  { where: "Chat app", what: "Sara asks her manager for Friday off." },
  { where: "Spreadsheet", what: "Someone checks how many days she has left." },
  { where: "Email", what: "HR is told, if anyone remembers to tell them." },
  { where: "Accounts", what: "The change is typed in again at month end." },
];

const PARTS = [
  {
    name: "HR",
    text: "Your people and their records, kept in one place instead of across folders and spreadsheets.",
  },
  {
    name: "ERP",
    text: "The operations side of the business, working from the same company data as HR.",
  },
  {
    name: "Team workspace",
    text: "Channels and messages for daily work, so conversations sit next to the records they are about.",
  },
];

const FAQS = [
  {
    q: "When does it launch?",
    a: "Soon. We have not announced a public date yet. People on the early access list will hear it first.",
  },
  {
    q: "What will it cost?",
    a: "Pricing is not final. Joining the list is free and does not commit you to anything.",
  },
  {
    q: "Can you build something custom instead?",
    a: "Yes. Custom software is our main work. Book a call, tell us how your company runs, and we will say honestly which route fits better.",
  },
  {
    q: "Who is building it?",
    a: `${BRAND_NAME}, a software company with its head office in Byfleet, England. We build custom software, web and mobile apps, and AI systems for clients worldwide.`,
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: "HRMS software with ERP and team chat",
      description,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "HRMS", item: url },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const h2 = "font-display text-3xl font-semibold tracking-[-0.03em] text-pb-text sm:text-4xl";

export default function HrmsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-pb-border bg-pb-bg py-14 sm:py-20 lg:py-24">
        <Container>
          <div className="grid items-start gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
            <div className="lg:pt-6">
              <h1 className="font-display text-4xl font-semibold leading-[1.06] tracking-[-0.04em] text-pb-text sm:text-5xl lg:text-6xl">
                HR, ERP and team chat in one system
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-pb-muted">
                Most companies run their people in one tool, their operations in another and their
                conversations in a third. We are building one HRMS that covers all three. It
                launches soon, and early access is open now.
              </p>
              <p className="mt-6 max-w-xl leading-7 text-pb-muted">
                Would you rather talk first?{" "}
                <Link
                  href="/booking"
                  className="font-medium text-pb-text underline decoration-pb-accent underline-offset-4 hover:text-pb-blue"
                >
                  Book a call with our team
                </Link>
                .
              </p>
            </div>
            <EarlyAccessForm />
          </div>
        </Container>
      </section>

      <section className="border-b border-pb-border bg-pb-secondary py-16 sm:py-20 lg:py-24">
        <Container>
          <h2 className={`${h2} max-w-2xl`}>One day off should not need four tools</h2>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-pb-muted">
            This is how a simple leave request moves through many small companies.
          </p>
          <ol className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-pb-border bg-pb-border sm:grid-cols-2 lg:grid-cols-4">
            {TODAY.map((s) => (
              <li key={s.where} className="bg-pb-bg p-6">
                <h3 className="font-display text-lg font-semibold text-pb-text">{s.where}</h3>
                <p className="mt-2 leading-7 text-pb-muted">{s.what}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-pb-text">
            Our aim is to make that one request in one place, with the record updated where HR and
            operations both see it.
          </p>
        </Container>
      </section>

      <section className="border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <Container>
          <h2 className={h2}>What is inside</h2>
          <div className="mt-10 divide-y divide-pb-border border-y border-pb-border">
            {PARTS.map((p) => (
              <div key={p.name} className="grid gap-2 py-7 sm:grid-cols-[16rem_1fr] sm:gap-8">
                <h3 className="font-display text-2xl font-semibold text-pb-text">{p.name}</h3>
                <p className="max-w-2xl text-lg leading-8 text-pb-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <Container>
          <h2 className={h2}>Questions people ask</h2>
          <div className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">
            {FAQS.map((f) => (
              <div key={f.q}>
                <h3 className="font-display text-xl font-semibold text-pb-text">{f.q}</h3>
                <p className="mt-2 leading-7 text-pb-muted">{f.a}</p>
              </div>
            ))}
          </div>
          <a
            href="#early-access"
            className="mt-12 inline-flex rounded-full bg-pb-accent px-7 py-3.5 font-medium text-white transition-colors hover:bg-[#0057d6]"
          >
            Join early access
          </a>
        </Container>
      </section>
    </>
  );
}
