import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Section from '@/components/ui/Section';
import LandingPage, { fill, landingMetadata } from '@/components/sections/winter/LandingPage';
import NewYearPrice from '@/components/sections/winter/NewYearPrice';
import type { Locale } from '@/i18n/config';

export const revalidate = 1800;

export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  return landingMetadata(locale, 'newYear', '/new-year');
}

export default async function NewYearPage({ params: { locale } }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale, namespace: 'newYear' });
  return (
    <LandingPage
      locale={locale}
      ns="newYear"
      path="/new-year"
      ctaHref="/plan?dates=newyear"
      secondaryHref="/whole-house"
      lodging="newYear"
      showTours
    >
      <Section className="!pt-0">
        <div className="max-w-4xl mx-auto rounded-card bg-forest text-cream p-6 md:p-8">
          <h2 className="font-serif text-xl md:text-2xl font-semibold">{fill(t.raw('priceTitle') as string)}</h2>
          <div className="mt-4">
            <NewYearPrice locale={locale} onDark />
          </div>
          <p className="mt-4 text-sm text-cream/80">{fill(t.raw('priceNote') as string)}</p>
        </div>
      </Section>
    </LandingPage>
  );
}
