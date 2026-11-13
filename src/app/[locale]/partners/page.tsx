import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Section from '@/components/ui/Section';
import PartnerForm from '@/components/sections/plan/PartnerForm';
import LandingPage, { landingMetadata } from '@/components/sections/winter/LandingPage';
import type { Locale } from '@/i18n/config';

export function generateMetadata({ params: { locale } }: { params: { locale: Locale } }): Promise<Metadata> {
  return landingMetadata(locale, 'partners', '/partners');
}

export default async function PartnersPage({ params: { locale } }: { params: { locale: Locale } }) {
  const t = await getTranslations({ locale, namespace: 'partners' });
  const offers = t.raw('offers') as string[];
  const lookingFor = t.raw('lookingFor') as string[];

  return (
    <LandingPage locale={locale} ns="partners" path="/partners" ctaHref="/partners#partner-form">
      <Section className="!pt-0">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-4 md:gap-6">
          {[
            { title: t('lookingForTitle'), items: lookingFor },
            { title: t('offersTitle'), items: offers }
          ].map((block) => (
            <div key={block.title} className="rounded-card bg-white shadow-sm p-6">
              <h2 className="font-serif text-xl text-forest font-semibold">{block.title}</h2>
              <ul className="mt-3 grid gap-1.5 text-forest/80">
                {block.items.map((item) => (
                  <li key={item} className="flex gap-2"><span aria-hidden className="text-gold-text">✓</span>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>
      <Section id="partner-form" className="!pt-0 scroll-mt-24">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-serif text-2xl md:text-3xl text-forest font-semibold text-center mb-6">{t('formTitle')}</h2>
          <PartnerForm />
        </div>
      </Section>
    </LandingPage>
  );
}
