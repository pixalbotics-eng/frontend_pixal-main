import { blogPath } from "@/lib/slug";

/** Articles that answer what buyers of each service ask first. `name` must match the live post title. */
export const POSTS: Record<string, Array<{ _id: string; name: string }>> = {
  "/services/app-security": [
    { _id: "6b200455410036d758967dcd", name: "Why AI-Generated Code Needs a Security Audit Before Launch" },
    { _id: "6b2552185c4c3686caa8d356", name: "Security Audit vs Penetration Test: What's the Difference and Which Do You Need?" },
    { _id: "6b2552085c4c3686caa8d343", name: "Supabase and Firebase Security Rules: How to Lock Down Your AI-Built App's Database" },
    { _id: "6b1ffe81410036d758967d73", name: "Why Your AI-Built App Is Probably Leaking Secrets (And How to Fix It)" },
    { _id: "6b2eb08505d50132185dd4bf", name: "Can Your Users See Each Other's Data? How to Test for IDOR" },
  ],
  "/services/digital-signage": [
    { _id: "6b25521a5c4c3686caa8d363", name: "BrightSign vs Android Players: Choosing Hardware for Custom Digital Signage" },
    { _id: "6a966d9795f940c68383c9e0", name: "Digital Signage Software: Turning a Screen Into a Real-Time Marketing Channel" },
    { _id: "6a9676d795f940c68383e0c2", name: "Digital Signage for Small Businesses: An Underused Marketing Channel" },
  ],
  "/services/ai-solutions": [
    { _id: "6b05b7e45a34f154fdc88e9f", name: "What Is an AI Agent? A Plain-English Guide for Business Owners" },
    { _id: "6b05be775a34f154fdc88f11", name: "How to Build an AI Chatbot Trained on Your Business Data (RAG Explained)" },
    { _id: "6b05be5b5a34f154fdc88f0d", name: "AI Voice Agents for Business: How to Automate Calls, Bookings and Follow-Ups" },
    { _id: "6b05be3f5a34f154fdc88f07", name: "n8n vs Zapier vs Make in 2026: Which Automation Tool Should Your Business Use?" },
    { _id: "6b05b8055a34f154fdc88ea1", name: "WhatsApp Business API Automation: How Businesses Use It for Sales and Support" },
  ],
  "/services/web-development": [
    { _id: "6b320f02144fcd25072a5083", name: "How to Move From Spreadsheets to a Custom Internal Tool" },
    { _id: "6a96736a95f940c68383d2e3", name: "Custom Software vs. Off-the-Shelf Tools: When Buying Stops Making Sense" },
    { _id: "6b05bea25a34f154fdc88f19", name: "Fixed Price vs Time and Materials vs Dedicated Team: Software Pricing Models Explained" },
    { _id: "6b30be86ddb8074f4a4c081a", name: "Who Owns the Code? What to Check in a Software Contract" },
    { _id: "6b05b8275a34f154fdc88ea9", name: "SaaS Development: How to Build a Subscription Software Product Step by Step" },
  ],
  "/services/mobile-app-development": [
    { _id: "6a96736a95f940c68383d2e0", name: "How Much Does a Custom Mobile App Actually Cost in 2026?" },
    { _id: "6b05b85e5a34f154fdc88eb2", name: "Flutter vs React Native in 2026: Which Should You Use for Your App?" },
    { _id: "6a90cd629f19ff827f2500ac", name: "Mobile App or Web App? How to Choose the Right Platform for Your Product" },
    { _id: "6b05b8065a34f154fdc88ea3", name: "MVP Development: How to Build and Launch Your First Product in 12 Weeks" },
  ],
  "/services/crm-gohighlevel": [
    { _id: "6a916210bd139b1e7c0d28c3", name: "What GoHighLevel Actually Does (and Why Agencies Are Switching to It)" },
    { _id: "6a96724b95f940c68383cdc5", name: "Why Your GoHighLevel Setup Might Be Wasting Half Its Potential" },
    { _id: "6a96793595f940c68383e0ce", name: "CRM Systems Compared: Off-the-Shelf vs. Custom Built" },
    { _id: "6b05b84a5a34f154fdc88ead", name: "Speed to Lead: How to Automate Lead Follow-Up So No Enquiry Goes Cold" },
  ],
  "/services/ai-search-optimization": [
    { _id: "6b05b7b25a34f154fdc88e87", name: "How to Get Your Business Recommended by ChatGPT, Perplexity and Google AI Overviews" },
    { _id: "6b05b84c5a34f154fdc88eb0", name: "Technical SEO for AI Search: How to Make Your Website Readable by AI Crawlers" },
    { _id: "6a96748c95f940c68383d92a", name: "Local SEO Checklist: What Small Businesses Consistently Get Wrong" },
  ],
  "/services/digital-marketing": [
    { _id: "6b05b7b25a34f154fdc88e87", name: "How to Get Your Business Recommended by ChatGPT, Perplexity and Google AI Overviews" },
    { _id: "6a96748c95f940c68383d92a", name: "Local SEO Checklist: What Small Businesses Consistently Get Wrong" },
    { _id: "6a9675a195f940c68383df52", name: "The Website Redesign Checklist: What to Fix Before You Rebuild" },
    { _id: "6a96780595f940c68383e0c9", name: "The Real Cost of a Slow Website (and How to Fix It)" },
  ],
};

export const guidesFor = (servicePath?: string) =>
  (servicePath ? POSTS[servicePath] ?? [] : []).map((p) => ({ name: p.name, href: blogPath(p) }));
