import type { SalaryListItem, YearsBand } from '@careerpilot/shared';

const BAND_WIDTH = 100_000;
/** 高薪者人數少、容易被認出，超過這個金額合併為一級 */
const TOP_BAND_MIN = 5_000_000;

export function totalAnnualBand(
  totalAnnual: number,
): SalaryListItem['totalAnnualBand'] {
  if (totalAnnual >= TOP_BAND_MIN) return { min: TOP_BAND_MIN, max: null };
  const min = Math.floor(totalAnnual / BAND_WIDTH) * BAND_WIDTH;
  return { min, max: min + BAND_WIDTH };
}

export function yearsBand(years: number): YearsBand {
  if (years < 1) return '0-1';
  if (years < 3) return '1-3';
  if (years < 5) return '3-5';
  if (years < 10) return '5-10';
  return '10+';
}
