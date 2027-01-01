import type { Metadata } from "next";
import SeoPage from "@/components/SeoPage";
import { BRAND_NAME, CORE_KEYWORDS, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Custom Digital Signage Development & Software | Pixalbotics" },
  description:
    "Pixalbotics builds custom digital signage software and content management systems for screens and signage players, including BrightSign, with remote updates, scheduling and your own admin panel.",
  keywords: [
    ...CORE_KEYWORDS,
    "custom digital signage software",
    "digital signage development company",
    "digital signage CMS",
    "BrightSign developer",
    "BrightSign autorun development",
    "gym digital signage",
    "retail digital signage software",
  ],
  alternates: { canonical: `${SITE_URL}/services/digital-signage` },
};

export default function DigitalSignagePage() {
  return (
    <SeoPage
      path="/services/digital-signage"
      title="Custom Digital Signage Development"
      intro={`${BRAND_NAME} builds custom digital signage systems: the software that runs on the screen, the player setup, and your own admin panel to control what every display shows, from one location to hundreds.`}
      imageAlt="digital signage screens controlled from a custom CMS"
      ctaText="Discuss your signage project"
      secondLink={{ href: "/compare/digital-signage-software", text: "Compare Yodeck, Xibo, ScreenCloud and custom" }}
      sections={[
        {
          heading: "Your own signage system, not a monthly subscription",
          content:
            "Off-the-shelf signage platforms charge per screen, every month, and lock you into their layouts. We build a system you own: custom screen layouts that match your brand, an admin panel your team can use without training, and no per-screen licence fees for software we wrote for you.",
        },
        {
          heading: "Player and device development",
          content:
            "We develop the software that runs on commercial signage players, including BrightSign media players, so screens start automatically, recover from power cuts, cache content for when the internet drops, and pull updates from your server. We plan the hardware setup with you so every screen behaves the same way.",
        },
        {
          heading: "Content management and scheduling",
          content:
            "Your admin panel lets you upload images and video, build playlists, schedule content by time of day or day of week, and target individual screens or groups of screens. Live data such as class timetables, menus, prices, queues or leaderboards can be pulled in automatically from your existing systems.",
        },
        {
          heading: "Where custom signage works best",
          content:
            "Gyms and fitness studios, retail stores, restaurants and cafés, clinics and waiting rooms, offices, events and hospitality all use screens to inform and sell. Custom signage makes sense when you have many screens, need live data on them, or want a branded experience that template platforms can't deliver.",
        },
        {
          heading: "Remote monitoring and support",
          content:
            "Each player reports back to your dashboard so you can see which screens are online and what they are playing. After launch we provide support and updates, and can add new screen types, locations and content features as you grow. We deliver signage projects for clients worldwide.",
        },
      ]}
    />
  );
}
