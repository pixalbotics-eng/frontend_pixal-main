import PageHero from "@/components/PageHero";

export type PolicySection = { heading: string; text?: string[]; list?: string[] };

/** Shared layout for the privacy policy and the terms. Rendered on the server, so crawlers see the full text. */
export default function PolicyPage({ title, intro, updated, sections }: { title: string; intro: string; updated: string; sections: PolicySection[] }) {
  return (
    <>
      <PageHero title={title} description={intro} />
      <section className="w-full border-b border-pb-border bg-pb-bg py-14 sm:py-20">
        <div className="container mx-auto max-w-3xl space-y-10 px-4 text-base leading-7 text-pb-muted sm:px-6 sm:text-lg sm:leading-8 lg:px-8">
          <p>Last updated: {updated}</p>
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="font-display text-2xl font-semibold text-pb-text">{s.heading}</h2>
              {s.text?.map((t) => (
                <p key={t} className="mt-3">{t}</p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-5">
                  {s.list.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <p>
            Questions? Write to{" "}
            <a href="mailto:info@pixalbotic.com" className="text-pb-accent hover:underline">info@pixalbotic.com</a>.
          </p>
        </div>
      </section>
    </>
  );
}
