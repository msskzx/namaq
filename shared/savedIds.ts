import type { ListKind } from './homeFeed';
import { LIST_KINDS } from './homeFeed';

export const SAVED_TYPES = ['ayah', 'hadith', 'text', 'person', 'event', 'story', 'prophet', 'scene', 'term', 'dhikr', 'surah', 'view'] as const;
export type SavedType = (typeof SAVED_TYPES)[number];
export type SavedRef = { type: SavedType; key: string; facet?: string };

export const savedId = ({ type, key, facet }: SavedRef) => `${type}:${key}${facet ? `#${facet}` : ''}`;

export function savedRef(id: string): SavedRef | null {
  const colon = id.indexOf(':');
  const type = id.slice(0, colon) as SavedType;
  if (colon <= 0 || !SAVED_TYPES.includes(type)) return null;
  const rest = id.slice(colon + 1);
  const hash = rest.indexOf('#');
  const key = hash < 0 ? rest : rest.slice(0, hash);
  if (!key) return null;
  return hash < 0 ? { type, key } : { type, key, facet: rest.slice(hash + 1) };
}

type Rule = { ref: (item: string) => SavedRef; item: (ref: SavedRef) => string | null };

const whole = (type: SavedType, prefix = '', shape = /./): Rule => ({
  ref: item => ({ type, key: `${prefix}${item}` }),
  item: ref => (ref.type === type && !ref.facet && ref.key.startsWith(prefix) && shape.test(ref.key.slice(prefix.length)) ? ref.key.slice(prefix.length) : null),
});

const AYAH_KEY = /^\d+:\d+$/;
const INDEX = /^\d+$/;

const faceted = (type: SavedType, facet: string, prefix = ''): Rule => ({
  ref: item => ({ type, key: `${prefix}${item}`, facet }),
  item: ref => (ref.type === type && ref.facet === facet && ref.key.startsWith(prefix) ? ref.key.slice(prefix.length) : null),
});

const tailed = (type: SavedType, split: string, facet: string): Rule => ({
  ref: item => {
    const at = item.lastIndexOf(split);
    return { type, key: item.slice(0, at), facet: `${facet}${item.slice(at + split.length)}` };
  },
  item: ref => (ref.type === type && ref.facet?.startsWith(facet) ? `${ref.key}${split}${ref.facet.slice(facet.length)}` : null),
});

const view = (kind: ListKind): Rule => whole('view', `${kind}:`);

export const FEED_SAVES: Record<ListKind, Rule> = {
  'note-tafsir': whole('text', 'sadi:', AYAH_KEY),
  'note-qiraat': faceted('ayah', 'qiraat'),
  'note-irab': faceted('ayah', 'irab'),
  'note-balagha': faceted('ayah', 'balagha'),
  term: whole('term', 'balagha:'),
  scene: view('scene'),
  mashahid: whole('scene'),
  hadith: whole('hadith', 'nawawi:'),
  recorded: faceted('hadith', 'recorded', 'nawawi:'),
  bukhari: whole('hadith', 'bukhari:'),
  muslim: whole('hadith', 'muslim:'),
  rajab: whole('text', 'ibnrajab:', /^\d+-\d+$/),
  isnad: view('isnad'),
  prophets: tailed('prophet', '-', 'phase-'),
  sira: whole('story'),
  moment: tailed('event', '-', 'moment-'),
  tarajim: tailed('person', '-', 'virtue-'),
  tie: view('tie'),
  laqab: tailed('person', '|', 'laqab:'),
  kunya: tailed('person', '|', 'kunya:'),
  life: faceted('person', 'life'),
  nasab: faceted('person', 'nasab'),
  ties: faceted('person', 'ties'),
  battle: whole('event'),
  'hadith-scene': view('hadith-scene'),
  opening: view('opening'),
  oath: view('oath'),
  event: tailed('prophet', '-', 'event-'),
  'surah-link': faceted('surah', 'link'),
  'surah-aim': faceted('surah', 'aim'),
  'battle-year': view('battle-year'),
  'battle-armies': view('battle-armies'),
  group: view('group'),
  lives: view('lives'),
  meet: view('meet'),
  ring: view('ring'),
  gharib: whole('text', 'gharib:', INDEX),
  lexicon: view('lexicon'),
  tuhfa: whole('text', 'tuhfa:', INDEX),
  adhkar: whole('dhikr'),
  'hadith-term': whole('term', 'hadith:'),
  'surah-topics': faceted('surah', 'topics'),
};

export const feedSaveId = (kind: ListKind, item: string) => savedId(FEED_SAVES[kind].ref(item));

export function feedCardOf(id: string): { kind: ListKind; item: string } | null {
  const ref = savedRef(id);
  if (!ref) return null;
  for (const kind of LIST_KINDS) {
    const item = FEED_SAVES[kind].item(ref);
    if (item !== null) return { kind, item };
  }
  return null;
}

export const PAGE_KINDS = ['person', 'mukhtar', 'maqayis', 'paragraph', 'mufradat', 'itqan', 'tuhfa-part', 'irab-word'] as const;
export type PageKind = (typeof PAGE_KINDS)[number];
export type SaveKind = ListKind | PageKind;
export const SAVE_KINDS: readonly SaveKind[] = [...LIST_KINDS, ...PAGE_KINDS];
export const isPageKind = (kind: string): kind is PageKind => (PAGE_KINDS as readonly string[]).includes(kind);

const PAGE_SAVES: Record<PageKind, Rule> = {
  person: whole('person'),
  mukhtar: whole('text', 'mukhtar:', INDEX),
  maqayis: whole('text', 'maqayis:', INDEX),
  paragraph: whole('text', '', /^[a-z]+:p\d+\.\d+$/),
  mufradat: whole('text', 'mufradat:', INDEX),
  itqan: whole('text', 'itqan:', INDEX),
  'tuhfa-part': whole('text', 'tuhfa:', /^\d+-\d+$/),
  'irab-word': tailed('ayah', ':', 'irab-'),
};
const SAVE_RULES: Record<SaveKind, Rule> = { ...FEED_SAVES, ...PAGE_SAVES };

export const saveId = (kind: SaveKind, item: string) => savedId(SAVE_RULES[kind].ref(item));

export function savedCardOf(id: string): { kind: SaveKind; item: string } | null {
  const ref = savedRef(id);
  if (!ref) return null;
  for (const kind of SAVE_KINDS) {
    const item = SAVE_RULES[kind].item(ref);
    if (item !== null) return { kind, item };
  }
  return null;
}

export const readerParagraphId = (book: string, entry: number, at: number) => saveId('paragraph', `${book}:p${entry}.${at}`);
