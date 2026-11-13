'use client';

import { useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { clsx } from 'clsx';
import { trackEvent } from '@/lib/analytics';
import { PARTNER_ROLES, type PartnerRole } from '@/lib/plan/options';

const input =
  'w-full min-h-12 rounded-xl border border-forest/25 bg-white px-4 text-base text-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-gold';

export default function PartnerForm() {
  const t = useTranslations('partners');
  const locale = useLocale();
  const [form, setForm] = useState({ name: '', role: 'yoga' as PartnerRole, idea: '', contact: '', website: '' });
  const [errors, setErrors] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error' | 'rate'>('idle');
  const doneRef = useRef<HTMLParagraphElement>(null);
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = [
      form.name.trim().length < 2 && 'name',
      form.idea.trim().length < 5 && 'idea',
      form.contact.trim().length < 3 && 'contact'
    ].filter(Boolean) as string[];
    setErrors(found);
    if (found.length) {
      document.getElementById(`partner-${found[0]}`)?.focus();
      return;
    }
    setStatus('sending');
    try {
      const res = await fetch('/api/partner-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, locale })
      });
      if (res.status === 429) return setStatus('rate');
      if (!res.ok) return setStatus('error');
      trackEvent('partner_request_submitted', { locale, role: form.role });
      setStatus('done');
      setTimeout(() => doneRef.current?.focus(), 0);
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <p ref={doneRef} tabIndex={-1} role="status" className="rounded-card bg-white p-6 text-center text-forest font-medium focus:outline-none">
        {t('thanks')}
      </p>
    );
  }

  const err = (key: string) =>
    errors.includes(key) ? <p id={`partner-${key}-error`} className="mt-1 text-sm text-red-700">{t(`error_${key}`)}</p> : null;
  const field = (key: 'name' | 'idea' | 'contact') => ({
    id: `partner-${key}`,
    value: form[key],
    required: true,
    'aria-invalid': errors.includes(key) || undefined,
    'aria-describedby': errors.includes(key) ? `partner-${key}-error` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value)
  });

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 rounded-card bg-white shadow-sm p-5 md:p-8">
      <div aria-hidden className="absolute -left-[9999px] w-px h-px overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} />
        </label>
      </div>
      <div>
        <label htmlFor="partner-name" className="block mb-1.5 font-medium text-forest">{t('name')} *</label>
        <input {...field('name')} autoComplete="name" maxLength={80} className={input} />
        {err('name')}
      </div>
      <div>
        <label htmlFor="partner-role" className="block mb-1.5 font-medium text-forest">{t('role')}</label>
        <select id="partner-role" className={input} value={form.role} onChange={(e) => set('role', e.target.value)}>
          {PARTNER_ROLES.map((r) => (
            <option key={r} value={r}>{t(`role_${r}`)}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="partner-idea" className="block mb-1.5 font-medium text-forest">{t('idea')} *</label>
        <textarea {...field('idea')} rows={4} maxLength={2000} className={clsx(input, 'py-3')} />
        {err('idea')}
      </div>
      <div>
        <label htmlFor="partner-contact" className="block mb-1.5 font-medium text-forest">{t('contact')} *</label>
        <input {...field('contact')} maxLength={160} placeholder={t('contactPlaceholder')} className={input} />
        {err('contact')}
      </div>
      {(status === 'error' || status === 'rate') && (
        <p role="alert" className="rounded-xl bg-red-50 text-red-800 text-sm p-4">{t(status === 'rate' ? 'errorRate' : 'errorSend')}</p>
      )}
      <button type="submit" disabled={status === 'sending'} className="min-h-12 px-7 rounded-pill bg-gold text-ink font-semibold disabled:opacity-60 justify-self-start focus:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2">
        {status === 'sending' ? t('sending') : t('submit')}
      </button>
    </form>
  );
}
