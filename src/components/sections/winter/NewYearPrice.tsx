import { getTranslations } from 'next-intl/server';
import { clsx } from 'clsx';
import { WHOLE_HOUSE } from '@/config/pricing';
import type { Locale } from '@/i18n/config';

// New Year discount: badge, old price crossed out, then the new price (all from the config).
export default async function NewYearPrice({ locale, onDark = false }: { locale: Locale; onDark?: boolean }) {
  const t = await getTranslations({ locale, namespace: 'winterPages' });
  const { currency, newYearOldPricePerNight: oldPrice, newYearPricePerNight: price } = WHOLE_HOUSE;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <span className="rounded-pill bg-gold text-ink px-3 py-1 text-xs font-semibold">{t('newYearDiscount')}</span>
      <del className={clsx('text-lg', onDark ? 'text-cream/70' : 'text-forest/60')}>
        <span className="sr-only">{t('oldPrice')}: </span>
        {oldPrice} {currency}
      </del>
      <ins className={clsx('no-underline text-2xl font-semibold', onDark ? 'text-gold' : 'text-gold-text')}>
        <span className="sr-only">{t('newPrice')}: </span>
        {price} {currency}
      </ins>
      <span className={clsx('text-sm', onDark ? 'text-cream/75' : 'text-forest/70')}>/ {t('perNight')}</span>
    </div>
  );
}
