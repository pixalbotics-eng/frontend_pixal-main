import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import { BRAND_NAME, SITE_URL } from "@/lib/seo";

const siteUrl = SITE_URL.replace(/\/$/, "");
const url = `${siteUrl}/compare/digital-signage-software`;
const description =
  "Yodeck, Xibo, ScreenCloud, BrightSign and custom signage software compared: official prices, yearly cost for 10, 50 and 100 screens, and who each one suits.";
/** Prices below were read on the vendors' own pages on this date. Review every quarter. */
const CHECKED = "2 January 2027";
const CHECKED_ISO = "2027-01-02";

export const metadata: Metadata = {
  title: { absolute: `Yodeck vs Xibo vs ScreenCloud vs Custom Signage (2027) | ${BRAND_NAME}` },
  description,
  alternates: { canonical: url },
  openGraph: { type: "article", title: "Yodeck vs Xibo vs ScreenCloud vs custom signage software", description, url, images: [{ url: "/og-image.png", width: 1200, height: 630, alt: BRAND_NAME }] },
};

const SRC = {
  yodeck: "https://yodeck.com/pricing",
  yodeckOffline: "https://www.yodeck.com/docs/user-manual/does-yodeck-work-offline/",
  xibo: "https://xibosignage.com/pricing",
  xiboPlayer: "https://xibosignage.com/player-app",
  xiboLicence: "https://xibosignage.com/docs/setup/licensing-your-commercial-xibo-player",
  screencloud: "https://screencloud.com/pricing",
  screencloudOffline: "https://help.screencloud.com/s/article/Offline-Support-Playing-Without-an-Internet-Connection-Using-ScreenCloud",
  brightsign: "https://www.brightsign.biz/brightsign-players/software/",
  brightsignSuite: "https://www.brightsign.biz/bsncloud",
};

const OVERVIEW = [
  ["Yodeck", "Starting with one screen, or a simple cloud system", "$8 per screen a month (Basic)", "Yes, one screen"],
  ["Xibo", "Teams with IT skills who want open source or self-hosting", "$4.89 per display a month, billed yearly (Essentials)", "14-day trial, or host it yourself"],
  ["ScreenCloud", "Offices that want a polished cloud product", "$20 per screen a month, billed yearly (Core)", "14-day trial"],
  ["BrightSign software", "Networks already using BrightSign players", "Device control is free. Prices for paid tiers are not published", "Yes, device control"],
  ["Custom software", "Many screens, live data or your own workflow", "One build cost, then hosting and support", "No"],
];

const COST = [
  ["Yodeck Basic", "$960", "$4,800", "$9,600"],
  ["Xibo Essentials (cloud)", "$587", "$2,936", "$5,871"],
  ["ScreenCloud Core", "$2,400", "$12,000", "$24,000"],
];

const FAQS = [
  {
    q: "What is the cheapest digital signage software?",
    a: "For one screen, Yodeck has a free plan with no time limit. For more screens, Xibo Essentials has the lowest published cloud price in this comparison. Hosting Xibo yourself removes the cloud fee, but you pay for a server and the time to run it.",
  },
  {
    q: "Is Yodeck or Xibo better?",
    a: "Yodeck is easier to start with and includes a player on yearly plans. Xibo suits teams that want open source software or control of the server. Try both with one real screen before you decide.",
  },
  {
    q: "When does custom signage software make sense?",
    a: "When a ready-made tool cannot show your live data, fit your approval steps or work with your other systems, and you have enough screens for the build cost to be worth it. For a handful of screens showing images and video, buy a ready-made tool.",
  },
  {
    q: "Do screens keep playing when the internet drops?",
    a: "Yodeck says its players continue for at least 30 days. ScreenCloud stores most content on the device, with limits for some apps and devices. With any tool, test it: unplug the network, restart the player and watch what happens.",
  },
  {
    q: "Can I move from a subscription to custom software later?",
    a: "Yes. Keep the original images and videos outside the signage tool, and choose players that are not locked to one vendor's software. Then you can change the software without buying every player again.",
  },
];

const h2 = "font-display text-2xl font-semibold text-pb-text sm:text-3xl";
const link = "text-pb-accent underline-offset-4 hover:underline";
const Ext = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className={link} target="_blank" rel="noopener noreferrer">{children}</a>
);

