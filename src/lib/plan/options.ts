// Option ids for the "Plan your trip" wizard and the partners form. Safe to import from client components.

export const PLAN_WHERE = ['goderdzi', 'akutsa-keda', 'mountain-adjara', 'batumi', 'not-sure'] as const;
export const PLAN_TRANSPORT = ['batumi-pickup', 'airport-pickup', 'own-car', 'jeep-transfer', 'jeep-wrangler', 'delica'] as const;
export const PLAN_STAY = ['none', 'rooms', 'whole-house'] as const;
export const PLAN_CHANNEL = ['telegram', 'whatsapp', 'phone', 'email'] as const;
export const PLAN_LANGUAGE = ['ka', 'en', 'ru'] as const;
export const PARTNER_ROLES = ['yoga', 'retreat', 'blogger', 'photographer', 'agency', 'events', 'other'] as const;

export type PlanWhere = (typeof PLAN_WHERE)[number];
export type PlanTransport = (typeof PLAN_TRANSPORT)[number];
export type PlanStay = (typeof PLAN_STAY)[number];
export type PlanChannel = (typeof PLAN_CHANNEL)[number];
export type PartnerRole = (typeof PARTNER_ROLES)[number];

// Above this many guests the wizard shows a note (the whole house sleeps up to 10, see src/config/pricing.ts).
export const PLAN_GUEST_NOTE_ABOVE = 10;
