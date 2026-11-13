import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SITE_URL } from '@/lib/constants';
import { getTours } from '@/lib/tours/catalog';
import { jsonLdScript, touristTrip } from '@/lib/tours/jsonld';
import { WINTER_TOUR_SLUGS } from '@/config/pricing';
import FaqAccordion from '@/components/sections/FaqAccordion';
import type { Locale } from '@/i18n/config';
import type { Tour } from '@/lib/tours/types';

export const JsonLd = ({ data }: { data: unknown }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(data) }} />
);

// Visible breadcrumbs + BreadcrumbList JSON-LD. `trail` excludes Home.
export async function Breadcrumbs({ locale, trail }: { locale: Locale; trail: { path: string; label: string }[] }) {
  const tNav = await getTranslations({ locale, namespace: 'nav' });
  const items = [{ path: '', label: tNav('home') }, ...trail];
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item.label,
            item: `${SITE_URL}/${locale}${item.path}`
          }))
        }}
      />
      <nav aria-label="Breadcrumb" className="container-px pt-4 max-w-7xl mx-auto text-sm text-forest/75">
        <ol className="flex flex-wrap gap-1.5">
          {items.map((item, i) => (
            <li key={item.path} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>›</span>}
              {i === items.length - 1 ? (
                <span aria-current="page" className="text-forest">{item.label}</span>
              ) : (
                <Link href={item.path || '/'} className="hover:text-forest underline-offset-2 hover:underline">{item.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

// Page hero: H1, intro and up to two CTAs on a forest band (no image: keeps LCP text-only).
export function LandingHero({
  title,
  intro,
  primary,
  secondary
}: {
  title: string;
  intro: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}) {
  return (
    <section className="container-px pt-6 pb-10 md:pt-10 md:pb-14">
      <div className="max-w-4xl mx-auto rounded-card bg-forest text-cream p-6 md:p-12 text-center">
        <h1 className="font-serif font-semibold text-[clamp(1.6rem,6vw,2.75rem)] leading-tight text-balance">{title}</h1>
        <p className="mt-4 text-cream/85 md:text-lg leading-relaxed">{intro}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={primary.href} className="inline-flex items-center min-h-12 px-7 rounded-pill bg-gold text-ink font-semibold hover:bg-gold/90">
            {primary.label}
          </Link>
          {secondary && (
            <Link href={secondary.href} className="inline-flex items-center min-h-12 px-7 rounded-pill border border-cream/60 font-semibold hover:bg-cream/10">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

// Text blocks: [{ title, text }] in a responsive grid.
export function InfoGrid({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="grid md:grid-cols-2 gap-4 md:gap-6 max-w-5xl mx-auto">
      {items.map((item) => (
        <article key={item.title} className="rounded-card bg-white shadow-sm p-6">
          <h2 className="font-serif text-xl text-forest font-semibold">{item.title}</h2>
          <p className="mt-2 text-forest/80 leading-relaxed">{item.text}</p>
        </article>
      ))}
    </div>
  );
}

// Winter activities from Notion (Season months Dec–Mar); every price is "on request".
export async function winterTours(): Promise<Tour[]> {
  const tours = await getTours();
  const listed = tours.filter((tour) => (WINTER_TOUR_SLUGS as readonly string[]).includes(tour.slug));
  return listed.length
    ? listed
    : tours.filter((tour) => tour.seasonMonths.some((m) => ['Dec', 'Jan', 'Feb', 'Mar'].includes(m)));
}

export async function WinterToursList({ locale, title }: { locale: Locale; title: string }) {
  const [tours, t] = await Promise.all([winterTours(), getTranslations({ locale, namespace: 'winterPages' })]);
  if (!tours.length) return null;
  return (
    <div className="max-w-5xl mx-auto">
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': tours.map((tour) => touristTrip(tour, locale)) }} />
      <h2 className="font-serif text-2xl md:text-3xl text-forest font-semibold text-center mb-6">{title}</h2>
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tours.map((tour) => (
          <li key={tour.slug} className="rounded-card bg-white shadow-sm overflow-hidden flex flex-col">
            {/* Duplicate of the title link: hidden from keyboard and screen readers. */}
            <Link href={`/tours/${tour.slug}`} tabIndex={-1} aria-hidden className="relative block h-40 bg-forest/10">
              {tour.image && <Image src={tour.image} alt={tour.name[locale]} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover" />}
            </Link>
            <div className="p-5 flex flex-col flex-1">
              <h3 className="font-serif text-lg text-forest font-semibold">
                <Link href={`/tours/${tour.slug}`} className="hover:text-gold-text">{tour.name[locale]}</Link>
              </h3>
              {tour.description[locale] && <p className="mt-1 text-sm text-forest/75 flex-1">{tour.description[locale]}</p>}
              <p className="mt-3 text-sm font-semibold text-gold-text">{t('priceOnRequest')}</p>
              <Link href={{ pathname: '/plan', query: { tour: tour.slug } }} className="mt-3 text-sm font-semibold text-forest underline">
                {t('addToPlan')}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// FAQ accordion + FAQPage JSON-LD.
export function FaqBlock({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <div>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a }
          }))
        }}
      />
      <h2 className="font-serif text-2xl md:text-3xl text-forest font-semibold text-center mb-4">{title}</h2>
      <FaqAccordion items={items} />
    </div>
  );
}

// Closing call-to-action band.
export function CtaBand({ title, text, href, label }: { title: string; text: string; href: string; label: string }) {
  return (
    <div className="max-w-4xl mx-auto rounded-card bg-gold/15 p-6 md:p-10 text-center">
      <h2 className="font-serif text-2xl text-forest font-semibold">{title}</h2>
      <p className="mt-2 text-forest/80">{text}</p>
      <Link href={href} className="mt-5 inline-flex items-center min-h-12 px-7 rounded-pill bg-forest text-cream font-semibold hover:bg-forest/90">
        {label}
      </Link>
    </div>
  );
}