function Table({ caption, head, rows, narrow = false }: { caption: string; head: string[]; rows: string[][]; narrow?: boolean }) {
  const cell = narrow ? "px-2.5 py-3 sm:px-4" : "px-4 py-3";
  return (
    <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border border-pb-border" tabIndex={0} role="region" aria-label={caption}>
      <table className={`w-full border-collapse text-left leading-6 ${narrow ? "text-sm sm:text-base" : "min-w-[640px] text-base"}`}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-pb-secondary text-pb-text">
          <tr>{head.map((x) => <th key={x} scope="col" className={`${cell} font-semibold`}>{x}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="border-t border-pb-border align-top">
              {r.map((c, i) => i === 0
                ? <th key={c} scope="row" className={`${cell} font-semibold text-pb-text`}>{c}</th>
                : <td key={`${i}-${c}`} className={cell}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function CompareSignagePage() {
  const org = { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: BRAND_NAME, url: siteUrl };
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", "@id": `${url}#article`, headline: "Digital signage software compared: Yodeck, Xibo, ScreenCloud, BrightSign or custom", description, datePublished: CHECKED_ISO, dateModified: CHECKED_ISO, author: org, publisher: org, mainEntityOfPage: url },
      { "@type": "ItemList", name: "Digital signage options compared", numberOfItems: OVERVIEW.length, itemListOrder: "https://schema.org/ItemListUnordered", itemListElement: OVERVIEW.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: r[0] })) },
      { "@type": "FAQPage", mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        { "@type": "ListItem", position: 2, name: "Digital signage", item: `${siteUrl}/services/digital-signage` },
        { "@type": "ListItem", position: 3, name: "Signage software compared", item: url },
      ] },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        title="Digital signage software compared: Yodeck, Xibo, ScreenCloud, BrightSign or custom"
        description="What each option costs, who it suits, and when building your own is a waste of money."
        breadcrumb="Signage compared"
      />
      <article className="w-full border-b border-pb-border bg-pb-bg py-14 sm:py-20">
        <div className="container mx-auto max-w-4xl space-y-14 px-4 text-base leading-7 text-pb-muted sm:px-6 sm:text-lg sm:leading-8 lg:px-8">
          <section>
            <h2 className={h2}>Short answer</h2>
            <p className="mt-4">
              For one screen, use Yodeck&apos;s free plan. For a small network showing images and video, choose Yodeck or Xibo. If you
              already own BrightSign players, start with their free device control. Build custom software only when you have many
              screens, or when the screens must show live data that a ready-made tool cannot handle.
            </p>
            <p className="mt-4 rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary p-5 text-base leading-7">
              <strong className="text-pb-text">Who wrote this:</strong> {BRAND_NAME} builds custom signage software, so we sell one of the
              options on this page. We do not earn anything from the others. Prices were read on each company&apos;s own website on{" "}
              <time dateTime={CHECKED_ISO}>{CHECKED}</time>, in US dollars before tax. We compared published information and did not run
              a hands-on test of every product.
            </p>
          </section>

          <section>
            <h2 className={h2}>Which option suits you?</h2>
            <Table caption="Digital signage options at a glance" head={["Option", "Suits", "Starting price", "Free option"]} rows={OVERVIEW} />
            <p className="mt-4">
              Sources: <Ext href={SRC.yodeck}>Yodeck pricing</Ext>, <Ext href={SRC.xibo}>Xibo pricing</Ext>,{" "}
              <Ext href={SRC.screencloud}>ScreenCloud pricing</Ext> and <Ext href={SRC.brightsign}>BrightSign software</Ext>.
            </p>
          </section>

          <section>
            <h2 className={h2}>What does it cost for 10, 50 or 100 screens?</h2>
            <p className="mt-4">
              This is the software fee for one year at each company&apos;s lowest paid cloud plan. Screens, players, installation, tax and
              discounts are not included.
            </p>
            <Table caption="Yearly software fee by number of screens" head={["Plan", "10 screens", "50 screens", "100 screens"]} rows={COST} narrow />
            <p className="mt-4">
              The plans do not include the same things. Yodeck gives a free player with yearly plans, and ScreenCloud includes a
              device on its yearly plans. Xibo offers volume discounts, so a large network may pay less than shown.
            </p>
            <p className="mt-4">
              To check whether custom software could pay off, add up three years of fees for your own number of screens. Compare that
              with a written quote for the build, plus three years of hosting and support. If the subscription is cheaper and does
              the job, keep the subscription.
            </p>
          </section>

          <section>
            <h2 className={h2}>Yodeck</h2>
            <p className="mt-4">
              Yodeck is a cloud system with a free plan for a single screen. Paid plans are $8, $12 and $16 per screen a month. It
              runs on many devices, including Raspberry Pi, Android, Fire TV, BrightSign, Samsung Tizen, LG webOS and Windows.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li><strong className="text-pb-text">Strong point:</strong> low cost to start, and a player comes with yearly plans.</li>
              <li><strong className="text-pb-text">Strong point:</strong> players keep working for <Ext href={SRC.yodeckOffline}>at least 30 days without internet</Ext>.</li>
              <li><strong className="text-pb-text">Check first:</strong> API access starts on the Premium plan, so connecting your own data through the API means $12 per screen, not $8.</li>
            </ul>
          </section>

          <section>
            <h2 className={h2}>Xibo</h2>
            <p className="mt-4">
              Xibo is open source. You can pay for its cloud version, at $4.89, $7.70 or $12.59 per display a month billed yearly, or
              run the system on your own server.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li><strong className="text-pb-text">Strong point:</strong> the lowest published cloud price here, and real control if you host it yourself.</li>
              <li><strong className="text-pb-text">Strong point:</strong> the <Ext href={SRC.xiboPlayer}>Windows player is free and open source</Ext>.</li>
              <li><strong className="text-pb-text">Check first:</strong> if you host it yourself, the Android, webOS and Tizen players <Ext href={SRC.xiboLicence}>need a licence for each device</Ext>. Your team also looks after updates, backups and security.</li>
            </ul>
          </section>

          <section>
            <h2 className={h2}>ScreenCloud</h2>
            <p className="mt-4">
              ScreenCloud is a cloud product often used for office and staff communication. Core is $20 and Pro is $30 per screen a
              month, billed yearly. Enterprise pricing is on request.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li><strong className="text-pb-text">Strong point:</strong> a 14-day trial without a credit card, and a device included with yearly plans.</li>
              <li><strong className="text-pb-text">Check first:</strong> the price per screen is the highest here, which adds up on a large network.</li>
              <li><strong className="text-pb-text">Check first:</strong> <Ext href={SRC.screencloudOffline}>offline playback depends on the app and device</Ext>, and some devices do not fully support a restart without internet.</li>
            </ul>
          </section>

          <section>
            <h2 className={h2}>BrightSign&apos;s own software</h2>
            <p className="mt-4">
              BrightSign makes the players. BrightSign Control, for setting up and monitoring them, is free with every player. Content
              can come from its own Author tools or <Ext href={SRC.brightsignSuite}>from a partner&apos;s system</Ext>.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li><strong className="text-pb-text">Strong point:</strong> hardware built only for signage, with free remote control.</li>
              <li><strong className="text-pb-text">Check first:</strong> prices for Control Plus and the paid content tier are not published, so ask for a quote.</li>
              <li><strong className="text-pb-text">Check first:</strong> it only manages BrightSign players.</li>
            </ul>
          </section>

          <section>
            <h2 className={h2}>Custom signage software</h2>
            <p className="mt-4">
              Here a development team builds the admin panel and the software on the player around the way you work. Our team builds
              these systems, including software for BrightSign players.
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li><strong className="text-pb-text">Strong point:</strong> screens can show your own live data, such as class timetables, stock, prices or queues, in your own design.</li>
              <li><strong className="text-pb-text">Strong point:</strong> no fee per screen for the software itself. Agree in writing who owns the code.</li>
              <li><strong className="text-pb-text">Check first:</strong> it costs more at the start and takes longer than signing up for a tool.</li>
              <li><strong className="text-pb-text">Check first:</strong> you need someone to support it. Ask what happens if that team is no longer available.</li>
            </ul>
            <p className="mt-4">
              See what is included in our <Link href="/services/digital-signage" className={link}>custom digital signage service</Link>.
            </p>
          </section>

          <section>
            <h2 className={h2}>Five tests before you choose</h2>
            <ol className="mt-4 list-decimal space-y-2 pl-5">
              <li>Put one real screen on the wall for a week, with your own content.</li>
              <li>Unplug the internet, restart the player, and see if it still plays.</li>
              <li>Ask the person who will update the screens to change something without help.</li>
              <li>Connect the one piece of live data you need most. This is where many tools fall short.</li>
              <li>Work out the three-year cost for the number of screens you expect to have, not the number you have today.</li>
            </ol>
          </section>

          <section>
            <h2 className={h2}>Common questions</h2>
            <dl className="mt-4 space-y-6">
              {FAQS.map((f) => (
                <div key={f.q}>
                  <dt className="font-display text-xl font-semibold text-pb-text">{f.q}</dt>
                  <dd className="mt-2">{f.a}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-[var(--radius-card)] border border-pb-border bg-pb-secondary p-6 sm:p-8">
            <h2 className={h2}>Not sure which way to go?</h2>
            <p className="mt-3">
              Tell us how many screens you have and what they should show. If a ready-made tool is enough, we will say so.
            </p>
            <Link href="/booking" className="mt-5 inline-flex rounded-full bg-pb-accent px-6 py-3 text-base font-medium text-white transition hover:bg-[#0057d6]">
              Book a free 30-minute call
            </Link>
          </section>

          <p className="text-base">
            Product names belong to their owners, who have not reviewed or sponsored this page. Found something out of date? Write to{" "}
            <a href="mailto:info@pixalbotic.com" className={link}>info@pixalbotic.com</a> and we will correct it.
          </p>
        </div>
      </article>
    </>
  );
}
