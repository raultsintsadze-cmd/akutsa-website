'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { clsx } from 'clsx';
import { TELEGRAM_URL, WHATSAPP_URL } from '@/lib/constants';
import { trackEvent } from '@/lib/analytics';
import { MONTHS, type Month, type PriceType } from '@/lib/tours/types';
import {
  PLAN_CHANNEL,
  PLAN_GUEST_NOTE_ABOVE,
  PLAN_LANGUAGE,
  PLAN_STAY,
  PLAN_TRANSPORT,
  PLAN_WHERE,
  type PlanChannel,
  type PlanStay,
  type PlanTransport,
  type PlanWhere
} from '@/lib/plan/options';
import type { Locale } from '@/i18n/config';

export interface PlanTour {
  slug: string;
  name: Record<Locale, string>;
  image: string | null;
  price: number | null;
  priceType: PriceType;
  seasonMonths: Month[];
}

interface PlanState {
  where: PlanWhere[];
  tours: string[];
  other: string;
  startDate: string;
  endDate: string;
  flexible: boolean;
  adults: number;
  children: number;
  transport: PlanTransport[];
  stay: PlanStay;
  nights: number;
  name: string;
  phone: string;
  channel: PlanChannel;
  handle: string;
  language: Locale;
  comments: string;
  website: string;
}

const STEPS = ['where', 'what', 'when', 'who', 'transport', 'contact', 'summary'] as const;

const input =
  'w-full min-h-12 rounded-xl border border-forest/25 bg-white px-4 text-base text-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-gold';
const chip = (on: boolean) =>
  clsx(
    'flex items-center gap-3 min-h-12 rounded-xl border px-4 py-2 text-left text-sm cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold',
    on ? 'border-forest bg-forest text-cream' : 'border-forest/20 bg-white text-forest hover:border-forest/50'
  );

const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

function todayStr() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Tbilisi' });
}

// ?tour=slug, ?stay=whole-house&guests=N, ?dates=newyear
function prefill(params: URLSearchParams, locale: Locale): Partial<PlanState> {
  const out: Partial<PlanState> = { language: locale };
  const tour = params.get('tour');
  if (tour && /^[a-z0-9-]{1,60}$/.test(tour)) out.tours = [tour];
  if (params.get('stay') === 'whole-house') out.stay = 'whole-house';
  const guests = Number(params.get('guests'));
  if (Number.isInteger(guests) && guests >= 1 && guests <= 60) out.adults = guests;
  if (params.get('dates') === 'newyear') {
    const today = todayStr();
    // After 15 Jan the next New Year is this year's; until then it's the current period.
    const year = Number(today.slice(0, 4)) - (today.slice(5) <= '01-15' ? 1 : 0);
    out.startDate = `${year}-12-31`;
    out.endDate = `${year + 1}-01-01`;
    out.flexible = true;
    out.stay = 'whole-house';
  }
  return out;
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const btn = 'w-12 h-12 rounded-full border border-forest/25 bg-white text-xl text-forest disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold';
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl bg-white border border-forest/15 px-4 py-3">
      <span className="font-medium text-forest" id={`stepper-${label}`}>{label}</span>
      <div className="flex items-center gap-3" role="group" aria-labelledby={`stepper-${label}`}>
        <button type="button" className={btn} aria-label={`${label} −`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <output aria-live="polite" className="w-8 text-center text-lg font-semibold text-forest">{value}</output>
        <button type="button" className={btn} aria-label={`${label} +`} disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
    </div>
  );
}

