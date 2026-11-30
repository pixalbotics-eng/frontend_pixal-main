'use client';

import PageHero from '@/components/PageHero';
import ComingSoonSection from '@/components/ComingSoonSection';

export default function CareersPage() {
  return (
    <>
      <PageHero
        title="Careers"
        description="Join our team and be part of the future of AI and technology innovation."
        badge="Coming Soon"
        topic="mobile"
        stageVariant="ring"
      />
      <ComingSoonSection
        description="We're building a careers page with real roles, culture notes and how we hire. In the meantime, introduce yourself."
        progress={80}
        ctaHref="/contact"
        ctaLabel="Send an intro"
      />
    </>
  );
}
