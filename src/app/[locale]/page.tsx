import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';
import Section from '@/components/ui/Section';
import SectionHeading from '@/components/ui/SectionHeading';
import FreeBreakfastBadge from '@/components/ui/FreeBreakfastBadge';
import FadeIn from '@/components/ui/FadeIn';
import { Link } from '@/i18n/navigation';
import GuestReviews from '@/components/sections/GuestReviews';
import AttractionCard from '@/components/sections/AttractionCard';
import WeatherCurrencyWidget from '@/components/sections/WeatherCurrencyWidget';
import GalleryCarousel from '@/components/sections/GalleryCarousel';
import HeroParallax from '@/components/sections/HeroParallax';
import StatsCounter from '@/components/sections/StatsCounter';
import RtveliBanner from '@/components/sections/RtveliBanner';
import DesktopOnly from '@/components/ui/DesktopOnly';
import { StayCards, WhyAkutsa, ToursCarousel, ContactMap } from '@/components/sections/home/HomeSections';
import { RtveliPromoStrip } from '@/components/sections/RtveliPromo';
import { isPromoActive } from '@/lib/rtveli-promo';
import SeasonBanner from '@/components/sections/winter/SeasonBanner';

// Re-render at least every 10 minutes so the Rtveli promo strip appears/disappears on time.
export const revalidate = 600;
import {
  GUESTHOUSE_SHARED_IMAGES,


  PICNIC_IMAGES,
  MASTERCLASS_IMAGES,
  PRODUCT_IMAGES,
  NATURE_IMAGES
} from '@/lib/images';
import { SOCIAL_LINKS, GOOGLE_MAPS_URL, SITE_URL, WHATSAPP_URL } from '@/lib/constants';
import type { Locale } from '@/i18n/config';

export async function generateMetadata({
  params: { locale }
}: {
  params: { locale: Locale };
}): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'meta' });
  return pageMetadata({ locale, path: '', title: t('homeTitle'), description: t('homeDescription'), keywords: t('homeKeywords'), absoluteTitle: true });
}

const REAL_REVIEWS = [
  {
    text: 'Удивительное место, захватывающие виды, тишина, гармония... Хозяин Рауль - человек добрейшей души и большого сердца. Такого гостеприимства не встречали никогда в жизни... Настоятельно рекомендуем обязательно бывать в этом замечательном месте.',
    source: 'booking' as const
  },
  {
    text: 'I recently stayed at this place... The location is incredibly peaceful, and the view is truly beautiful. The owner is one of the nicest people I\'ve met—very friendly, welcoming, and kind-hearted... I highly recommend this place to everyone.',
    name: 'Chaudhry Zohaib',
    source: 'google' as const
  },
  {
    text: 'A cozy guesthouse in a beautiful picturesque place almost at the very top of the mountain... The owner is a kind-hearted person with a big heart, we felt at home in the Keda municipality during our entire stay.',
    name: 'Aleksei Bondarev',
    source: 'google' as const
  },
  {
    text: 'Guesthouse Akutsa ადგილი სადაც სიმშვიდე, სისუფთავე და გულთბილი მომსახურება ერთ სივრცეში იყრის თავს! ადგილი ძალიან კომფორტული და მყუდროა, მასპინძელი — ყურადღებიანი და თავაზიანი.',
    name: 'Ramini Diasamidze',
    source: 'google' as const
  },
  {
    text: 'ულამაზესი გარემო, სასწაული ხედები, სტუმართმოყვარე და უზომოდ ყურადღებიანი მასპინძელი. რეკომენდაცია 10/10',
    name: 'ანა ლიპარტია',
    source: 'google' as const
  },
  {
    text: 'We were a group of 8 friends and everything was great! Thanks to Raul for his hospitality. Highly recommended this place. Its definitely worth a visit!',
    source: 'booking' as const
  }
] as const;

