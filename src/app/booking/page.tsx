'use client';

import Script from 'next/script';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import PageHero from '@/components/PageHero';
import Stage3D from '@/components/motion/Stage3D';

const PlayCanvasStage = dynamic(() => import('@/components/three/PlayCanvasStage'), { ssr: false });

export default function BookingPage() {
  return (
    <>
      <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="lazyOnload" />

      <PageHero
        title="Schedule a Meeting"
        description="Book a free consultation with our team to discuss your project and how we can help bring your ideas to life."
        badge="Get Started"
        topic="frontend"
        stageVariant="orbit"
      />

      <section className="bg-paper py-16 text-ink sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          <div className="hidden lg:col-span-4 lg:block" data-aos="fade-right">
            <div className="sticky top-28">
              <div className="relative aspect-square overflow-hidden rounded-[28px] border border-line bg-night">
                <PlayCanvasStage variant="ring" />
              </div>
              <p className="mt-6 text-sm leading-relaxed text-ink-soft">
                Prefer email?{' '}
                <Link href="/contact" className="font-medium text-brand underline decoration-brand/30 underline-offset-4">
                  Contact us directly
                </Link>
              </p>
            </div>
          </div>

          <div className="lg:col-span-8" data-aos="fade-up">
            <Stage3D tilt={5} depth={30}>
              <div className="overflow-hidden rounded-[28px] border border-line bg-surface">
                <div
                  className="calendly-inline-widget"
                  data-url="https://calendly.com/pixalbotics/30min"
                  style={{ minWidth: '320px', height: '700px' }}
                />
              </div>
            </Stage3D>
            <p className="mt-6 text-center text-sm text-muted lg:hidden">
              Can&apos;t find a time?{' '}
              <Link href="/contact" className="font-medium text-brand underline underline-offset-4">
                Contact us
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
