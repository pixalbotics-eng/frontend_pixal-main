/**
 * Country landing pages for the five markets Pixalbotics targets
 * (USA, UK, UAE, Australia, Pakistan). Each page has its own copy so it is a
 * real page for that market, not a doorway page with the country name swapped.
 */

export type CountryPage = {
  path: string;
  /** Country name as used in schema areaServed */
  country: string;
  /** ISO 3166-1 alpha-2 */
  countryCode: string;
  /** Short label for links ("USA", "UK" ...) */
  label: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  badge: string;
  h1: string;
  intro: string;
  highlights: Array<{ title: string; text: string }>;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  faqs: Array<{ question: string; answer: string }>;
};

export const COUNTRY_PAGES: CountryPage[] = [
  {
    path: "/software-development-company-usa",
    country: "United States",
    countryCode: "US",
    label: "USA",
    metaTitle: "Custom Software Development Company for US Businesses | Pixalbotics",
    metaDescription:
      "Pixalbotics builds custom software, web apps, mobile apps and AI automation for US startups and businesses, with a dedicated team, US-hour overlap and clear fixed-scope pricing.",
    keywords: [
      "custom software development company USA",
      "software development agency USA",
      "hire offshore developers USA",
      "AI development company USA",
      "MVP development for US startups",
      "nearshore offshore development team",
    ],
    badge: "Serving the United States",
    h1: "Custom Software Development Company for US Businesses",
    intro:
      "Pixalbotics is a software development and AI company that works with US startups, agencies and growing businesses. We design, build and support web platforms, mobile apps, SaaS products and AI automation, with a senior team that overlaps your working day and keeps everything in writing.",
    highlights: [
      { title: "US-hour overlap", text: "Daily overlap with Eastern and Central time, with async updates waiting for you each morning." },
      { title: "Clear pricing", text: "Fixed-scope quotes for defined projects, or a dedicated team at $25–$49 per hour." },
      { title: "One team, end to end", text: "Product, design, engineering, AI and launch support under one roadmap." },
    ],
    sections: [
      {
        heading: "Why US companies work with an offshore software team",
        paragraphs: [
          "Hiring senior engineers in the United States is slow and expensive, and most early-stage companies do not need a full in-house team on day one. A dedicated offshore team lets you ship your product, prove demand and keep runway, while you decide what to bring in-house later.",
          "The risk with offshore development is usually communication, not code. We plan every engagement around that: a named project lead, a shared task board you can see at any time, written weekly reports, and demo calls scheduled inside your business hours.",
        ],
      },
      {
        heading: "What we build for US clients",
        paragraphs: [
          "Most of our US work falls into four areas: MVPs and SaaS platforms for founders who need to launch, custom web applications that replace spreadsheets and manual processes, mobile apps for iOS and Android, and AI automation such as chatbots trained on company data, AI voice agents and workflow automation.",
          "We also take on rescue work. If your app was built quickly with AI coding tools and now has exposed API keys, weak authentication or an open database, our security audit finds the problems and fixes them before they cost you customers.",
         "For retail, fitness and hospitality brands with screens in their locations, we also build custom digital signage software and an admin panel to control every display remotely.",
        ],
      },
      {
        heading: "How a US engagement runs",
        paragraphs: [
          "Projects start with a short paid or free discovery depending on size, where we agree on scope, success measures and a timeline. You then see wireframes and a clickable design before development begins, and you review progress on a live staging link at the end of every sprint.",
          "Our working day overlaps the US East Coast morning, and we schedule calls to fit your calendar. Code lives in your GitHub organisation from the first commit, so you always own the work.",
        ],
      },
      {
        heading: "Pricing for US projects",
        paragraphs: [
          "Defined projects are quoted at a fixed price after discovery; our minimum project size is $5,000. Ongoing work and dedicated developers are billed at $25–$49 per hour depending on seniority and stack, which is typically a fraction of US agency rates for the same seniority.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can you work in US time zones?",
        answer:
          "Yes. We overlap with the US East Coast morning every working day and schedule calls to fit your calendar. Written updates are ready at the start of your day.",
      },
      {
        question: "Who owns the code and intellectual property?",
        answer:
          "You do. Code is committed to your own repository from the start, and full ownership transfers to you under the project agreement.",
      },
      {
        question: "Can you sign an NDA before we share our idea?",
        answer: "Yes. We are happy to sign your NDA, or provide ours, before discovery begins.",
      },
    ],
  },
  {
    path: "/software-development-company-uk",
    country: "United Kingdom",
    countryCode: "GB",
    label: "UK",
    metaTitle: "Software Development Agency UK — Web, App & AI | Pixalbotics",
    metaDescription:
      "UK-headquartered software development agency in Byfleet, England. Pixalbotics builds custom web apps, mobile apps, SaaS and AI automation for UK businesses, with UK-hour delivery.",
    keywords: [
      "software development agency UK",
      "custom software development UK",
      "web development company UK",
      "app development company UK",
      "AI automation agency UK",
      "software development company Surrey",
    ],
    badge: "Headquartered in the United Kingdom",
    h1: "Software Development Agency in the UK",
    intro:
      "Pixalbotics is headquartered in Byfleet, Surrey, and works with UK businesses on custom software, web platforms, mobile apps and AI automation. You get a UK point of contact and a delivery team that works through your business day.",
    highlights: [
      { title: "UK headquarters", text: "Registered base in Byfleet, England, with a UK phone line for sales and project calls." },
      { title: "Full UK-day overlap", text: "Our delivery hours cover the UK working day, so questions are answered the same day." },
      { title: "Privacy by design", text: "We build with UK GDPR in mind: data minimisation, access control and clear data flows." },
    ],
    sections: [
      {
        heading: "A UK agency with an efficient delivery model",
        paragraphs: [
          "Pixalbotics combines a UK headquarters with a senior engineering team in our second office. That means UK businesses deal with a UK-based company and UK-friendly hours, while paying a rate that makes custom software realistic for SMEs, not just enterprises.",
          "The time difference works in your favour: our team starts before the UK working day begins, so there is progress to review in your morning and plenty of overlap for calls in the afternoon.",
        ],
      },
      {
        heading: "Services for UK businesses",
        paragraphs: [
          "We build custom web applications and client portals, e-commerce and booking platforms, iOS and Android apps, and SaaS products. Our AI team builds chatbots trained on your own documents, AI voice agents that handle bookings and calls, and automations that connect your CRM, inbox and back-office tools.",
          "For marketing and sales teams we set up and manage GoHighLevel and other CRMs, build landing pages and funnels, and handle technical SEO so your site can be found in Google and in AI answer engines.",
         "We also build custom digital signage systems for UK gyms, shops and offices, and run security audits on web and mobile apps, including apps built quickly with AI coding tools.",
        ],
      },
      {
        heading: "Data protection and security",
        paragraphs: [
          "UK clients rightly ask where their data goes. We design systems with UK GDPR principles in mind, limit what personal data is stored, control who can access it, and can host in UK or EU cloud regions on request. We also audit existing apps, including AI-built ones, for exposed keys, weak authentication and open databases.",
        ],
      },
      {
        heading: "Pricing for UK projects",
        paragraphs: [
          "We quote defined projects at a fixed price after discovery, with a minimum project size of $5,000 (USD equivalent). Dedicated developers and ongoing support are billed at $25–$49 per hour depending on seniority.",
        ],
      },
    ],
    faqs: [
      {
        question: "Are you a UK company?",
        answer:
          "Yes. Pixalbotics is headquartered in Byfleet, England. Our delivery team works from our second office, which keeps rates affordable for UK businesses.",
      },
      {
        question: "Can we meet or call during UK hours?",
        answer: "Yes. Our working hours cover the full UK business day, and calls are scheduled to suit you.",
      },
      {
        question: "Do you build with UK GDPR in mind?",
        answer:
          "Yes. We follow UK GDPR principles such as data minimisation and access control in every build, and can host in UK or EU regions on request.",
      },
    ],
  },
  {
    path: "/software-development-company-dubai-uae",
    country: "United Arab Emirates",
    countryCode: "AE",
    label: "UAE",
    metaTitle: "Software Development Company in Dubai & UAE — App & AI | Pixalbotics",
    metaDescription:
      "Pixalbotics builds custom software, mobile apps, AI chatbots and automation for businesses in Dubai, Abu Dhabi and across the UAE, with a team just one hour from Gulf Standard Time.",
    keywords: [
      "software development company Dubai",
      "software company UAE",
      "app development company Dubai",
      "AI development company UAE",
      "AI chatbot development Dubai",
      "web development company Abu Dhabi",
    ],
    badge: "Serving Dubai, Abu Dhabi and the UAE",
    h1: "Software Development Company for Dubai and the UAE",
    intro:
      "Pixalbotics works with businesses in Dubai, Abu Dhabi, Sharjah and across the UAE on custom software, mobile apps and AI automation. Our delivery team is only one hour from Gulf Standard Time, so your project runs on practically the same working day.",
    highlights: [
      { title: "One hour from GST", text: "Near-identical working hours make real-time calls and quick fixes easy." },
      { title: "AI and automation", text: "Chatbots, WhatsApp automation and AI voice agents for sales and support." },
      { title: "Bilingual-ready builds", text: "Interfaces planned for English and Arabic content, including right-to-left layouts." },
    ],
    sections: [
      {
        heading: "Built for the pace of UAE business",
        paragraphs: [
          "UAE businesses move quickly and expect partners to keep up. Because our team works just one hour ahead of Gulf Standard Time, we can join same-day calls, turn around changes quickly and support launches in real time rather than overnight.",
          "We work with startups in free zones, established trading and services companies, real estate firms and agencies that need a reliable development partner behind them.",
        ],
      },
      {
        heading: "What we build for UAE clients",
        paragraphs: [
          "Common UAE projects include real estate and property platforms, booking and service apps, e-commerce stores, internal dashboards, and customer portals. We build mobile apps for iOS and Android, and web platforms on modern stacks such as Next.js, Node.js and PostgreSQL.",
          "On the AI side we build chatbots that answer customer questions from your own data, WhatsApp Business API automation for sales follow-up, and AI voice agents that qualify leads and book appointments.",
         "We also secure existing apps — including ones built with AI coding tools — by fixing exposed keys, weak sign-in and open databases, and build custom digital signage for malls, restaurants, gyms and showrooms.",
        ],
      },
      {
        heading: "Arabic and English interfaces",
        paragraphs: [
          "Many UAE products need to serve both English and Arabic speakers. We plan for this from the design stage: right-to-left layouts, content structures that hold both languages, and fonts that render Arabic cleanly on web and mobile.",
        ],
      },
      {
        heading: "Pricing for UAE projects",
        paragraphs: [
          "Defined projects are quoted at a fixed price after discovery, with a minimum project size of $5,000. Dedicated developers and ongoing support are billed at $25–$49 per hour, well below the cost of building an in-house team in the UAE.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do you work in UAE business hours?",
        answer:
          "Yes. Our team is one hour ahead of Gulf Standard Time, so our working day almost exactly matches yours.",
      },
      {
        question: "Can you build apps in Arabic and English?",
        answer:
          "Yes. We design and build bilingual interfaces, including right-to-left layouts for Arabic.",
      },
      {
        question: "Do you build WhatsApp automation?",
        answer:
          "Yes. We build WhatsApp Business API automations for lead follow-up, booking reminders and customer support, often connected to your CRM.",
      },
    ],
  },
  {
    path: "/software-development-company-australia",
    country: "Australia",
    countryCode: "AU",
    label: "Australia",
    metaTitle: "Software & App Development Company for Australia | Pixalbotics",
    metaDescription:
      "Pixalbotics builds custom software, web and mobile apps, SaaS and AI automation for Australian businesses in Sydney, Melbourne, Brisbane and Perth, with overlap during the Australian workday.",
    keywords: [
      "software development company Australia",
      "app development company Australia",
      "custom software development Sydney",
      "web development company Melbourne",
      "AI automation agency Australia",
      "offshore development team Australia",
    ],
    badge: "Serving Australian businesses",
    h1: "Software and App Development Company for Australia",
    intro:
      "Pixalbotics designs and builds custom software, web platforms, mobile apps and AI automation for Australian businesses in Sydney, Melbourne, Brisbane, Perth and beyond. We plan our hours so your afternoon is our morning, and you are never waiting a full day for an answer.",
    highlights: [
      { title: "Afternoon overlap", text: "Our morning overlaps the Australian afternoon for calls, reviews and fixes." },
      { title: "Overnight progress", text: "Work continues after your day ends, with updates ready the next morning." },
      { title: "Fixed-scope quotes", text: "Clear prices for defined projects, so budgets stay predictable." },
    ],
    sections: [
      {
        heading: "Making the time difference work for you",
        paragraphs: [
          "Australian clients often worry that an offshore team means slow replies. We solve that by overlapping our morning with your afternoon for calls and reviews, then continuing development after your workday ends. Most days you finish with a call and start the next morning with fresh progress on staging.",
          "Perth clients get even more overlap, and for launches or urgent fixes we arrange extended cover in advance.",
        ],
      },
      {
        heading: "What we build for Australian clients",
        paragraphs: [
          "We build booking and service platforms for trades, clinics and studios, e-commerce stores, SaaS products, client portals and internal tools that replace spreadsheets. Our mobile team builds iOS and Android apps, and our AI team builds chatbots, AI voice agents that answer calls and book jobs, and automations that connect your CRM, email and accounting tools.",
          "We also set up GoHighLevel and other CRMs for agencies and service businesses, and handle technical SEO so your site is easier to find in Google and AI search.",
         "Gyms, retailers and venues use our custom digital signage software to manage screens across sites from one dashboard.",
        ],
      },
      {
        heading: "Security and ownership",
        paragraphs: [
          "All code lives in your repository and belongs to you. We build with privacy principles in mind, limit the personal data each system stores, and can host in Australian cloud regions on request. If you already have an app that was built quickly or with AI tools, our security audit checks it for exposed keys, weak sign-in and open databases.",
        ],
      },
      {
        heading: "Pricing for Australian projects",
        paragraphs: [
          "Defined projects are quoted at a fixed price after discovery, with a minimum project size of $5,000 (USD). Dedicated developers and ongoing support are billed at $25–$49 USD per hour depending on seniority.",
        ],
      },
    ],
    faqs: [
      {
        question: "How do you handle the time difference with Australia?",
        answer:
          "Our morning overlaps the Australian afternoon for calls and reviews, and development continues after your workday so progress is ready the next morning.",
      },
      {
        question: "Can you host our app in Australia?",
        answer: "Yes. We can deploy to Australian cloud regions on AWS, Google Cloud or Azure on request.",
      },
      {
        question: "Do you work with small businesses as well as startups?",
        answer:
          "Yes. We work with startups, small businesses, agencies and larger companies, as long as the project is $5,000 or more.",
      },
    ],
  },
  {
    path: "/software-house-lahore-pakistan",
    country: "Pakistan",
    countryCode: "PK",
    label: "Pakistan",
    metaTitle: "Software House in Lahore, Pakistan — Web, App & AI | Pixalbotics",
    metaDescription:
      "Pixalbotics is a software house with an office in Lahore, Pakistan, building custom software, web and mobile apps, SaaS, AI automation and GoHighLevel CRMs for Pakistani and international clients.",
    keywords: [
      "software house Lahore",
      "software company Pakistan",
      "software house in Pakistan",
      "web development company Lahore",
      "mobile app development company Pakistan",
      "AI development company Pakistan",
    ],
    badge: "Lahore office · Pakistan",
    h1: "Software House in Lahore, Pakistan",
    intro:
      "Pixalbotics has an office in Lahore and builds custom software, web platforms, mobile apps and AI automation for businesses in Pakistan and abroad. Local clients work with the same senior team that delivers projects for our UK, US, UAE and Australian clients.",
    highlights: [
      { title: "Local team, global standard", text: "The same team and processes we use for international clients." },
      { title: "Urdu and English", text: "Discuss your project in the language you prefer, in person or on a call." },
      { title: "AI and automation", text: "Chatbots, WhatsApp automation and AI agents for Pakistani businesses." },
    ],
    sections: [
      {
        heading: "An international software house, based in Lahore",
        paragraphs: [
          "Pixalbotics is headquartered in the UK with its delivery office in Lahore. Pakistani businesses get a local team they can meet and call easily, with the project management, documentation and code quality we deliver for clients in the UK, USA, UAE and Australia.",
          "We also help Pakistani companies that sell abroad, such as exporters, e-commerce brands and service businesses, build the websites, apps and systems they need to compete internationally.",
        ],
      },
      {
        heading: "Services for businesses in Pakistan",
        paragraphs: [
          "We build custom web applications, e-commerce stores, school and business management systems, ERP-style internal tools, SaaS products, and Android and iOS apps. Our AI team builds chatbots trained on your own data, WhatsApp Business API automation for sales and support, and AI voice agents.",
          "For marketing teams we set up GoHighLevel and other CRMs, build landing pages and funnels, and handle technical SEO, branding and logo design so a new business can launch end to end with one partner.",
         "We also fix security problems in apps built with AI coding tools, run app security audits, and build custom digital signage software for shops, restaurants and offices.",
        ],
      },
      {
        heading: "How we work with local clients",
        paragraphs: [
          "Every project starts with discovery, where we agree on scope, budget and timeline in writing. You see designs before development begins and review progress on a live staging link throughout. After launch we offer support and maintenance plans so your system keeps running smoothly.",
        ],
      },
      {
        heading: "Pricing",
        paragraphs: [
          "Defined projects are quoted at a fixed price after discovery, with a minimum project size of $5,000 (USD equivalent). Dedicated developers and ongoing support are billed at $25–$49 per hour depending on seniority and stack.",
        ],
      },
    ],
    faqs: [
      {
        question: "Where is your Pakistan office?",
        answer:
          "Our Pakistan office is in Lahore, Punjab. Our headquarters is in Byfleet, England.",
      },
      {
        question: "Can we discuss the project in Urdu?",
        answer: "Yes. Our team works in both Urdu and English.",
      },
      {
        question: "Do you also work with companies outside Lahore?",
        answer:
          "Yes. We work with clients across Pakistan, including Karachi, Islamabad and Faisalabad, as well as internationally.",
      },
    ],
  },
];

export const COUNTRY_PAGE_PATHS = COUNTRY_PAGES.map((p) => p.path);

export function getCountryPage(path: string): CountryPage {
  const page = COUNTRY_PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`Unknown country page: ${path}`);
  return page;
}
