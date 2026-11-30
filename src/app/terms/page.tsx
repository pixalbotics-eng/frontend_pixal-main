'use client';

import PageHero from '@/components/PageHero';
import ComingSoonSection from '@/components/ComingSoonSection';

export default function TermsPage() {
  return (
    <>
      <PageHero
        title="Terms of Service"
        description="Please read our terms and conditions carefully before using our services."
        badge="Coming Soon"
        topic="backend"
        stageVariant="orbit"
      />
      <ComingSoonSection
        description="We're finishing the Terms of Service page. Need something in writing before then? Contact us and we'll help."
        progress={70}
        ctaHref="/contact"
        ctaLabel="Contact us"
      />
    </>
  );
}
