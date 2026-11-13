import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDateStr } from '@/lib/booking/dates';
import { OWNER_CHAT_ID, telegram } from '@/lib/booking/telegram';
import { clientIp, rateLimited } from '@/lib/rateLimit';
import { getTourCatalog } from '@/lib/tours/catalog';
import { PLAN_CHANNEL, PLAN_LANGUAGE, PLAN_STAY, PLAN_TRANSPORT, PLAN_WHERE } from '@/lib/plan/options';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const optDate = z.union([z.literal(''), z.string().refine(isDateStr)]).optional();

const schema = z.object({
  where: z.array(z.enum(PLAN_WHERE)).max(PLAN_WHERE.length),
  tours: z.array(z.string().regex(/^[a-z0-9-]{1,60}$/)).max(30),
  other: z.string().trim().max(500).optional(),
  startDate: optDate,
  endDate: optDate,
  flexible: z.boolean(),
  adults: z.number().int().min(1).max(60),
  children: z.number().int().min(0).max(40),
  transport: z.array(z.enum(PLAN_TRANSPORT)).max(PLAN_TRANSPORT.length),
  stay: z.enum(PLAN_STAY),
  nights: z.number().int().min(0).max(60),
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .transform((v) => v.replace(/[\s().-]/g, ''))
    .pipe(z.string().regex(/^\+?[0-9]{7,15}$/)),
  channel: z.enum(PLAN_CHANNEL),
  handle: z.string().trim().max(120).optional(),
  language: z.enum(PLAN_LANGUAGE),
  comments: z.string().trim().max(1500).optional(),
  locale: z.enum(['ka', 'en', 'ru']),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(200).optional()
});

type PlanInput = z.infer<typeof schema>;

const WHERE_KA: Record<PlanInput['where'][number], string> = {
  goderdzi: 'გოდერძის სამთო-სათხილამურო კურორტი',
  'akutsa-keda': 'აკუცა და ქედის მხარე',
  'mountain-adjara': 'მთიანი აჭარა (ხულო, შუახევი)',
  batumi: 'ბათუმიდან აყვანა / ერთდღიანი ტური',
  'not-sure': 'ჯერ არ ვიცი'
};
const TRANSPORT_KA: Record<PlanInput['transport'][number], string> = {
  'batumi-pickup': 'აყვანა ბათუმიდან',
  'airport-pickup': 'აყვანა ქუთაისის/თბილისის აეროპორტიდან',
  'own-car': 'საკუთარი მანქანა',
  'jeep-transfer': 'ჯიპ-ტრანსფერი აკუცადან (ზამთარი)',
  'jeep-wrangler': 'Jeep Wrangler (4-მდე)',
  delica: 'Mitsubishi Delica (6–7)'
};
const STAY_KA: Record<PlanInput['stay'], string> = { none: 'არ სჭირდება', rooms: 'ოთახები', 'whole-house': 'მთლიანი სახლი' };
const CHANNEL_KA: Record<PlanInput['channel'], string> = { telegram: 'Telegram', whatsapp: 'WhatsApp', phone: 'ტელეფონი', email: 'ელფოსტა' };
const LANG_KA: Record<PlanInput['language'], string> = { ka: 'ქართული', en: 'ინგლისური', ru: 'რუსული' };

function message(input: PlanInput, tourNames: string[]): string {
  const dates = input.startDate
    ? input.endDate && input.endDate !== input.startDate
      ? `${input.startDate} — ${input.endDate}`
      : input.startDate
    : 'არ არის მითითებული';
  const lines = [
    '🗺 ახალი მოთხოვნა: ტურის დაგეგმვა (/plan)',
    '',
    `👤 სახელი: ${input.name}`,
    `📞 ტელეფონი: ${input.phone}`,
    `💬 სასურველი არხი: ${CHANNEL_KA[input.channel]}${input.handle ? ` (${input.handle})` : ''}`,
    `🗣 კომუნიკაციის ენა: ${LANG_KA[input.language]}`,
    `🌐 გვერდის ენა: ${input.locale}`,
    '',
    `📍 სად: ${input.where.length ? input.where.map((w) => WHERE_KA[w]).join(', ') : '—'}`,
    `🎿 აქტივობები: ${tourNames.length ? tourNames.join(', ') : '—'}`,
    ...(input.other ? [`✏️ სხვა: ${input.other}`] : []),
    `📅 თარიღები: ${dates}${input.flexible ? ' (მოქნილი)' : ''}`,
    `👥 სტუმრები: ${input.adults} უფროსი, ${input.children} ბავშვი`,
    `🚙 ტრანსპორტი: ${input.transport.length ? input.transport.map((x) => TRANSPORT_KA[x]).join(', ') : '—'}`,
    `🏡 განთავსება: ${STAY_KA[input.stay]}${input.stay !== 'none' && input.nights ? `, ${input.nights} ღამე` : ''}`,
    ...(input.comments ? ['', `📝 კომენტარი: ${input.comments}`] : [])
  ];
  return lines.join('\n');
}

// POST /api/plan-request: the trip-planner wizard. Sent to the owner's Telegram chat only.
export async function POST(req: Request) {
  if (rateLimited(`plan:${clientIp(req)}`, 5, 60 * 60_000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'invalid', fields: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] },
      { status: 400 }
    );
  }
  const input = parsed.data;
  if (input.website) return NextResponse.json({ ok: true });

  const catalog = await getTourCatalog();
  const tourNames = input.tours.map((slug) => catalog.get(slug)?.name.ka ?? slug);

  const sent = await telegram('sendMessage', { chat_id: OWNER_CHAT_ID, text: message(input, tourNames) });
  if (!sent) return NextResponse.json({ error: 'server' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
