import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers — Software & AI Jobs",
  description: "Careers at Pixalbotics, a UK-headquartered software, AI and app security company. See open roles in engineering, AI, design and marketing.",
  alternates: { canonical: "/careers" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
