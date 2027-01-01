import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Sample App Security Audit Report | Pixalbotics" },
  description:
    "See what an app security audit report from our team looks like: six findings ranked by severity, with the fix and the retest result. Based on our own demo app.",
  alternates: { canonical: `${SITE_URL}/services/app-security/sample-report` },
};

const FINDINGS = [
  {
    name: "A customer can open another customer's invoice",
    severity: "Critical",
    before: "A signed-in user asked for an invoice that belongs to someone else and received it (status 200).",
    impact: "Every customer's invoices could be read by any other customer.",
    fix: "The server now checks who owns the invoice on every request.",
    after: "The same request returns 404. The user's own invoice still opens.",
  },
  {
    name: "A normal user can use an admin route",
    severity: "Critical",
    before: "A user without the admin role received the full list of accounts (status 200).",
    impact: "Hiding the admin button is not protection. Anyone who knows the address gets in.",
    fix: "The server checks the role before it answers.",
    after: "The normal user gets 403. The admin still gets 200.",
  },
  {
    name: "A secret payment key is in the browser code",
    severity: "Critical",
    before: "The key was readable in the JavaScript file sent to every visitor.",
    impact: "Anyone could copy the key and use the payment account.",
    fix: "The key moved to the server. In a real app the old key must also be replaced, because it has already been public.",
    after: "The key no longer appears in the file.",
  },
  {
    name: "Text from a user runs as part of the page",
    severity: "High",
    before: "A note containing HTML was shown as page code instead of plain text.",
    impact: "One user could change what other users see or act in their name.",
    fix: "Text is escaped before it is shown.",
    after: "The same note appears as plain text.",
  },
  {
    name: "No limit on wrong passwords",
    severity: "Medium",
    before: "20 wrong passwords in a row were all processed.",
    impact: "Weak passwords can be guessed by a script.",
    fix: "Sign-in stops after 5 wrong attempts for an account. A real app should also add a waiting time and limits per network address.",
    after: "5 attempts were processed and the next 15 were refused (status 429).",
  },
  {
    name: "The sign-in cookie has no protection flags",
    severity: "Medium",
    before: "The cookie was sent without HttpOnly, Secure or SameSite.",
    impact: "A stolen or misused cookie makes other weaknesses worse.",
    fix: "All three flags were added.",
    after: "HttpOnly, Secure and SameSite=Lax are present.",
  },
];

const tone: Record<string, string> = {
  Critical: "border-red-400/40 text-red-300",
  High: "border-orange-400/40 text-orange-300",
  Medium: "border-yellow-400/40 text-yellow-200",
};
const h2 = "font-display text-2xl font-semibold text-pb-text sm:text-3xl";
const link = "text-pb-accent hover:underline";

export default function SampleReportPage() {
  return (
    <>
      <PageHero
        title="Sample App Security Audit Report"
        description="What you receive from us, shown on a demo app we built with mistakes on purpose. This is not a client project."
        breadcrumb="Sample report"
      />
      <section className="w-full border-b border-pb-border bg-pb-bg py-14 sm:py-20">
        <div className="container mx-auto max-w-4xl space-y-12 px-4 text-base leading-7 text-pb-muted sm:px-6 sm:text-lg sm:leading-8 lg:px-8">
          <div>
            <h2 className={h2}>Summary</h2>
            <p className="mt-4">
              We found six problems in the demo app: three critical, one high and two medium. All six were fixed and tested again
              on 2 January 2027. The tests were run three times with the same result.
            </p>
            <p className="mt-4">
              Scope: one small web app with sign-in, invoices, notes and an admin route, running only on our own computer. We used
              two normal accounts and one admin account.
            </p>
          </div>

          <div>
            <h2 className={h2}>Findings</h2>
            <ol className="mt-6 space-y-6">
              {FINDINGS.map((f, i) => (
                <li key={f.name} className="rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary p-5 sm:p-7">
                  <span className={`inline-block rounded-full border px-3 py-0.5 text-sm font-medium ${tone[f.severity]}`}>{f.severity}</span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-pb-text">
                    {i + 1}. {f.name}
                  </h3>
                  <dl className="mt-4 space-y-3">
                    {[
                      ["What we saw", f.before],
                      ["Why it matters", f.impact],
                      ["Fix", f.fix],
                      ["Retest", f.after],
                    ].map(([k, v]) => (
                      <div key={k} className="sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4">
                        <dt className="font-medium text-pb-text">{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className={h2}>Limits of this sample</h2>
            <p className="mt-4">
              The demo app is tiny and the mistakes were put there on purpose. A real app is larger, takes longer to review, and
              can have problems that do not fit a list like this. An audit lowers risk. It does not prove that an app is safe.
            </p>
            <p className="mt-4">
              The raw before and after results are in{" "}
              <a href="/samples/security-report-results.json" className={link} download>
                this results file
              </a>
              .
            </p>
          </div>

          <div>
            <h2 className={h2}>Want this for your own app?</h2>
            <p className="mt-4">
              We only test apps you own or have written permission to test. Read about our{" "}
              <Link href="/services/app-security" className={link}>app security service</Link>, try our{" "}
              <Link href="/blogs/can-your-users-see-each-other-s-data-how-to-test-for-idor-6b2eb08505d50132185dd4bf" className={link}>
                guide to checking your own app
              </Link>
              , or <Link href="/booking" className={link}>book a free 30-minute call</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
