import type { Metadata } from 'next';
import LandingPage, { landingMetadata } from '@/components/sections/winter/LandingPage';
import type { Locale } from '@/i18n/config';

export const revalidate = 1800;

export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  return landingMetadata(locale, 'newYear', '/new-year');
}

export default function NewYearPage({ params: { locale } }: { params: { locale: Locale } }) {
  return (
    <LandingPage
      locale={locale}
      ns="newYear"
      path="/new-year"
      ctaHref="/plan?dates=newyear"
      secondaryHref="/whole-house"
      lodging="newYear"
      showTours
    />
  );
}
