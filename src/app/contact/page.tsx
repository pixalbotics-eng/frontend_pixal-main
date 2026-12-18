import PageHero from '@/components/PageHero';
import ContactSection from '@/components/ContactSection';

export const metadata = {
  title: 'Contact Us — Hire a Software Development Team',
  description: 'Contact Pixalbotics for custom software, apps, AI automation, app security and digital signage. Serving clients in the US, UK, UAE, Australia and Pakistan.',
  alternates: { canonical: '/contact' },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Us"
        description="Have questions, need support, or want to share your experience? We'd love to hear from you!"
        badge="Get In Touch"
      />
      <ContactSection />
    </>
  );
}
