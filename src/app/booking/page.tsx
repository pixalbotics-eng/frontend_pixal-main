'use client';

import React from 'react';
import Link from 'next/link';
import PageHero from '@/components/PageHero';
import BookingScheduler from '@/components/BookingScheduler';

export default function BookingPage() {
  return (
    <>
      <PageHero
        title="Schedule a Meeting"
        description="Book a free consultation with our team to discuss your project and how we can help bring your ideas to life."
        badge="Get Started"
        topic="frontend"
      />

      <section className="w-full border-b border-pb-border bg-pb-bg py-16 sm:py-20 lg:py-24">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <BookingScheduler />

          <div className="mt-8 text-center">
            <p className="text-sm text-pb-muted sm:text-base">
              Can&apos;t find a suitable time?{' '}
              <Link
                href="/contact"
                className="font-medium text-pb-accent hover:text-[#0057d6]"
              >
                Contact us directly
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="w-full border-b border-pb-border bg-pb-bg py-14 sm:py-16">
        <div className="container mx-auto max-w-3xl space-y-10 px-4 text-base leading-7 text-pb-muted sm:px-6 sm:text-lg sm:leading-8 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-semibold text-pb-text sm:text-3xl">What happens on the call</h2>
            <p className="mt-4">
              It is a free 30-minute online meeting. You tell us what you want to build, fix or automate, and we ask about the
              people who will use it, the tools you already have and what must be ready first. You get our honest view of the
              options, including when an off-the-shelf tool would suit you better than custom software.
            </p>
          </div>
          <div>
            <h2 className="font-display text-2xl font-semibold text-pb-text sm:text-3xl">What to have ready</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              <li>One or two sentences about the problem you want solved.</li>
              <li>A link to your current website or app, if you have one.</li>
              <li>Any date the work depends on, such as a launch or an event.</li>
            </ul>
            <p className="mt-4">
              You do not need a written specification. Not sure which service fits? Look at{' '}
              <Link href="/services" className="text-pb-accent hover:underline">our services</Link> or{' '}
              <Link href="/projects" className="text-pb-accent hover:underline">recent projects</Link> first.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
