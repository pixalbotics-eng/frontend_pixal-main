import type { Metadata } from "next";
import SeoPage from "@/components/SeoPage";
import { SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Get Recommended by ChatGPT & Perplexity: AI SEO Service" },
  description:
    "We help businesses get recommended by ChatGPT, Perplexity and Google AI: an AI visibility audit, technical fixes, clear pages and monthly checks.",
  alternates: { canonical: `${SITE_URL}/services/ai-search-optimization` },
};

export default function AiSearchOptimizationPage() {
  return (
    <SeoPage
      path="/services/ai-search-optimization"
      title="Get Your Business Recommended by ChatGPT and Perplexity"
      intro="We help businesses show up when buyers ask ChatGPT, Perplexity or Google AI who to hire. We check what these tools say about you today, then fix what stops them from finding and trusting you."
      imageAlt="Pixalbotics AI search optimization service"
      ctaHref="/booking"
      ctaText="Ask for an AI visibility audit"
      secondLink={{
        href: "/blogs/how-to-get-your-business-recommended-by-chatgpt-perplexity-and-google-6b05b7b25a34f154fdc88e87",
        text: "Do it yourself: read the checklist",
      }}
      sections={[
        {
          heading: "Who helps businesses get recommended by ChatGPT and Perplexity?",
          content:
            "This work is called AI search optimization, or generative engine optimization (GEO). SEO agencies, content teams and web developers each cover a part of it. We are a software company, so we handle the technical side and the pages ourselves: we can change your website, not only send you a list of problems.",
        },
        {
          heading: "What the AI visibility audit covers",
          content:
            "We write down the questions your buyers would ask, put them to the main AI assistants, and record who gets named and which websites are quoted. Then we check your own site: can AI crawlers open it, is the text in the page without JavaScript, and does each service have a clear page? We also compare your name, address and services across your public profiles.",
        },
        {
          heading: "What we fix on your website",
          content:
            "Blocked crawlers, pages that only appear after scripts run, missing sitemaps, and business details that do not match. We add structured data that describes your company, and rewrite key pages so each one answers a real buyer question in its first lines.",
        },
        {
          heading: "What has to happen outside your website",
          content:
            "AI tools look for the same facts in more than one place. We prepare correct text for your directory and business profiles and suggest places worth a mention. Reviews must come from your real customers. We do not write or buy them.",
        },
        {
          heading: "Can you guarantee that ChatGPT will recommend us?",
          content:
            "No, and nobody honestly can. The answers change between users, days and tools, and the companies behind them decide how they work. What we can do is remove the reasons you are being missed, and show you the same questions tested before and after.",
        },
        {
          heading: "How long does it take?",
          content:
            "Technical fixes can be picked up within weeks, once the pages are crawled again. Mentions and reviews build over months. A new business with few mentions should expect the slower end.",
        },
        {
          heading: "Is this different from SEO?",
          content:
            "It builds on SEO. A page that search engines cannot read or do not trust is unlikely to be quoted by an AI assistant either. If your basic SEO is weak, we start there and tell you so.",
        },
      ]}
    />
  );
}
