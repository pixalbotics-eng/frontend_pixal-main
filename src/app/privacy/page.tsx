'use client';

import PageHero from '@/components/PageHero';
import ComingSoonSection from '@/components/ComingSoonSection';

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        title="Privacy Policy"
        description="We respect your privacy and are committed to protecting your personal data."
        badge="Coming Soon"
        topic="cloud"
        stageVariant="core"
      />
      <ComingSoonSection
        description="Our full privacy policy is nearly ready. Questions about data in the meantime? Reach out and we'll answer clearly."
        progress={75}
        ctaHref="/contact"
        ctaLabel="Ask a privacy question"
      />
    </>
  );
}
