'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { Tour } from '@/lib/tours/types';
import { MONTHS } from '@/lib/tours/types';
import type { DateStr } from '@/lib/booking/dates';
import { isInSeason } from '@/lib/tours/schedule';

// Fixed tables, not Intl: browsers ship different ICU data than Node (Chrome has no
// Georgian month names), so Intl output differed between server and client → hydration error.
const MONTH_SHORT: Record<string, string[]> = {
  ka: ['იან', 'თებ', 'მარ', 'აპრ', 'მაი', 'ივნ', 'ივლ', 'აგვ', 'სექ', 'ოქტ', 'ნოე', 'დეკ'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ru: ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'],
};

export function monthNames(tour: Tour, locale: string): string {
  const names = MONTH_SHORT[locale] ?? MONTH_SHORT.en;
  return tour.seasonMonths.map((m) => names[MONTHS.indexOf(m)]).join(', ');
}

export function usePriceLabel() {
  const t = useTranslations('tours');
  return (tour: Tour) => {
    if (tour.priceType === 'on request' || tour.price === null) return t('onRequest');
    if (tour.priceType === 'per group')
      return tour.maxPeople ? t('perGroup', { price: tour.price, max: tour.maxPeople }) : t('perGroupNoMax', { price: tour.price });
    return t('perPerson', { price: tour.price });
  };
}

export function useDurationLabel() {
  const t = useTranslations('tours');
  return (tour: Tour) =>
    tour.dayType === 'Full day'
      ? t('durationFullDay')
      : tour.durationHours
        ? t('durationHours', { hours: tour.durationHours })
        : t('durationApprox');
}

// Badges + price line used on cards and detail pages.
// `today` comes from the server so the in/out-of-season badge matches the server HTML.
export default function TourFacts({ tour, today }: { tour: Tour; today: DateStr }) {
  const t = useTranslations('tours');
  const locale = useLocale();
  const price = usePriceLabel()(tour);
  const duration = useDurationLabel()(tour);
  const inSeasonNow = isInSeason(tour, today);
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {tour.dayType === 'Full day' && (
        <span className="rounded-full bg-forest text-cream px-2.5 py-1 font-semibold">{t('fullDay')}</span>
      )}
      <span className="rounded-full bg-forest/5 text-forest/80 px-2.5 py-1">⏱ {duration}</span>
      <span className="rounded-full bg-gold/15 text-forest px-2.5 py-1 font-semibold">{price}</span>
      {tour.seasonMonths.length > 0 && (
        <span className={`rounded-full px-2.5 py-1 ${inSeasonNow ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800'}`}>
          {inSeasonNow ? t('seasonOnly', { months: monthNames(tour, locale) }) : t('outOfSeason', { months: monthNames(tour, locale) })}
        </span>
      )}
    </div>
  );
}
