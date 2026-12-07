import { tafsirRuns } from '../quran/tafsirSadi';
import type { Hidden } from '../bookText';
import { normalizeWord } from '../quran/normalize';

export function stem(word: string): string {
  let bare = normalizeWord(word).replace(/[^ء-ي]/g, '');
  bare = bare.replace(/^[وف]/, '');
  bare = bare.replace(/^(?:بال|كال|لل|ال)/, '');
  return bare.length >= 3 ? bare : '';
}

export const stems = (text: string | readonly string[]) =>
  new Set((typeof text === 'string' ? text.split(/\s+/) : text).map(stem).filter(Boolean));

export const quotesOf = (text: string) => tafsirRuns(text).filter(run => run.quran).map(run => run.text.slice(1, -1));

export const HIDDEN_QUOTE = '«…»';

export function quoteSpans(text: string, hidden: readonly number[], from = 0): Hidden[] {
  let at = -1;
  let start = from;
  const spans: Hidden[] = [];
  for (const run of tafsirRuns(text)) {
    if (run.quran && hidden.includes(++at)) spans.push([start, start + run.text.length, HIDDEN_QUOTE]);
    start += run.text.length;
  }
  return spans;
}

export const hideSpans = (text: string, spans: readonly Hidden[], from = 0) =>
  [...spans].sort((a, b) => b[0] - a[0]).reduce((shown, [a, b, mark]) => shown.slice(0, a - from) + mark + shown.slice(b - from), text);

export const hideQuotes = (text: string, hidden: readonly number[]): string => hideSpans(text, quoteSpans(text, hidden));
