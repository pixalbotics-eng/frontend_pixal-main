import type { Metadata } from "next";
import SeoPage from "@/components/SeoPage";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "White-Label Software Development for Agencies | Pixalbotics" },
  description:
    "White-label software development for agencies: web apps, mobile apps, AI, CRM and security work delivered under your brand. Your client stays your client.",
  alternates: { canonical: `${SITE_URL}/services/white-label-development` },
};

export default function WhiteLabelPage() {
  return (
    <SeoPage
      path="/services/white-label-development"
      title="White-Label Software Development for Agencies"
      intro="We are the development team behind your agency. You keep the client, the brand and the relationship. We design, build, test and support the software."
      imageAlt="Pixalbotics white-label software development"
      ctaHref="/booking"
      ctaText="Talk about a project"
      secondLink={{ href: "/services/app-security/sample-report", text: "See a sample security report" }}
      sections={[
        {
          heading: "Why you will not see many client names here",
          content:
            "Much of our work has been delivered through other agencies, for their clients. Those clients belong to the agency that hired us, so we do not publish their names or contact them. If you hire us, your clients get the same treatment.",
        },
        {
          heading: "What we can deliver under your brand",
          content:
            "Web applications and SaaS products, mobile apps, AI chatbots and automation, CRM and GoHighLevel builds, digital signage software, and security reviews of existing apps. You can hand us a whole project or only the part your own team has no time for.",
        },
        {
          heading: "How it works",
          content:
            "You send the brief, or bring us into a call as part of your team. We agree the scope, the price and the milestones with you in writing. Work is shown to you first, in small steps you can review. You decide what your client sees and when.",
        },
        {
          heading: "What we agree before starting",
          content:
            "We can sign your confidentiality agreement. We also agree who owns the code, who talks to the client, which accounts and repositories are used, and what support looks like after launch. We do not approach your clients for work.",
        },
        {
          heading: "How to check us without a client name",
          content:
            "Start with a small paid task before a large one. Read our published research, where every test comes with its method, raw results and limits. Look at our sample security report to see what you would receive. On a call, ask the engineers who would do the work any technical question you like.",
        },
      ]}
    />
  );
}
