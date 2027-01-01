import type { Metadata } from "next";
import SeoPage from "@/components/SeoPage";
import { BRAND_NAME, CORE_KEYWORDS, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "AI-Built & Vibe-Coded App Security Fixes, Audits & Pentesting | Pixalbotics" },
  description:
    "Pixalbotics finds and fixes security holes in AI-built and vibe-coded apps: exposed API keys, broken authentication, open databases. App security audits and penetration testing worldwide.",
  keywords: [
    ...CORE_KEYWORDS,
    "vibe coded app security",
    "AI generated code security audit",
    "fix exposed API keys",
    "Supabase security rules fix",
    "Firebase security rules audit",
    "web app penetration testing",
    "mobile app security audit",
    "application security services",
  ],
  alternates: { canonical: `${SITE_URL}/services/app-security` },
};

export default function AppSecurityPage() {
  return (
    <SeoPage
      path="/services/app-security"
      title="App Security & Vibe-Coded App Fixes"
      intro={`${BRAND_NAME} finds and fixes the security problems in apps built quickly with AI coding tools, as well as traditionally built web and mobile apps: exposed secrets, broken sign-in, open databases and unsafe APIs. We work with founders and companies worldwide.`}
      imageAlt="application security audit of a web app"
      ctaText="Request a security audit"
      secondLink={{ href: "/services/app-security/sample-report", text: "See a sample security report" }}
      sections={[
        {
          heading: "Why AI-built apps leak data",
          content:
            "AI coding tools are excellent at producing working features fast, but they often skip the parts that keep an app safe: API keys are pasted into frontend code, database rules are left open so 'everything works', admin routes have no role checks, and user input reaches the database without validation. The app looks finished, but anyone who opens the browser's developer tools can read or change other people's data.",
        },
        {
          heading: "What we check and fix",
          content:
            "We review your codebase and live app for exposed API keys and secrets, missing or broken authentication and authorisation, open Supabase, Firebase or other database rules, insecure API endpoints, injection and cross-site scripting risks, unsafe file uploads, weak session handling, and outdated dependencies with known vulnerabilities. Then we fix them in your code — rotating leaked keys, moving secrets server-side, locking down database rules and adding proper role checks.",
        },
        {
          heading: "Security audits and penetration testing",
          content:
            "For established products we run structured security audits and penetration tests on web apps, mobile apps and APIs. You get a written report that ranks each finding by severity, shows how it can be exploited and explains the fix, followed by a retest once changes are made. Testing is only done on systems you own or are authorised to test, under an agreed scope.",
        },
        {
          heading: "Who this is for",
          content:
            "Founders who built an MVP with AI tools and are about to launch or raise money, companies that inherited a codebase they don't fully trust, and teams that need an independent security review before a client, investor or enterprise customer asks for one. We work with clients in the USA, UK, UAE, Australia, Pakistan and worldwide.",
        },
        {
          heading: "How an engagement runs",
          content:
            "We start with a short call and a scope: which apps, environments and repositories are included. You give us read access, we run the review, and within days you get a prioritised findings list. Critical issues such as leaked keys are flagged immediately rather than waiting for the final report. You can have your own team apply the fixes, or we fix them and retest.",
        },
      ]}
    />
  );
}
