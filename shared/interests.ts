import { keyStore } from './storage';
import { FEED_QUIZ_KINDS, type FeedQuizKind } from './quiz/feedQuiz';

export const SECTIONS = [
  { id: 'quran', name: 'علوم القرآن', ours: false },
  { id: 'lisan', name: 'علوم اللغة العربية', ours: false },
  { id: 'hadith', name: 'علوم الحديث', ours: false },
  { id: 'history', name: 'السيرة والتاريخ', ours: true },
] as const;
export type SectionId = (typeof SECTIONS)[number]['id'];

export const DRAWING_CARD_KINDS = ['nasab', 'ties', 'battle', 'hadith-scene', 'opening', 'oath', 'event', 'surah-link', 'surah-aim'] as const;
export type DrawingCardKind = (typeof DRAWING_CARD_KINDS)[number];

export const PHONE_ONLY_KINDS = ['adhkar', 'gharib', 'lexicon', 'tuhfa', 'mashahid', 'battle-year', 'battle-armies', 'group', 'lives', 'meet', 'ring', 'hadith-term', 'surah-topics'] as const;

export const FEED_CARD_KINDS = ['pair', 'tree', 'note-tafsir', 'note-qiraat', 'note-irab', 'note-balagha', 'term', 'scene',
  'hadith', 'rajab', 'recorded', 'isnad', 'bukhari', 'muslim', 'prophets', 'sira', 'moment', 'tarajim', 'tie', 'life', 'laqab', 'kunya', ...DRAWING_CARD_KINDS,
  ...PHONE_ONLY_KINDS] as const;
export type FeedCardKind = (typeof FEED_CARD_KINDS)[number];

export const onWebsite = (interest: Interest): Interest => ({ ...interest, cards: interest.cards.filter(kind => !(PHONE_ONLY_KINDS as readonly FeedCardKind[]).includes(kind)) });

export const DRAWN_KINDS: readonly FeedCardKind[] = ['pair', 'tree', 'isnad', 'recorded', 'prophets', 'tie', 'life', ...DRAWING_CARD_KINDS, ...PHONE_ONLY_KINDS];

export type Interest = {
  id: string; name: string; section: SectionId;
  ours?: boolean;
  shares?: string;
  cards: readonly FeedCardKind[]; quizzes: readonly FeedQuizKind[];
};

