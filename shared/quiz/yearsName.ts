import { num } from '../quran/arabicNumber';

export function yearsName(years: number[]): string {
  const sorted = [...new Set(years)].sort((a, b) => a - b);
  if (sorted.every(year => year < 1)) return `السنة ${sorted.map(year => num(-year)).join(' أو ')} قبل الهجرة`;
  if (sorted.every(year => year >= 1)) return `السنة ${sorted.map(num).join(' أو ')} للهجرة`;
  return sorted.map(year => yearsName([year])).join(' أو ');
}
