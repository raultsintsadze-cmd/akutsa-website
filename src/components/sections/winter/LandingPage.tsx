import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Section from '@/components/ui/Section';
import { Link } from '@/i18n/navigation';
import { pageMetadata, SITE_URL } from '@/lib/seo';
import {
  AKUTSA_TO_GODERDZI_KM,
  BATUMI_TO_AKUTSA_KM,
  VEHICLES,
  WHOLE_HOUSE
} from '@/config/pricing';
import { Breadcrumbs, CtaBand, FaqBlock, InfoGrid, JsonLd, LandingHero, WinterToursList } from './LandingBlocks';
import type { Locale } from '@/i18n/config';

export type LandingNamespace = 'winter' | 'goderdzi' | 'wholeHouse' | 'newYear' | 'partners';

// Every number in the landing texts comes from src/config/pricing.ts via these placeholders.
export const FACTS: Record<string, string | number> = {
  batumiKm: BATUMI_TO_AKUTSA_KM,
  goderdziKm: AKUTSA_TO_GODERDZI_KM,
  maxGuests: WHOLE_HOUSE.maxGuests,
  rooms: WHOLE_HOUSE.guesthouseRooms,
  price: WHOLE_HOUSE.regularPricePerNight,
  newYearPrice: WHOLE_HOUSE.newYearPricePerNight,
  newYearOldPrice: WHOLE_HOUSE.newYearOldPricePerNight,
  wranglerGuests: VEHICLES.wrangler.maxGuests,
  delicaGuests: `${VEHICLES.delica.minGuests}–${VEHICLES.delica.maxGuests}`
};

export const fill = (text: string) => text.replace(/\{(\w+)\}/g, (m, key: string) => String(FACTS[key] ?? m));

interface LandingCopy {
  title: string;
  intro: string;
  sections: { title: string; text: string }[];
  faq?: { q: string; a: string }[];
}

async function copy(locale: Locale, ns: LandingNamespace) {
  const t = await getTranslations({ locale, namespace: ns });
  const raw = (key: string) => (t.has(key) ? t.raw(key) : undefined);
  const sections = (raw('sections') as LandingCopy['sections'] | undefined) ?? [];
  const faq = raw('faq') as LandingCopy['faq'];
  return {
    // raw + fill: the texts use {placeholders} filled from the config, not ICU arguments.
    t: (key: string) => fill(String(t.raw(key))),
    has: (key: string) => t.has(key),
    sections: sections.map((s) => ({ title: fill(s.title), text: fill(s.text) })),
    faq: faq?.map((f) => ({ q: fill(f.q), a: fill(f.a) }))
  };
}

export async function landingMetadata(locale: Locale, ns: LandingNamespace, path: string, image?: string): Promise<Metadata> {
  const { t } = await copy(locale, ns);
  return pageMetadata({
    locale,
    path,
    title: t('metaTitle'),
    description: t('metaDescription'),
    keywords: t('keywords'),
    image,
    absoluteTitle: true
  });
}

// Lodging offer for the whole house; `newYear` = the 25 Dec – 15 Jan (discounted) price.
function lodgingJsonLd(locale: Locale, path: string, name: string, newYear: boolean) {
  const offer = (price: number, description: string, listPrice?: number) => ({
    '@type': 'Offer',
    price,
    priceCurrency: WHOLE_HOUSE.currency,
    description,
    url: `${SITE_URL}/${locale}${path}`,
    priceSpecification: [
      { '@type': 'UnitPriceSpecification', price, priceCurrency: WHOLE_HOUSE.currency, unitText: 'night' },
      ...(listPrice
        ? [{ '@type': 'UnitPriceSpecification', priceType: 'https://schema.org/ListPrice', price: listPrice, priceCurrency: WHOLE_HOUSE.currency, unitText: 'night' }]
        : [])
    ]
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    '@id': `${SITE_URL}/#lodging`,
    name: 'Guest House Akutsa',
    url: SITE_URL,
    address: { '@type': 'PostalAddress', streetAddress: 'Sofel Akutsa', addressLocality: 'Keda', addressRegion: 'Adjara', addressCountry: 'GE' },
    makesOffer: [
      ...(newYear ? [] : [offer(WHOLE_HOUSE.regularPricePerNight, `${name}: up to ${WHOLE_HOUSE.maxGuests} guests, per night`)]),
      offer(
        WHOLE_HOUSE.newYearPricePerNight,
        `${name}: up to ${WHOLE_HOUSE.maxGuests} guests, per night, 25 Dec – 15 Jan (New Year discount)`,
        WHOLE_HOUSE.newYearOldPricePerNight
      )
    ]
  };
}

export default async function LandingPage({
  locale,
  ns,
  path,
  ctaHref,
  secondaryHref,
  showTours = false,
  lodging,
  children
}: {
  locale: Locale;
  ns: LandingNamespace;
  path: string;
  ctaHref: string;
  secondaryHref?: string;
  showTours?: boolean;
  lodging?: 'regular' | 'newYear';
  children?: React.ReactNode;
}) {
  const { t, has, sections, faq } = await copy(locale, ns);
  const tw = await getTranslations({ locale, namespace: 'winterPages' });
  const trail = ns === 'winter' || ns === 'partners' ? [] : [{ path: '/winter', label: tw('winterCrumb') }];

  return (
    <>
      {lodging && <JsonLd data={lodgingJsonLd(locale, path, t('title'), lodging === 'newYear')} />}
      <Breadcrumbs locale={locale} trail={[...trail, { path, label: t('crumb') }]} />
      <LandingHero
        title={t('title')}
        intro={t('intro')}
        primary={{ href: ctaHref, label: t('heroCta') }}
        secondary={secondaryHref && has('heroCta2') ? { href: secondaryHref, label: t('heroCta2') } : undefined}
      />
      {sections.length > 0 && (
        <Section className="!pt-0">
          <InfoGrid items={sections} />
        </Section>
      )}
      {children}
      {showTours && (
        <Section className="bg-white">
          <WinterToursList locale={locale} title={tw('activitiesTitle')} />
        </Section>
      )}
      {faq && faq.length > 0 && (
        <Section>
          <FaqBlock title={tw('faqTitle')} items={faq} />
          <p className="mt-6 text-center">
            <Link href="/house-rules" className="font-semibold text-forest underline underline-offset-4 hover:text-gold-text">
              {tw('houseRulesLink')} →
            </Link>
          </p>
        </Section>
      )}
      {has('ctaTitle') && (
        <Section className="!pt-0">
          <CtaBand title={t('ctaTitle')} text={t('ctaText')} href={ctaHref} label={t('heroCta')} />
        </Section>
      )}
    </>
  );
}
