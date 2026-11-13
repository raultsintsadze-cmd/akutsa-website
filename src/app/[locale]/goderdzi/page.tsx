import type { Metadata } from 'next';
import LandingPage, { landingMetadata } from '@/components/sections/winter/LandingPage';
import type { Locale } from '@/i18n/config';

export const revalidate = 1800;

export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  return landingMetadata(locale, 'goderdzi', '/goderdzi');
}

export default function GoderdziPage({ params: { locale } }: { params: { locale: Locale } }) {
  return (
    <LandingPage
      locale={locale}
      ns="goderdzi"
      path="/goderdzi"
      ctaHref="/plan?tour=goderdzi-ski-day"
      secondaryHref="/whole-house"
      showTours
    />
  );
}
