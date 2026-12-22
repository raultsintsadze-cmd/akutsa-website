// Confirmed facts for the winter / whole-house / New Year pages and the trip planner.
// Every number shown on those pages comes from here. Never add travel times, only distances.

export const BATUMI_TO_AKUTSA_KM = 40;
export const AKUTSA_TO_GODERDZI_KM = 50;

// Whole house = 4 guest house rooms + cottage + terrace.
export const WHOLE_HOUSE = {
  maxGuests: 10,
  guesthouseRooms: 4,
  currency: 'GEL',
  // Per night.
  regularPricePerNight: 500,
  // New Year discount: shown as the old price crossed out, then the new one.
  newYearPricePerNight: 600,
  newYearOldPricePerNight: 800,
  // The New Year feast (supra) is not included.
  supraIncluded: false
} as const;

// New Year period, inclusive (month-day, crosses the year boundary).
export const NEW_YEAR_PERIOD = { from: '12-25', to: '01-15' } as const;

// Winter: guests are brought up by our own 4x4 jeeps. Extra service, price on request.
export const JEEP_TRANSFER = { priceOnRequest: true } as const;

export const VEHICLES = {
  wrangler: { name: 'Jeep Wrangler', maxGuests: 4, priceOnRequest: true },
  // The Delica price changes: never show a number for it.
  delica: { name: 'Mitsubishi Delica', minGuests: 6, maxGuests: 7, priceOnRequest: true }
} as const;

// Winter activities in the Notion "Akutsa Tours" data source (Season months Dec–Mar), all "on request".
export const WINTER_TOUR_SLUGS = [
  'winter-jeep-tour',
  'sledding',
  'goderdzi-ski-day',
  'snow-hike',
  'snowmobile-goderdzi'
] as const;

// Seasonal home banner: New Year + Winter from 1 Nov to 15 Jan, then Winter until 31 Mar.
export const SEASON_BANNER = {
  newYear: { from: '11-01', to: '01-15' },
  winter: { from: '11-01', to: '03-31' }
} as const;

// True when "MM-DD" of `date` (YYYY-MM-DD) lies in a range that may wrap over New Year.
export function inSeasonRange(date: string, range: { from: string; to: string }): boolean {
  const md = date.slice(5, 10);
  return range.from <= range.to ? md >= range.from && md <= range.to : md >= range.from || md <= range.to;
}
