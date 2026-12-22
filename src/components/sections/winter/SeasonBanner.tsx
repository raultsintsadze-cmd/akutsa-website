import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SEASON_BANNER, WHOLE_HOUSE, inSeasonRange } from '@/config/pricing';
import NewYearPrice from './NewYearPrice';
import { todayInTbilisi } from '@/lib/booking/dates';
import type { Locale } from '@/i18n/config';

// Home banner: New Year + Winter from 1 Nov to 15 Jan, Winter only until 31 Mar, nothing otherwise.
// The home page revalidates every 10 minutes, so it switches on time.
export default async function SeasonBanner({ locale }: { locale: Locale }) {
  const today = todayInTbilisi();
  const newYear = inSeasonRange(today, SEASON_BANNER.newYear);
  if (!newYear && !inSeasonRange(today, SEASON_BANNER.winter)) return null;
  const t = await getTranslations({ locale, namespace: 'winterPages' });

  return (
    <section aria-label={t('bannerLabel')} className="container-px py-6 md:py-8 bg-forest text-cream">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <div className="flex-1">
          <h2 className="font-serif text-xl md:text-2xl font-semibold">{t(newYear ? 'bannerNewYearTitle' : 'bannerWinterTitle')}</h2>
          <p className="mt-1 text-cream/80 text-sm md:text-base">
            {newYear ? t('bannerNewYearText', { maxGuests: WHOLE_HOUSE.maxGuests }) : t('bannerWinterText')}
          </p>
          {newYear && (
            <div className="mt-3">
              <NewYearPrice locale={locale} onDark />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          {newYear && (
            <Link href="/new-year" className="inline-flex items-center min-h-11 px-5 rounded-pill bg-gold text-ink font-semibold text-sm">
              {t('bannerNewYearCta')}
            </Link>
          )}
          <Link
            href="/winter"
            className={newYear ? 'inline-flex items-center min-h-11 px-5 rounded-pill border border-cream/60 font-semibold text-sm' : 'inline-flex items-center min-h-11 px-5 rounded-pill bg-gold text-ink font-semibold text-sm'}
          >
            {t('bannerWinterCta')}
          </Link>
        </div>
      </div>
    </section>
  );
}