export default function PlanWizard({ tours }: { tours: PlanTour[] }) {
  const t = useTranslations('plan');
  const locale = useLocale() as Locale;
  const params = useSearchParams();
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error' | 'rate'>('idle');
  const [errors, setErrors] = useState<string[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const [s, setS] = useState<PlanState>(() => ({
    where: [],
    tours: [],
    other: '',
    startDate: '',
    endDate: '',
    flexible: false,
    adults: 2,
    children: 0,
    transport: [],
    stay: 'none',
    nights: 1,
    name: '',
    phone: '',
    channel: 'whatsapp',
    handle: '',
    language: locale,
    comments: '',
    website: '',
    ...prefill(new URLSearchParams(params?.toString() ?? ''), locale)
  }));
  const set = <K extends keyof PlanState>(key: K, value: PlanState[K]) => setS((prev) => ({ ...prev, [key]: value }));

  // Move focus to the step title so screen readers announce the new step.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, status]);

  // Activities in season for the chosen month (or this month); pre-selected ones stay visible.
  const month = MONTHS[Number((s.startDate || todayStr()).slice(5, 7)) - 1];
  const seasonal = useMemo(
    () => tours.filter((tour) => !tour.seasonMonths.length || tour.seasonMonths.includes(month) || s.tours.includes(tour.slug)),
    [tours, month, s.tours]
  );

  const guests = s.adults + s.children;
  const priceLabel = (tour: PlanTour) =>
    tour.price === null || tour.priceType === 'on request'
      ? t('priceOnRequest')
      : t(tour.priceType === 'per group' ? 'pricePerGroup' : 'pricePerPerson', { price: tour.price });

  function validate(index: number): string[] {
    const key = STEPS[index];
    const out: string[] = [];
    if (key === 'when' && s.startDate && s.endDate && s.endDate < s.startDate) out.push('endDate');
    if (key === 'contact') {
      if (s.name.trim().length < 2) out.push('name');
      if (!/^\+?[0-9]{7,15}$/.test(s.phone.replace(/[\s().-]/g, ''))) out.push('phone');
    }
    return out;
  }

  function next() {
    const found = validate(step);
    setErrors(found);
    if (found.length) {
      document.getElementById(`plan-${found[0]}`)?.focus();
      return;
    }
    setStep((n) => Math.min(n + 1, STEPS.length - 1));
  }

  async function submit() {
    setStatus('sending');
    try {
      const res = await fetch('/api/plan-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...s,
          nights: s.stay === 'none' ? 0 : s.nights,
          endDate: s.endDate || '',
          locale
        })
      });
      if (res.status === 429) return setStatus('rate');
      if (!res.ok) return setStatus('error');
      trackEvent('plan_request_submitted', {
        locale,
        guests,
        stay: s.stay,
        tours: s.tours.length
      });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  const fieldError = (key: string) =>
    errors.includes(key) ? (
      <p id={`plan-${key}-error`} className="mt-1 text-sm text-red-700">
        {t(`error_${key}`)}
      </p>
    ) : null;
  const describedBy = (key: string) => (errors.includes(key) ? `plan-${key}-error` : undefined);

  if (status === 'done') {
    return (
      <div className="max-w-2xl mx-auto rounded-card bg-white shadow-sm p-6 md:p-10 text-center">
        <h2 ref={headingRef} tabIndex={-1} className="font-serif text-2xl md:text-3xl text-forest font-semibold focus:outline-none">
          {t('thanksTitle')}
        </h2>
        <p className="mt-3 text-forest/80">{t('thanksText')}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-12 rounded-pill bg-[#075E54] text-white px-6 font-semibold">
            WhatsApp
          </a>
          <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-12 rounded-pill bg-[#1A6FA0] text-white px-6 font-semibold">
            Telegram
          </a>
        </div>
      </div>
    );
  }

  const key = STEPS[step];
  const summaryRows: [string, string][] = [
    [t('step_where'), s.where.map((w) => t(`where_${w}`)).join(', ') || '—'],
    [t('step_what'), [...s.tours.map((slug) => tours.find((x) => x.slug === slug)?.name[locale] ?? slug), s.other].filter(Boolean).join(', ') || '—'],
    [
      t('step_when'),
      (s.startDate ? (s.endDate && s.endDate !== s.startDate ? `${s.startDate} — ${s.endDate}` : s.startDate) : '—') +
        (s.flexible ? ` (${t('flexible')})` : '')
    ],
    [t('step_who'), t('guestsSummary', { adults: s.adults, children: s.children })],
    [t('step_transport'), s.transport.map((x) => t(`transport_${x}`)).join(', ') || '—'],
    [t('stayLabel'), t(`stay_${s.stay}`) + (s.stay !== 'none' ? ` · ${t('nightsCount', { count: s.nights })}` : '')],
    [t('step_contact'), `${s.name}, ${s.phone} · ${t(`channel_${s.channel}`)}${s.handle ? ` (${s.handle})` : ''}`]
  ];

  return (
    <form
      className="max-w-2xl mx-auto"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (key === 'summary') submit();
        else next();
      }}
    >
      {/* Progress */}
      <ol className="flex gap-1.5 mb-6" aria-label={t('progressLabel')}>
        {STEPS.map((name, i) => (
          <li key={name} className={clsx('h-1.5 flex-1 rounded-full', i <= step ? 'bg-gold' : 'bg-forest/15')} aria-current={i === step ? 'step' : undefined}>
            <span className="sr-only">{t(`step_${name}`)}</span>
          </li>
        ))}
      </ol>
      <p className="text-sm text-forest/70">{t('stepOf', { step: step + 1, total: STEPS.length })}</p>
      <h2 ref={headingRef} tabIndex={-1} className="mt-1 mb-5 font-serif text-2xl md:text-3xl text-forest font-semibold focus:outline-none">
        {t(`title_${key}`)}
      </h2>

      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={s.website} onChange={(e) => set('website', e.target.value)} />
        </label>
      </div>

      {key === 'where' && (
        <fieldset>
          <legend className="sr-only">{t('title_where')}</legend>
          <div className="grid gap-2.5">
            {PLAN_WHERE.map((w) => (
              <label key={w} className={chip(s.where.includes(w))}>
                <input type="checkbox" className="sr-only" checked={s.where.includes(w)} onChange={() => set('where', toggle(s.where, w))} />
                <span aria-hidden>{s.where.includes(w) ? '✓' : '○'}</span>
                {t(`where_${w}`)}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {key === 'what' && (
        <fieldset>
          <legend className="sr-only">{t('title_what')}</legend>
          {seasonal.length === 0 && <p className="text-forest/70 text-sm mb-3">{t('noActivities')}</p>}
          <div className="grid sm:grid-cols-2 gap-3">
            {seasonal.map((tour) => {
              const on = s.tours.includes(tour.slug);
              return (
                <label key={tour.slug} className={clsx(chip(on), 'p-2 pr-4')}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => set('tours', toggle(s.tours, tour.slug))} />
                  <span className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-forest/10">
                    {tour.image && <Image src={tour.image} alt="" fill sizes="64px" className="object-cover" />}
                  </span>
                  <span className="flex flex-col">
                    <span className="font-semibold">{tour.name[locale]}</span>
                    <span className={clsx('text-xs', on ? 'text-cream/80' : 'text-forest/70')}>{priceLabel(tour)}</span>
                  </span>
                </label>
              );
            })}
          </div>
          <label htmlFor="plan-other" className="block mt-5 mb-1.5 font-medium text-forest">{t('otherLabel')}</label>
          <textarea id="plan-other" rows={3} maxLength={500} className={clsx(input, 'py-3')} value={s.other} onChange={(e) => set('other', e.target.value)} />
        </fieldset>
      )}

      {key === 'when' && (
        <fieldset className="grid gap-4">
          <legend className="sr-only">{t('title_when')}</legend>
          <p className="text-sm text-forest/70">{t('whenHint')}</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="plan-startDate" className="block mb-1.5 font-medium text-forest">{t('startDate')}</label>
              <input id="plan-startDate" type="date" min={todayStr()} className={input} value={s.startDate} onChange={(e) => set('startDate', e.target.value)} />
            </div>
            <div>
              <label htmlFor="plan-endDate" className="block mb-1.5 font-medium text-forest">{t('endDate')}</label>
              <input
                id="plan-endDate"
                type="date"
                min={s.startDate || todayStr()}
                className={input}
                value={s.endDate}
                aria-invalid={errors.includes('endDate') || undefined}
                aria-describedby={describedBy('endDate')}
                onChange={(e) => set('endDate', e.target.value)}
              />
              {fieldError('endDate')}
            </div>
          </div>
          <label className="flex items-center gap-3 min-h-11 text-forest">
            <input type="checkbox" className="w-5 h-5 accent-[rgb(var(--color-forest))]" checked={s.flexible} onChange={(e) => set('flexible', e.target.checked)} />
            {t('flexible')}
          </label>
        </fieldset>
      )}

      {key === 'who' && (
        <fieldset className="grid gap-3">
          <legend className="sr-only">{t('title_who')}</legend>
          <Stepper label={t('adults')} value={s.adults} min={1} max={60} onChange={(n) => set('adults', n)} />
          <Stepper label={t('children')} value={s.children} min={0} max={40} onChange={(n) => set('children', n)} />
          {guests > PLAN_GUEST_NOTE_ABOVE && (
            <p role="status" className="rounded-xl bg-gold/15 text-forest text-sm p-4">{t('bigGroupNote')}</p>
          )}
        </fieldset>
      )}

      {key === 'transport' && (
        <div className="grid gap-6">
          <fieldset>
            <legend className="mb-2 font-medium text-forest">{t('transportLabel')}</legend>
            <div className="grid gap-2.5">
              {PLAN_TRANSPORT.map((x) => (
                <label key={x} className={chip(s.transport.includes(x))}>
                  <input type="checkbox" className="sr-only" checked={s.transport.includes(x)} onChange={() => set('transport', toggle(s.transport, x))} />
                  <span aria-hidden>{s.transport.includes(x) ? '✓' : '○'}</span>
                  <span>
                    {t(`transport_${x}`)}
                    {(x === 'jeep-transfer' || x === 'jeep-wrangler' || x === 'delica') && (
                      <span className="block text-xs opacity-80">{t('priceOnRequest')}</span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-medium text-forest">{t('stayLabel')}</legend>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {PLAN_STAY.map((x) => (
                <label key={x} className={chip(s.stay === x)}>
                  <input type="radio" name="stay" className="sr-only" checked={s.stay === x} onChange={() => set('stay', x)} />
                  {t(`stay_${x}`)}
                </label>
              ))}
            </div>
          </fieldset>
          {s.stay !== 'none' && <Stepper label={t('nights')} value={s.nights} min={1} max={60} onChange={(n) => set('nights', n)} />}
        </div>
      )}

      {key === 'contact' && (
        <div className="grid gap-4">
          <div>
            <label htmlFor="plan-name" className="block mb-1.5 font-medium text-forest">{t('name')} *</label>
            <input id="plan-name" autoComplete="name" required className={input} value={s.name} aria-invalid={errors.includes('name') || undefined} aria-describedby={describedBy('name')} onChange={(e) => set('name', e.target.value)} />
            {fieldError('name')}
          </div>
          <div>
            <label htmlFor="plan-phone" className="block mb-1.5 font-medium text-forest">{t('phone')} *</label>
            <input id="plan-phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="+995 5XX XX XX XX" className={input} value={s.phone} aria-invalid={errors.includes('phone') || undefined} aria-describedby={describedBy('phone')} onChange={(e) => set('phone', e.target.value)} />
            {fieldError('phone')}
          </div>
          <fieldset>
            <legend className="mb-2 font-medium text-forest">{t('channel')}</legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLAN_CHANNEL.map((c) => (
                <label key={c} className={clsx(chip(s.channel === c), 'justify-center')}>
                  <input type="radio" name="channel" className="sr-only" checked={s.channel === c} onChange={() => set('channel', c)} />
                  {t(`channel_${c}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="plan-handle" className="block mb-1.5 font-medium text-forest">{t('handle')}</label>
            <input id="plan-handle" className={input} maxLength={120} value={s.handle} onChange={(e) => set('handle', e.target.value)} />
          </div>
          <div>
            <label htmlFor="plan-language" className="block mb-1.5 font-medium text-forest">{t('language')}</label>
            <select id="plan-language" className={input} value={s.language} onChange={(e) => set('language', e.target.value as Locale)}>
              {PLAN_LANGUAGE.map((l) => (
                <option key={l} value={l}>{t(`language_${l}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="plan-comments" className="block mb-1.5 font-medium text-forest">{t('comments')}</label>
            <textarea id="plan-comments" rows={3} maxLength={1500} className={clsx(input, 'py-3')} value={s.comments} onChange={(e) => set('comments', e.target.value)} />
          </div>
        </div>
      )}

      {key === 'summary' && (
        <dl className="rounded-card bg-white border border-forest/15 divide-y divide-forest/10">
          {summaryRows.map(([label, value]) => (
            <div key={label} className="px-4 py-3 grid sm:grid-cols-3 gap-1">
              <dt className="text-sm text-forest/70">{label}</dt>
              <dd className="sm:col-span-2 text-forest">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {(status === 'error' || status === 'rate') && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 text-red-800 text-sm p-4">
          {t(status === 'rate' ? 'errorRate' : 'errorSend')}
        </p>
      )}

      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <button type="button" onClick={() => { setErrors([]); setStep(step - 1); }} className="min-h-12 px-6 rounded-pill border border-forest/30 text-forest font-semibold">
            {t('back')}
          </button>
        )}
        <button
          type="submit"
          disabled={status === 'sending'}
          className="ml-auto min-h-12 px-7 rounded-pill bg-gold text-ink font-semibold disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2"
        >
          {key === 'summary' ? (status === 'sending' ? t('sending') : t('submit')) : t('next')}
        </button>
      </div>
    </form>
  );
}
