import type { BookmarkKind } from './bookmarkKind';
import { savedCardOf, type SaveKind } from './savedIds';

export const SAVED_GROUPS = ['ayat', 'hadith', 'people', 'scenes', 'stories', 'battles', 'adhkar', 'words', 'terms', 'books'] as const;
export type SavedGroup = (typeof SAVED_GROUPS)[number];

export const SAVED_GROUP_NAME: Record<SavedGroup, { many: string; one: string; feminine: boolean }> = {
  ayat: { many: 'آيات', one: 'آية', feminine: true },
  hadith: { many: 'أحاديث', one: 'حديث', feminine: false },
  people: { many: 'تراجم', one: 'ترجمة', feminine: true },
  scenes: { many: 'مشاهد', one: 'مشهد', feminine: false },
  stories: { many: 'قصص', one: 'قصة', feminine: true },
  battles: { many: 'غزوات', one: 'غزوة', feminine: true },
  adhkar: { many: 'أذكار', one: 'ذكر', feminine: false },
  words: { many: 'كلمات', one: 'كلمة', feminine: true },
  terms: { many: 'مصطلحات', one: 'مصطلح', feminine: false },
  books: { many: 'كتب', one: 'فقرة', feminine: true },
};

const KIND_GROUP: Record<SaveKind, SavedGroup> = {
  'note-tafsir': 'ayat', 'note-qiraat': 'ayat', 'note-irab': 'ayat', 'note-balagha': 'ayat', opening: 'ayat', oath: 'ayat',
  'surah-link': 'ayat', 'surah-aim': 'ayat', 'surah-topics': 'ayat',
  hadith: 'hadith', recorded: 'hadith', bukhari: 'hadith', muslim: 'hadith', rajab: 'hadith', isnad: 'hadith', scene: 'hadith', 'hadith-scene': 'hadith',
  tarajim: 'people', tie: 'people', laqab: 'people', kunya: 'people', life: 'people', nasab: 'people', ties: 'people', lives: 'people', meet: 'people',
  ring: 'people', group: 'people',
  mashahid: 'scenes',
  prophets: 'stories', event: 'stories', sira: 'stories',
  battle: 'battles', moment: 'battles', 'battle-year': 'battles', 'battle-armies': 'battles',
  adhkar: 'adhkar',
  gharib: 'words', lexicon: 'words',
  term: 'terms', 'hadith-term': 'terms', tuhfa: 'terms',
  person: 'people', mukhtar: 'words', maqayis: 'words', paragraph: 'books', mufradat: 'words', itqan: 'terms', 'tuhfa-part': 'terms', 'irab-word': 'ayat', 'story-report': 'stories',
};

export function savedGroup(id: string, kind: BookmarkKind): SavedGroup {
  const card = kind === 'card' ? savedCardOf(id) : null;
  return card ? KIND_GROUP[card.kind] : 'ayat';
}

export const groupsPresent = (groups: Iterable<SavedGroup>) => {
  const present = new Set(groups);
  return SAVED_GROUPS.filter(group => present.has(group));
};