export const INTERESTS: readonly Interest[] = [
  { id: 'hifz', name: 'الحفظ والمراجعة', section: 'quran', ours: true, cards: ['opening'], quizzes: ['RECITE', 'ENDS', 'OPENINGS', 'SURAH', 'ORDER'] },
  { id: 'scenes', name: 'المشاهد', section: 'quran', ours: true, cards: ['mashahid'], quizzes: [] },
  { id: 'tanasub', name: 'تناسب السور', section: 'quran', cards: ['surah-link', 'surah-aim'], quizzes: ['SURAH_AIM'] },
  { id: 'mutashabih', name: 'المتشابهات', section: 'quran', ours: true, cards: ['pair', 'tree'], quizzes: ['BRANCHES', 'COMPARE'] },
  { id: 'tafsir', name: 'التفسير', section: 'quran', cards: ['note-tafsir', 'oath', 'surah-topics'], quizzes: ['TAFSIR'] },
  { id: 'gharib', name: 'غريب القرآن', section: 'quran', ours: true, cards: ['gharib'], quizzes: ['MEANING'] },
  { id: 'qiraat', name: 'القراءات', section: 'quran', cards: ['note-qiraat'], quizzes: ['QIRAAT', 'QIRAAT_WHO'] },
  { id: 'tajwid', name: 'التجويد', section: 'quran', ours: true, cards: ['tuhfa'], quizzes: ['TUHFA_COMPLETE', 'TUHFA_NEXT', 'TUHFA_RULE'] },
  { id: 'irab', name: 'الإعراب', section: 'lisan', cards: ['note-irab'], quizzes: ['IRAB'] },
  { id: 'balagha', name: 'البلاغة', section: 'lisan', cards: ['note-balagha', 'term', 'scene'], quizzes: ['BALAGHA', 'TERM'] },
  { id: 'lexicon', name: 'المعجم', section: 'lisan', ours: true, cards: ['lexicon'], quizzes: ['LEXICON_ROOT', 'LEXICON_OPPOSITE', 'LEXICON_THING', 'LEXICON_MEANING', 'LEXICON_SAME', 'LEXICON_NO_SINGULAR', 'LEXICON_VOWEL', 'LEXICON_PLURAL', 'LEXICON_DEFINITION'] },
  { id: 'hadith', name: 'الحديث', section: 'hadith', cards: ['hadith', 'rajab', 'recorded', 'isnad', 'bukhari', 'muslim', 'hadith-scene'], quizzes: ['HADITH_NARRATOR', 'HADITH_COMPLETE', 'HADITH_CHAIN', 'SAHIH_KITAB'] },
  { id: 'adhkar', name: 'الأذكار', section: 'hadith', cards: ['adhkar'], quizzes: ['ADHKAR_COMPLETE'] },
  { id: 'mustalah', name: 'مصطلح الحديث', section: 'hadith', cards: ['hadith-term'], quizzes: ['BAYQUNIYYA_COMPLETE'] },
  { id: 'prophets', name: 'قصص الأنبياء', section: 'history', ours: true, cards: ['prophets', 'event'], quizzes: ['PROPHET_STORY'] },
  { id: 'sira', name: 'السيرة', section: 'history', cards: ['sira'], quizzes: ['SIRA', 'PROPHET_NAMES'] },
  { id: 'battles', name: 'الغزوات', section: 'history', shares: 'sira', cards: ['moment', 'battle', 'battle-year', 'battle-armies'], quizzes: ['ATLAS_WHERE'] },
  { id: 'tarajim', name: 'التراجم', section: 'history', cards: ['tarajim', 'life', 'lives', 'laqab', 'kunya'],
    quizzes: ['TARAJIM_VIRTUE', 'TARAJIM_GROUP', 'TARAJIM_LAQAB', 'TARAJIM_KUNYA', 'TARAJIM_LIFE'] },
  { id: 'nasab', name: 'النسب', section: 'history', shares: 'tarajim', cards: ['nasab', 'meet'], quizzes: ['TARAJIM_NASAB_FILL', 'TARAJIM_NASAB'] },
  { id: 'ties', name: 'العلاقات', section: 'history', shares: 'tarajim', cards: ['tie', 'ties', 'group', 'ring'], quizzes: ['TARAJIM_TIE'] },
];

export const MOST_VISUAL_FIRST = ['scenes', 'prophets', 'battles', 'nasab', 'ties', 'sira', 'tarajim', 'mutashabih', 'hadith', 'tafsir', 'tanasub', 'balagha',
  'adhkar', 'hifz', 'gharib', 'lexicon', 'qiraat', 'irab', 'tajwid', 'mustalah'] as const;
export const mostVisualFirst = (list: readonly Interest[]) => MOST_VISUAL_FIRST.flatMap(id => list.filter(interest => interest.id === id));

export const WEBSITE_INTERESTS = INTERESTS.filter(interest => onWebsite(interest).cards.length + interest.quizzes.length);

export const interestById = (id: string) => INTERESTS.find(interest => interest.id === id);
export const interestOf = (kind: FeedCardKind | FeedQuizKind) => INTERESTS.find(interest => (interest.cards as readonly string[]).includes(kind) || (interest.quizzes as readonly string[]).includes(kind));

export const UNPLACED_QUIZ_KINDS = FEED_QUIZ_KINDS.filter(kind => !interestOf(kind));

const ids = new Set(INTERESTS.map(interest => interest.id));
function parsePicked(raw: string | null): readonly string[] {
  try {
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((id): id is string => typeof id === 'string' && ids.has(id)) : [];
  } catch { return []; }
}
const picked = keyStore('interests', parsePicked);
const asked = keyStore('interests-asked', raw => raw === '1');
const surprise = keyStore('interests-surprise', raw => raw !== '0');

