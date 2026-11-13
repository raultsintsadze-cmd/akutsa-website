import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Section from '@/components/ui/Section';
import SectionHeading from '@/components/ui/SectionHeading';
import PlanWizard, { type PlanTour } from '@/components/sections/plan/PlanWizard';
import { Breadcrumbs } from '@/components/sections/winter/LandingBlocks';
import { pageMetadata } from '@/lib/seo';
import { getTours } from '@/lib/tours/catalog';
import type { Locale } from '@/i18n/config';

export const revalidate = 1800;

export async function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'plan' });
  return pageMetadata({ locale, path: '/plan', title: t('metaTitle'), description: t('metaDescription'), keywords: t('keywords'), absoluteTitle: true });
}

export default async function PlanPage({ params: { locale } }: { params: { locale: Locale } }) {
  const [t, all] = await Promise.all([getTranslations({ locale, namespace: 'plan' }), getTours()]);
  const tours: PlanTour[] = all.map(({ slug, name, image, price, priceType, seasonMonths }) => ({
    slug,
    name,
    image,
    price,
    priceType,
    seasonMonths
  }));

  return (
    <>
      <Breadcrumbs locale={locale} trail={[{ path: '/plan', label: t('crumb') }]} />
      <Section className="!pt-6">
        <SectionHeading as="h1" title={t('title')} subtitle={t('subtitle')} />
        {/* useSearchParams (pre-fill) needs a Suspense boundary to keep the page static. */}
        <Suspense fallback={<div className="min-h-[24rem]" />}>
          <PlanWizard tours={tours} />
        </Suspense>
      </Section>
    </>
  );
}
