import { ITQAN_QUOTES, OPENING_CARDS, OPENING_KINDS, type CardDef } from './openingKinds';
import { OATH_QUOTES, OATH_SECTIONS, sectionQuotes, type OathQuote } from './oathSources';
import { passage, type Passage } from '../bookText';

export type OathScholar = 'suyuti' | 'ibn-qayyim';

export const OATH_SCHOLARS: { id: OathScholar; name: string }[] = [
  { id: 'suyuti', name: 'السيوطي' },
  { id: 'ibn-qayyim', name: 'ابن القيم' },
];

export const scholarName = (id: OathScholar) => OATH_SCHOLARS.find(scholar => scholar.id === id)!.name;

export const OATH_OPENINGS = [...OPENING_KINDS.find(kind => kind.id === 'oath')!.surahs].sort((a, b) => a - b);

const SUYUTI_QUOTE: OathQuote = ITQAN_QUOTES.find(quote => quote.kind === 'oath')!;

const SUYUTI_WORD: Record<number, string> = {
  37: 'بالملائكة', 51: 'بالهواء', 52: 'بالتربة', 53: 'بالثريا', 77: 'بالهواء', 79: 'بالحيوان الناطق', 85: 'بالأفلاك', 86: 'بالأفلاك',
  89: 'بمبدأ النهار', 91: 'بآية النهار', 92: 'بشطر الزمان', 93: 'بشطر النهار', 95: 'بالنبات', 100: 'بالبهيم', 103: 'بالشطر الآخر أو بجملة الزمان',
};

const IBN_QAYYIM_WORD: Partial<Record<number, string>> = {
  37: 'بملائكته', 51: 'الرياح', 53: 'بالنجم', 79: 'بالملائكة', 85: 'بالسماء', 86: 'بالسماء ونجومها المضيئة',
  91: 'بالخلاق والمخلوق', 92: 'بالليل', 93: 'الليل والنهار', 95: 'الأمكنة الثلاثة', 103: 'الدهر',
};

export type OathReading = { scholar: OathScholar; word?: string; quotes: OathQuote[] };

export function oathReadings(surah: number): OathReading[] {
  if (!SUYUTI_WORD[surah]) return [];
  const ibnQayyim = OATH_QUOTES[`${surah}:1`] ?? [];
  return [
    { scholar: 'suyuti', word: SUYUTI_WORD[surah], quotes: [SUYUTI_QUOTE] },
    ...(ibnQayyim.length ? [{ scholar: 'ibn-qayyim' as const, ...(IBN_QAYYIM_WORD[surah] ? { word: IBN_QAYYIM_WORD[surah] } : {}), quotes: ibnQayyim }] : []),
  ];
}

const pageOf = (url: string) => Number(url.match(/(\d+)$/)?.[1] ?? 0);

export const readingPassages = (reading: OathReading): Passage[] =>
  reading.quotes.map(quote => passage(reading.scholar === 'suyuti' ? 'itqan' : 'tibyan', pageOf(quote.url), quote.text, true));

export const isOathScholar = (value: string | undefined): value is OathScholar => OATH_SCHOLARS.some(scholar => scholar.id === value);

export const OATH_ALL: CardDef = { id: 'oath', kind: 'oath', title: 'القسم', surahs: OATH_OPENINGS };

export const SUYUTI_OATH_CARDS = new Set(OPENING_CARDS.filter(card => card.kind === 'oath').map(card => card.id));

export function oathGroups(by: OathScholar | null): CardDef[] {
  if (by === 'suyuti') {
    return OPENING_CARDS.filter(card => card.kind === 'oath').flatMap(card => (card.parts
      ? card.parts.map(part => ({ id: `${card.id}:${part.surahs[0]}`, kind: card.kind, title: part.label, surahs: part.surahs, alone: true as const, ...(card.refs ? { refs: card.refs } : {}) }))
      : [{ id: card.id, kind: card.kind, title: card.title, surahs: card.surahs, ...(card.refs ? { refs: card.refs } : {}) }]));
  }
  if (by === 'ibn-qayyim') {
    return OATH_SECTIONS.map(section => ({ id: `ibn-qayyim:${section.on}`, kind: 'oath' as const, title: section.title, surahs: OATH_OPENINGS.filter(surah => section.oaths.includes(`${surah}:1`)), refs: sectionQuotes(section) }))
      .filter(group => group.surahs.length);
  }
  return [OATH_ALL];
}
