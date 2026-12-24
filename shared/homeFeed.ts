import { nextPrayer, type PrayerDay, type PrayerKey } from './prayer';
import { counted } from './quran/arabicNumber';
import { DRAWING_CARD_KINDS, type FeedCardKind } from './interests';

export const hasJuzCard = (slot: number) => slot === 0;
export const hasBooksCard = (slot: number) => slot % 4 === 1;

export const isKahfDay = (now: Date) => now.getDay() === 5;
export const KAHF_SLOT = 1;
export const KAHF_HADITH = { book: 'muslim', n: 809 } as const;
export const QURAN_VIRTUES = [
  { book: 'bukhari', n: 5027 }, { book: 'bukhari', n: 5020 }, { book: 'bukhari', n: 5025 },
  { book: 'bukhari', n: 4937 }, { book: 'muslim', n: 803 },
] as const;
export const virtueOfDay = (day: number) => QURAN_VIRTUES[((day % QURAN_VIRTUES.length) + QURAN_VIRTUES.length) % QURAN_VIRTUES.length];

export const CARD_CAP_SHARE = 2 / 3;

export function feedBooks<T extends { id: string }>(books: readonly T[], hasFasila: (id: string) => boolean, day: number, count: number): T[] {
  const marked = books.filter(book => hasFasila(book.id));
  const rest = books.filter(book => !hasFasila(book.id));
  const turn = rest.length ? ((day % rest.length) + rest.length) % rest.length : 0;
  return [...marked, ...rest.slice(turn), ...rest.slice(0, turn)].slice(0, count);
}

export const PRAYER_SOON_MINUTES = 30;

export function prayerSoon(day: PrayerDay, now: Date, within = PRAYER_SOON_MINUTES): { key: Exclude<PrayerKey, 'sunrise'>; minutes: number } | null {
  const key = nextPrayer(day, now);
  if (!key) return null;
  const minutes = Math.ceil((day[key].getTime() - now.getTime()) / 60_000);
  return minutes >= 0 && minutes <= within ? { key, minutes } : null;
}

export function inMinutes(minutes: number) {
  if (minutes <= 0) return 'الآن';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [hours ? counted(hours, ['ساعة', 'ساعتين', 'ساعات']) : '', rest ? counted(rest, ['دقيقة', 'دقيقتين', 'دقائق']) : ''].filter(Boolean);
  return `بعد ${parts.join(' و')}`;
}

export function insertAt(tops: readonly number[], screenBottom: number): number {
  const at = tops.findIndex(top => top >= screenBottom);
  return at === -1 ? tops.length : at;
}

export type Placed<T extends { key: string }> = T & { after: string | null };

export function placeLate<T extends { key: string }>(held: readonly Placed<T>[], wanted: readonly T[], below: (key: string) => boolean, after: string | null): Placed<T>[] {
  const want = new Set(wanted.map(card => card.key));
  const kept = held.filter(card => want.has(card.key) || !below(card.key));
  const have = new Set(held.map(card => card.key));
  return [...kept, ...wanted.filter(card => !have.has(card.key)).map(card => ({ ...card, after }))];
}

export const allVirtues = <P extends { slug: string; virtues: readonly unknown[] }>(people: readonly P[]) =>
  people.flatMap(person => person.virtues.map((_, index) => ({ person, index })));

const spin = (n: number, count: number) => ((n % count) + count) % count;

export const dayStart = (count: number, day: number, salt: number) => (count ? spin(day * 7 + salt * 13, count) : 0);

export const LIST_KINDS = ['note-tafsir', 'note-qiraat', 'note-irab', 'note-balagha', 'term', 'scene', 'mashahid', 'hadith', 'bukhari', 'muslim', 'rajab',
  'recorded', 'isnad', 'prophets', 'sira', 'moment', 'tarajim', 'tie', 'laqab', 'kunya', 'life', ...DRAWING_CARD_KINDS, 'battle-year', 'battle-armies', 'group', 'lives', 'meet', 'ring', 'gharib', 'lexicon', 'tuhfa', 'adhkar', 'hadith-term', 'surah-topics'] as const satisfies readonly FeedCardKind[];
export type ListKind = (typeof LIST_KINDS)[number];
export const isListKind = (kind: string): kind is ListKind => (LIST_KINDS as readonly string[]).includes(kind);

export const listStart = (list: readonly string[], kind: ListKind, day: number, after?: string) =>
  after !== undefined && list.includes(after) ? list.indexOf(after) + 1 : dayStart(list.length, day, LIST_KINDS.indexOf(kind));

