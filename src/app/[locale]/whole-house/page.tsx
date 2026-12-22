import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Section from '@/components/ui/Section';
import LandingPage, { fill, landingMetadata } from '@/components/sections/winter/LandingPage';
import { WHOLE_HOUSE } from '@/config/pricing';
import NewYearPrice from '@/components/sections/winter/NewYearPrice';
import type { Locale } from '@/i18n/config';

export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  return landingMetadata(locale, 'wholeHouse', '/whole-house');
}

export default async function WholeHousePage({ params: { locale } }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale, namespace: 'wholeHouse' });
  const included = t.raw('included') as string[];
  const audience = t.raw('audience') as string[];

  return (
    <LandingPage
      locale={locale}
      ns="wholeHouse"
      path="/whole-house"
      ctaHref={`/plan?stay=whole-house&guests=${WHOLE_HOUSE.maxGuests}`}
      secondaryHref="/new-year"
      lodging="regular"
    >
      <Section className="!pt-0">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4 md:gap-6">
          <div className="rounded-card bg-forest text-cream p-6">
            <h2 className="font-serif text-xl font-semibold">{t('pricesTitle')}</h2>
            <dl className="mt-4 grid gap-3">
              <div>
                <dt className="text-sm text-cream/75">{t('priceRegular')}</dt>
                <dd className="text-2xl font-semibold text-gold">
                  {WHOLE_HOUSE.regularPricePerNight} {WHOLE_HOUSE.currency} <span className="text-sm font-normal text-cream/75">/ {t('perNight')}</span>
                </dd>
              </div>
              <div>
                <dt className="text-sm text-cream/75">{t('priceNewYear')}</dt>
                <dd className="mt-1">
                  <NewYearPrice locale={locale} onDark />
                </dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-cream/80">{fill(t.raw('priceNote') as string)}</p>
          </div>
          <div className="rounded-card bg-white shadow-sm p-6">
            <h2 className="font-serif text-xl text-forest font-semibold">{t('includedTitle')}</h2>
            <ul className="mt-3 grid gap-1.5 text-forest/80">
              {included.map((item) => (
                <li key={item} className="flex gap-2"><span aria-hidden className="text-gold-text">✓</span>{fill(item)}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-card bg-white shadow-sm p-6">
            <h2 className="font-serif text-xl text-forest font-semibold">{t('audienceTitle')}</h2>
            <ul className="mt-3 grid gap-1.5 text-forest/80">
              {audience.map((item) => (
                <li key={item} className="flex gap-2"><span aria-hidden className="text-gold-text">•</span>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </LandingPage>
  );
}
