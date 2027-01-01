/**
 * Search result title and description for posts that already show up in Google
 * but get few clicks. The headline on the page stays the same.
 * Keep titles under 60 characters and descriptions under 158.
 */
export const BLOG_SNIPPETS: Record<string, { title: string; description?: string }> = {
  "6a966d9795f940c68383c9e0": {
    title: "Digital Signage Software: Features, Hardware, Custom vs SaaS",
    description:
      "What digital signage software does, the 8 features that matter, which players it runs on, and when custom development beats paying per screen every month.",
  },
  "6b05b84a5a34f154fdc88ead": {
    title: "Lead Follow-Up Automation: 8 Steps and a 7-Day Sequence",
    description:
      "How to automate lead follow-up: the 8-step system, a sample 7-day SMS, email and call sequence, the tools that run it, and when the messages should stop.",
  },
  "6b2552185c4c3686caa8d356": {
    title: "Penetration Test vs Security Audit: Which Do You Need?",
    description:
      "A security audit checks how your app is built. A penetration test checks how it can be attacked. See what each covers, when to choose which, and the order.",
  },
  "6b05b7b25a34f154fdc88e87": {
    title: "How to Get Recommended by ChatGPT, Perplexity & Google AI",
    description:
      "How AI assistants pick which businesses to recommend, and a 5-part checklist: crawler access, answer-first content, clear details, mentions, freshness.",
  },
  "6b05be775a34f154fdc88f11": {
    title: "RAG Chatbot for Business: How to Build One on Your Data",
    description:
      "How a RAG chatbot answers from your own business documents, explained in plain English: how it works and the steps to build one.",
  },
  "6b05bea25a34f154fdc88f19": {
    title: "Time and Materials vs Fixed Price Software Development",
    description:
      "Fixed price, time and materials or a dedicated team? How each software pricing model works and which one suits your project.",
  },
  "6b2eb08505d50132185dd4bf": { title: "How to Test Your App for IDOR (Can Users See Others' Data?)" },
  "6b3754e04db76bd66536578d": { title: "How to Track Employee Leave Without Spreadsheets or Chats" },
  "6b200455410036d758967dcd": { title: "AI-Generated Code Security Audit: Why You Need One First" },
  "6b1ffe25410036d758967d5f": { title: "Vibe-Coding Platform Shut Down? How to Save Your AI App" },
};

/** The same for research studies, by slug. */
export const STUDY_TITLES: Record<string, string> = {
  "database-index-list-speed": "Missing Database Index: How Much Slower Is Your App? (Test)",
  "own-ai-without-gpu": "Build Your Own AI Without a GPU or API: Our Test Results",
  "predictable-record-ids": "Predictable Record IDs: How Much Can You Guess? (Test)",
};