export const pickedInterests = {
  read: picked.read, subscribe: picked.subscribe, server: () => [] as readonly string[],
  write: (list: readonly string[]) => picked.write(JSON.stringify(INTERESTS.filter(interest => list.includes(interest.id)).map(interest => interest.id))),
};
export const interestsAsked = { read: asked.read, subscribe: asked.subscribe, server: () => true, write: () => asked.write('1'), again: () => asked.write('0') };
export const surpriseMe = { read: surprise.read, subscribe: surprise.subscribe, server: () => true, write: (on: boolean) => surprise.write(on ? '1' : '0') };

export const toggledInterest = (list: readonly string[], id: string) => (list.includes(id) ? list.filter(other => other !== id) : [...list, id]);
export const restoredInterest = (list: readonly string[], id: string) => (list.includes(id) ? [...list] : [...list, id]);

export const activeInterests = (list: readonly string[], kinds: (interest: Interest) => boolean = () => true) => {
  const usable = INTERESTS.filter(kinds);
  const chosen = usable.filter(interest => list.includes(interest.id));
  return chosen.length ? chosen : usable;
};

export const CARD_NAMES: Record<FeedCardKind, string> = {
  opening: 'من فواتح السور', pair: 'آيتان متشابهتان', tree: 'من متشابهات القرآن', 'note-tafsir': 'من تفسير السعدي', oath: 'من القَسَم في القرآن', mashahid: 'من المشاهد',
  'surah-topics': 'مسار السورة', gharib: 'من غريب القرآن', 'surah-aim': 'مقصود السورة', 'surah-link': 'بين سورتين', 'note-qiraat': 'من القراءات', tuhfa: 'من تحفة الأطفال',
  lexicon: 'من المعجم', 'note-irab': 'من الإعراب', 'note-balagha': 'من البلاغة', term: 'من مصطلحات البلاغة', scene: 'من أمثلة البلاغة',
  adhkar: 'من الأذكار', hadith: 'من الحديث', rajab: 'من شرح ابن رجب', recorded: 'تخريج الحديث', isnad: 'من الإسناد', bukhari: 'من صحيح البخاري', muslim: 'من صحيح مسلم',
  'hadith-scene': 'حديث مرسوم', 'hadith-term': 'من مصطلح الحديث',
  sira: 'من قصص السيرة', moment: 'من الغزوات', battle: 'غزوة على الخريطة', 'battle-year': 'من الغزوات والمعارك', 'battle-armies': 'الجيشان',
  tarajim: 'من التراجم', tie: 'صلة', life: 'من حياته', nasab: 'نسبه', ties: 'صلاته', group: 'صلة بينهم', lives: 'حياتهما معًا', meet: 'ملتقى النسب',
  ring: 'كما جمعهم العلماء', laqab: 'لقب وصاحبه', kunya: 'كنية وصاحبها', prophets: 'من قصص الأنبياء', event: 'من أحداث القصص',
};

export const DAILY_TOPICS = [
  { id: 'continue', name: 'تابع القراءة' }, { id: 'juz', name: 'جزء اليوم' }, { id: 'kahf', name: 'سورة الكهف' }, { id: 'prayer', name: 'وقت الصلاة' },
  { id: 'recall', name: 'هل تذكرها؟' }, { id: 'saved', name: 'المحفوظات' }, { id: 'library', name: 'المكتبة' },
] as const;
export type DailyKind = (typeof DAILY_TOPICS)[number]['id'];
export const DAILY_SECTION = { id: 'daily', name: 'كل يوم' } as const;

export type ItemKind = FeedCardKind | (typeof FEED_QUIZ_KINDS)[number] | DailyKind;

