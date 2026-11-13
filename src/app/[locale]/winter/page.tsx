import type { Metadata } from 'next';
import LandingPage, { landingMetadata } from '@/components/sections/winter/LandingPage';
import type { Locale } from '@/i18n/config';

export const revalidate = 1800;

export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  return landingMetadata(locale, 'winter', '/winter');
}

export default function WinterPage({ params: { locale } }: { params: { locale: Locale } }) {
  return <LandingPage locale={locale} ns="winter" path="/winter" ctaHref="/plan" secondaryHref="/tours" showTours />;
}