export default function HomePage({ params: { locale } }: { params: { locale: Locale } }) {
  const t = useTranslations('home');
  const tAttr = useTranslations('attractions');
  const tMeta = useTranslations('meta');
  const tExp = useTranslations('experiences');
  const tStats = useTranslations('stats');
  const tNav = useTranslations('nav');

  const jsonLd = {
    '@context': 'https://schema.org',
    // Lodging plus local tours: one entity, several types.
    '@type': ['Hotel', 'LocalBusiness', 'TravelAgency'],
    // Referenced as `publisher` by blog posts' BlogPosting schema.
    '@id': `${SITE_URL}/#lodging`,
    url: SITE_URL,
    name: tMeta('siteName'),
    description: tMeta('homeDescription'),
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sofel Akutsa',
      addressLocality: 'Keda',
      addressRegion: 'Adjara',
      addressCountry: 'GE'
    },
    image: GUESTHOUSE_SHARED_IMAGES.terrace,
    priceRange: '90-150 GEL',
    areaServed: ['Adjara', 'Keda', 'Khulo', 'Goderdzi', 'Batumi'].map((name) => ({ '@type': 'Place', name }))
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero with parallax */}
      <HeroParallax src={GUESTHOUSE_SHARED_IMAGES.terrace} alt="Guest House Akutsa" video="/videos/hero.mp4" poster="/videos/hero-poster.jpg">
        <FadeIn>
          <h1 className="font-serif font-semibold leading-[1.12] text-[clamp(1.75rem,7.4vw,3.75rem)] text-balance">
            {t('heroTitle')}
          </h1>
          <p className="mt-4 md:mt-6 text-base md:text-lg text-cream/90">
            <span className="md:hidden">{t('heroSubtitleShort')}</span>
            <span className="hidden md:inline">{t('heroSubtitle')}</span>
          </p>
          <div className="mt-6 md:mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/book"
              className="inline-flex items-center justify-center min-h-12 px-7 rounded-pill bg-gold text-ink font-semibold hover:bg-gold/90 transition-colors"
            >
              {t('ctaBook')}
            </Link>
            <Link
              href="/plan"
              className="inline-flex items-center justify-center min-h-12 px-7 rounded-pill bg-cream text-forest font-semibold hover:bg-cream/90 transition-colors"
            >
              {tNav('planTrip')}
            </Link>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center min-h-12 px-7 rounded-pill border border-cream/60 text-cream font-semibold hover:bg-cream/10 transition-colors"
            >
              WhatsApp
            </a>
          </div>
          <div className="mt-5 flex justify-center">
            <FreeBreakfastBadge onDark />
          </div>
        </FadeIn>
      </HeroParallax>

      <SeasonBanner locale={locale} />

      <DesktopOnly>
        <WeatherCurrencyWidget locale={locale} />
      </DesktopOnly>

      {/* Stays: swipe row on phones */}
      <Section className="bg-white">
        <SectionHeading title={t('stayOptionsTitle')} subtitle={t('stayOptionsSubtitle')} />
        <StayCards />
      </Section>

      <Section>
        <WhyAkutsa />
      </Section>

      <Section className="bg-white">
        <ToursCarousel locale={locale} />
      </Section>

      {/* Current promo */}
      {isPromoActive() ? <RtveliPromoStrip locale={locale} /> : <RtveliBanner />}

      {/* Reviews */}
      <Section className="bg-white">
        <SectionHeading title={t('reviewsTitle')} />
        <GuestReviews
          reviews={REAL_REVIEWS}
          seeAllLabel={t('reviewsSeeAll')}
          bookingUrl={SOCIAL_LINKS.booking}
          googleUrl={GOOGLE_MAPS_URL}
        />
      </Section>


      {/* Desktop extras (the phone layout stays short and focused) */}
      <div className="hidden md:block">
      {/* Intro */}
      <Section>
        <FadeIn>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl text-forest font-semibold">
              {t('introTitle')}
            </h2>
            <p className="mt-5 text-forest/80 leading-relaxed">{t('introText')}</p>
            <ul className="mt-5 space-y-2 text-left inline-block">
              <li className="flex items-start gap-2 text-forest/80">
                <span className="text-gold mt-0.5">&#10003;</span>
                {t('introProperty1')}
              </li>
              <li className="flex items-start gap-2 text-forest/80">
                <span className="text-gold mt-0.5">&#10003;</span>
                {t('introProperty2')}
              </li>
              <li className="flex items-start gap-2 text-forest/80">
                <span className="text-gold mt-0.5">&#10003;</span>
                {t('introProperty3')}
              </li>
            </ul>
            <p className="mt-5 text-forest/80 leading-relaxed">{t('introClosing')}</p>
          </div>
        </FadeIn>
      </Section>

      {/* Experiences & Local Products preview */}
      <Section className="bg-white">
        <SectionHeading title={tExp('sectionTitle')} subtitle={tExp('sectionSubtitle')} />
        <div className="grid md:grid-cols-3 gap-8">
          <FadeIn>
            <Link
              href="/services#picnic"
              className="group block bg-cream rounded-2xl overflow-hidden shadow-sm h-full hover:shadow-md transition-shadow"
            >
              <div className="relative h-48">
                <Image
                  src={PICNIC_IMAGES[0]}
                  alt={tExp('picnicTitle')}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl text-forest font-semibold">
                  {tExp('picnicTitle')}
                </h3>
                <p className="mt-3 text-forest/70 text-sm leading-relaxed">{tExp('picnicDesc')}</p>
                <p className="mt-4 text-gold font-medium text-sm">{tExp('picnicPrice')}</p>
              </div>
            </Link>
          </FadeIn>
          <FadeIn delay={0.1}>
            <Link
              href="/services#masterclasses"
              className="group block bg-cream rounded-2xl overflow-hidden shadow-sm h-full hover:shadow-md transition-shadow"
            >
              <div className="relative h-48">
                <Image
                  src={MASTERCLASS_IMAGES[0]}
                  alt={tExp('masterclassesTitle')}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl text-forest font-semibold">
                  {tExp('masterclassesTitle')}
                </h3>
                <p className="mt-3 text-forest/70 text-sm leading-relaxed">
                  {tExp('masterclassesSubtitle')}
                </p>
                <p className="mt-4 text-gold font-medium text-sm">
                  {tExp('beekeepingPrice')} &middot; {tExp('culinaryPrice')}
                </p>
              </div>
            </Link>
          </FadeIn>
          <FadeIn delay={0.2}>
            <Link
              href="/services#products"
              className="group block bg-cream rounded-2xl overflow-hidden shadow-sm h-full hover:shadow-md transition-shadow"
            >
              <div className="relative h-48">
                <Image
                  src={PRODUCT_IMAGES[0]}
                  alt={tExp('productsTitle')}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-xl text-forest font-semibold">
                  {tExp('productsTitle')}
                </h3>
                <p className="mt-3 text-forest/70 text-sm leading-relaxed">
                  {tExp('productsSubtitle')}
                </p>
                <p className="mt-4 text-gold font-medium text-sm">
                  {tExp('honeyName')} &middot; {tExp('wineName')} &middot; {tExp('chachaName')} &middot;{' '}
                  {tExp('fruitName')}
                </p>
              </div>
            </Link>
          </FadeIn>
        </div>
      </Section>

      {/* Attractions teaser */}
      <Section>
        <SectionHeading title={t('attractionsTitle')} subtitle={t('attractionsSubtitle')} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AttractionCard
            images={['/images/attractions/makhuntseti1.jpg']}
            name={tAttr('item2Name')}
            description={tAttr('item2Desc')}
            distance={tAttr('item2Distance')}
            mapsQuery="Makhuntseti Waterfall, Keda, Adjara, Georgia"
          />
          <AttractionCard
            images={['/images/attractions/eklesia1.jpg']}
            name={tAttr('item5Name')}
            description={tAttr('item5Desc')}
            distance={tAttr('item5Distance')}
            mapsQuery="Zvari St. George Church, Keda, Adjara, Georgia"
            delay={0.1}
          />
          <AttractionCard
            images={['/images/attractions/qarxana1.jpg']}
            name={tAttr('item8Name')}
            description={tAttr('item8Desc')}
            distance={tAttr('item8Distance')}
            mapsQuery="Keda Winery, Keda, Adjara, Georgia"
            delay={0.2}
          />
          <AttractionCard
            images={['/images/attractions/parki1.jpg']}
            name={tAttr('item9Name')}
            description={tAttr('item9Desc')}
            distance={tAttr('item9Distance')}
            mapsQuery="Khalvashi Park, Keda, Adjara, Georgia"
            delay={0.3}
          />
        </div>
      </Section>

      {/* Gallery carousel */}
      <Section>
        <SectionHeading title={t('instagramTitle')} />
        <GalleryCarousel images={NATURE_IMAGES} alt={t('instagramTitle')} />
        <div className="text-center mt-8">
          <a
            href={SOCIAL_LINKS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold font-medium text-sm hover:text-forest transition-colors"
          >
            {t('instagramTitle')} &rarr;
          </a>
        </div>
      </Section>

      {/* Stats */}
      <Section className="bg-forest text-cream">
        <FadeIn>
          <StatsCounter
            stats={[
              { value: 60, suffix: '+', label: tStats('guestsLabel') },
              { value: 10, suffix: '+', label: tStats('locationsLabel') },
              { value: 3, suffix: '', label: tStats('accommodationsLabel') },
              { value: 1, suffix: '', label: tStats('batumLabel') }
            ]}
          />
        </FadeIn>
      </Section>

      </div>

      {/* Map + contact */}
      <Section className="bg-forest text-cream">
        <ContactMap />
      </Section>

    </>
  );
}
