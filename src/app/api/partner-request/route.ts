import { NextResponse } from 'next/server';
import { z } from 'zod';
import { OWNER_CHAT_ID, telegram } from '@/lib/booking/telegram';
import { clientIp, rateLimited } from '@/lib/rateLimit';
import { PARTNER_ROLES } from '@/lib/plan/options';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  role: z.enum(PARTNER_ROLES),
  idea: z.string().trim().min(5).max(2000),
  contact: z.string().trim().min(3).max(160),
  locale: z.enum(['ka', 'en', 'ru']),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().max(200).optional()
});

const ROLE_KA: Record<z.infer<typeof schema>['role'], string> = {
  yoga: 'იოგის მასწავლებელი',
  retreat: 'რიტრიტის ორგანიზატორი',
  blogger: 'ბლოგერი / კონტენტის შემქმნელი',
  photographer: 'ფოტოგრაფი',
  agency: 'ტუროპერატორი / სააგენტო',
  events: 'ღონისძიებების ორგანიზატორი',
  other: 'სხვა'
};

// POST /api/partner-request: the /partners form. Sent to the owner's Telegram chat only.
export async function POST(req: Request) {
  if (rateLimited(`partner:${clientIp(req)}`, 5, 60 * 60_000)) {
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

  const text = [
    '🤝 ახალი მოთხოვნა: თანამშრომლობა (/partners)',
    '',
    `👤 სახელი: ${input.name}`,
    `🏷 ვინ არის: ${ROLE_KA[input.role]}`,
    `📞 კონტაქტი: ${input.contact}`,
    `🌐 გვერდის ენა: ${input.locale}`,
    '',
    `💡 იდეა: ${input.idea}`
  ].join('\n');

  const sent = await telegram('sendMessage', { chat_id: OWNER_CHAT_ID, text });
  if (!sent) return NextResponse.json({ error: 'server' }, { status: 502 });
  return NextResponse.json({ ok: true });
}
