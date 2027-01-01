import Link from 'next/link';
import PageHero from '@/components/PageHero';
import TeamSection from '@/components/TeamSection';

export const metadata = {
  title: 'Our Team — Software Engineers & AI Specialists',
  description: 'Meet the Pixalbotics team: software engineers, AI specialists, security experts and designers building custom software and AI automation for clients worldwide.',
  alternates: { canonical: '/team' },
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        title="Our Team"
        description="Meet the passionate experts dedicated to delivering exceptional AI and technology solutions"
        badge="Team Members"
        topic="mobile"
      />
      <TeamSection />
      <section className="w-full border-b border-pb-border bg-pb-bg py-14 sm:py-16">
        <div className="container mx-auto max-w-3xl space-y-10 px-4 text-base leading-7 text-pb-muted sm:px-6 sm:text-lg sm:leading-8 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-semibold text-pb-text sm:text-3xl">What our team builds</h2>
            <p className="mt-4">
              Our engineers and designers work on{' '}
              <Link href="/services/web-development" className="text-pb-accent hover:underline">web applications and SaaS</Link>,{' '}
              <Link href="/services/mobile-app-development" className="text-pb-accent hover:underline">mobile apps</Link>,{' '}
              <Link href="/services/ai-solutions" className="text-pb-accent hover:underline">AI chatbots and automation</Link>,{' '}
              <Link href="/services/app-security" className="text-pb-accent hover:underline">app security</Link> and{' '}
              <Link href="/services/digital-signage" className="text-pb-accent hover:underline">digital signage software</Link>.
              Design, development and testing stay in one team, so the people who plan your product also build it.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-pb-text sm:text-3xl">Where we work</h2>
            <p className="mt-4">
              Our head office is in Byfleet, England, and our second office is in Lahore. We meet clients online. To talk about
              a project, <Link href="/booking" className="text-pb-accent hover:underline">book a free 30-minute call</Link>, or
              see the open roles on our <Link href="/careers" className="text-pb-accent hover:underline">careers page</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