export const FIRST_PICKS: Record<ItemKind, boolean> = {
  continue: true, juz: true, kahf: true, prayer: true, recall: true, saved: true, library: true,
  opening: true, RECITE: true, ENDS: true, OPENINGS: true, SURAH: true, ORDER: true,
  pair: true, tree: true, BRANCHES: true, COMPARE: true,
  'note-tafsir': false, oath: false, mashahid: true, 'surah-topics': true, TAFSIR: false,
  gharib: true, MEANING: true,
  'surah-link': false, 'surah-aim': false, SURAH_AIM: false,
  'note-qiraat': false, QIRAAT: false, QIRAAT_WHO: false,
  tuhfa: false, TUHFA_COMPLETE: false, TUHFA_NEXT: false, TUHFA_RULE: false,
  'note-irab': false, IRAB: false,
  'note-balagha': false, term: false, scene: false, BALAGHA: false, TERM: false,
  lexicon: true, LEXICON_OPPOSITE: true, LEXICON_THING: true, LEXICON_MEANING: true, LEXICON_DEFINITION: true, LEXICON_PLURAL: true,
  LEXICON_ROOT: false, LEXICON_SAME: false, LEXICON_NO_SINGULAR: false, LEXICON_VOWEL: false,
  hadith: true, bukhari: true, muslim: true, 'hadith-scene': true, rajab: false, recorded: false, isnad: false,
  HADITH_NARRATOR: false, HADITH_COMPLETE: false, HADITH_CHAIN: false, SAHIH_KITAB: false,
  adhkar: true, ADHKAR_COMPLETE: true,
  'hadith-term': false, BAYQUNIYYA_COMPLETE: false,
  prophets: true, event: false, PROPHET_STORY: true,
  sira: true, moment: true, battle: true, 'battle-year': true, 'battle-armies': true, SIRA: true, PROPHET_NAMES: true, ATLAS_WHERE: true,
  tarajim: true, tie: true, life: true, ties: true, group: true, ring: true, laqab: true,
  nasab: true, meet: true, lives: false, kunya: false,
  TARAJIM_VIRTUE: true, TARAJIM_GROUP: true, TARAJIM_TIE: true, TARAJIM_LAQAB: true, TARAJIM_KUNYA: false, TARAJIM_NASAB_FILL: false, TARAJIM_NASAB: false, TARAJIM_LIFE: false,
};

export const FIRST_ITEMS = (Object.keys(FIRST_PICKS) as ItemKind[]).filter(kind => FIRST_PICKS[kind]);
export const itemsOfInterest = (interest: Interest) => [...interest.cards, ...interest.quizzes] as readonly ItemKind[];
const known = new Set(Object.keys(FIRST_PICKS));
function parseItems(raw: string | null): readonly ItemKind[] {
  if (raw === null) return FIRST_ITEMS;
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((kind): kind is ItemKind => typeof kind === 'string' && known.has(kind)) : FIRST_ITEMS;
  } catch { return FIRST_ITEMS; }
}
const items = keyStore('interest-items', parseItems);
export const pickedItems = {
  read: items.read, subscribe: items.subscribe, server: () => FIRST_ITEMS,
  write: (list: readonly ItemKind[]) => items.write(JSON.stringify((Object.keys(FIRST_PICKS) as ItemKind[]).filter(kind => list.includes(kind)))),
};

export const ALL_ITEMS = Object.keys(FIRST_PICKS) as ItemKind[];
export const narrowedInterests = (list: readonly ItemKind[]) => (list.length
  ? INTERESTS.map(interest => ({ ...interest, cards: interest.cards.filter(kind => list.includes(kind)), quizzes: interest.quizzes.filter(kind => (list as readonly string[]).includes(kind)) }))
    .filter(interest => interest.cards.length + interest.quizzes.length)
  : INTERESTS);
export const withoutItems = (list: readonly ItemKind[], gone: readonly ItemKind[]) => (list.length ? list : ALL_ITEMS).filter(kind => !gone.includes(kind));
export const withItems = (list: readonly ItemKind[], more: readonly ItemKind[]) => [...list, ...more.filter(kind => !list.includes(kind))];
export const toggledItem = (list: readonly ItemKind[], kind: ItemKind) => (list.length && !list.includes(kind) ? [...list, kind] : withoutItems(list, [kind]));
export const dailyOn = (list: readonly ItemKind[], kind: DailyKind) => !list.length || list.includes(kind);
