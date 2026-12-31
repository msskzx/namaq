import { router, useSegments, type Href } from 'expo-router';
import type { AyahPart } from './ayahDoors';
import type { CompareTarget } from './compare';
import type { GameId } from '@shared/play/games';
import type { SahihSlug } from '@shared/sahih';
import type { StoryChapter } from '@shared/stories/pages';
import type { Aim } from '@shared/bookReader';
import type { CardWay } from './home';
import type { Among } from './tarajim';
import { setCompact } from './chrome';
import { setIntent, type Intent } from './intent';
import { askedNow, openOnce } from './openOnce';
import { openFromCover } from './pictureOpen';
import { utilityView, type UtilityView } from './settings';
import { hasPagesAbove, type TabsState } from './tabGroups';
import { wordSpanParam, type WordSpan } from '@shared/quran/selection';

const TAB_OF: Record<Intent['tab'], Href> = { branches: '/branches', compare: '/compare', read: '/read' };

let openTab = '(home)';
export const noteTab = (name: string) => { openTab = name; };

let readTabs: () => TabsState | undefined = () => undefined;
export const noteTabs = (read: () => TabsState) => { readTabs = read; };

const HUBS = new Set(['/', '/quran', '/hadith', '/tarajim', '/scenes', '/quizzes', '/books', '/read']);
const RESETS = new Set(['/', '/read', '/books', '/quizzes']);
export const switchesTab = (path: string) => HUBS.has(path) || path.startsWith('/quiz/');

function openInTab(pathname: string, params: Record<string, string> = {}) {
  openOnce({ pathname, params } as Href, () => {
    router.push({ pathname: `/(tabs)/${openTab}${pathname}`, params } as Href);
  });
}

export const pushPage = (href: Href) => openOnce(href, () => router.push(href));

export const replaceInTab = (href: { pathname: string; params: Record<string, string> }) => {
  setCompact(false);
  router.replace({ pathname: `/(tabs)/${openTab}${href.pathname}`, params: href.params } as Href);
};

const paramsOf = (query: string) => Object.fromEntries(new URLSearchParams(query));

// see docs/plans/links-stay-in-tab.md
export function goTo(href: Href) {
  const [path, query = ''] = typeof href === 'string' ? href.split('#')[0].split('?') : [href.pathname, ''];
  if (switchesTab(path)) { openOnce(href, () => toTab(href)); return; }
  const params = typeof href === 'string' ? paramsOf(query) : (href.params ?? {}) as Record<string, string>;
  openInTab(path, params);
}

function toTab(href: Href) {
  const path = typeof href === 'string' ? href : href.pathname;
  const resets = RESETS.has(path) && hasPagesAbove(readTabs(), path);
  router.navigate(href, { withAnchor: true });
  if (resets) router.dismissAll();
}

export const back = () => router.back();

export const toHub = () => router.dismissTo('/quran');

export const toTabRoot = (root: Href) => router.dismissTo(root);

export const findOnShelf = (find: string, edit = false) => goTo({ pathname: '/books', params: { find, edit: edit ? '1' : '0', ...askedNow() } });
export const toShelf = () => router.dismissTo('/books');

export const openIntent = (intent: Intent) => { setIntent(intent); goTo(TAB_OF[intent.tab]); };

export function openCompare(target: CompareTarget) {
  setIntent({ tab: 'compare', lead: target.lead, other: target.other, ayat: [`${target.lead}:${target.ayat[0]}`, `${target.other}:${target.ayat[1]}`] });
  goTo('/compare');
}

export function openTreesOf(ayah: string) {
  setIntent({ tab: 'branches', ayah });
  goTo('/branches');
}

export function followWay(way: CardWay, target?: CompareTarget) {
  if (way.to === 'mushaf') { openMushaf(way.at); return; }
  if (way.to === 'trees') { openTreesOf(way.ayah); return; }
  if (way.to === 'compare') { const picked = target ?? way.targets[0]; if (picked) openCompare(picked); return; }
  const view = way.to === 'tree' ? 'tree' as const : undefined;
  if (way.tree) goTo({ pathname: '/branches', params: { tree: way.tree, ...(view ? { view } : {}) } });
  else if (way.open) { setIntent(way.open.tab === 'branches' && view ? { ...way.open, view } : way.open); goTo('/branches'); }
}

export const openBookAt = (id: string, ayah: string) => goTo({ pathname: '/book', params: { id, ayah } });
export const openTitleHolders = (title: string) => goTo({ pathname: '/people', params: { title, ...askedNow() } });
export const openBookPage = (id: string, printed: string, aim: Aim = {}) => goTo({ pathname: '/book', params: { id, printed, ...aim } });

let qiblaAsks = 0;
let qiblaWaiting = false;
export const takeQiblaAsk = () => { const waiting = qiblaWaiting; qiblaWaiting = false; return waiting; };
const qiblaListeners = new Set<() => void>();
export const subscribeQiblaAsks = (listener: () => void) => { qiblaListeners.add(listener); return () => { qiblaListeners.delete(listener); }; };
export const readQiblaAsks = () => qiblaAsks;

export const openUtility = (view: UtilityView, spot?: 'qibla') => {
  utilityView.set(view);
  if (spot) { qiblaAsks++; qiblaWaiting = true; qiblaListeners.forEach(listener => listener()); }
  goTo('/utilities');
};

export type Way = { pathname: string; params: Record<string, string> };

export const ayahWay = (key: string): Way => ({ pathname: '/ayah', params: { key } });
export const ayahPartWay = (key: string, part: AyahPart, { word, scholar }: { word?: number; scholar?: string } = {}): Way =>
  ({ pathname: '/ayah-part', params: { key, part, ...(word !== undefined ? { word: String(word) } : {}), ...(scholar ? { scholar } : {}) } });
export const personWay = (slug: string, { title, find, people }: Among = {}): Way =>
  ({ pathname: '/person', params: { slug, ...(title && { title }), ...(find && { find }), ...(people && { people }) } });
export const battleWay = (slug: string): Way => ({ pathname: '/battle', params: { slug } });
export const placeWay = (name: string): Way => ({ pathname: '/place', params: { name } });
export const storyWay = (slug: string): Way => ({ pathname: '/story', params: { slug } });
export const chapterWay = ({ name, stories }: StoryChapter): Way => (stories.length === 1 ? storyWay(stories[0].slug) : { pathname: '/story-chapter', params: { name } });
export const groupWay = (title: string): Way => ({ pathname: '/people', params: { title } });
export const pageWay = (pathname: string): Way => ({ pathname, params: {} });
export const sahihWay = (book: SahihSlug, n: number, match?: { query: string; part: number }): Way => ({
  pathname: '/hadith-sahih', params: { book, n: String(n), ...(match ? { query: match.query, part: String(match.part) } : {}) },
});
export const babWay = (book: SahihSlug, kitab: number, bab: number, n?: number): Way => ({ pathname: '/hadith-kitab', params: { book, kitab: String(kitab), bab: String(bab), ...(n ? { n: String(n) } : {}) } });
export const fortyWay = (n: number): Way => ({ pathname: '/hadith-forty', params: { n: String(n) } });

export const openWay = (way: Way) => openInTab(way.pathname, way.params);
export const openStoryChapter = (name: string) => openInTab('/story-chapter', { name });

export function useWayHref(way: Way): Href | null {
  const [root, tab] = useSegments() as string[];
  return root === '(tabs)' && tab ? { pathname: `/(tabs)/${tab}${way.pathname}`, params: way.params } as Href : null;
}

export const openAyahPage = (key: string) => openWay(ayahWay(key));
export const openAyahPart = (key: string, part: AyahPart, at?: { word?: number; scholar?: string }) => openWay(ayahPartWay(key, part, at));

export const openMushaf = (at: string, word?: number | WordSpan, through?: string) =>
  openInTab('/mushaf', { at, ...(word !== undefined ? { word: wordSpanParam(word) } : {}), ...(through && through !== at ? { through } : {}) });

export const prophetWay = (slug: string): Way => ({ pathname: '/prophets/[slug]', params: { slug } });
export const openProphetScene = (slug: string, at: number) => goTo({ pathname: '/scene', params: { prophet: slug, at: String(at) } });
export const openProphetText = (slug: string) => openInTab('/prophet-text', { slug });
export const openProphetStory = (slug: string) => openInTab('/prophets/[slug]', { slug });

export const openBook = (book: SahihSlug | 'forty') => openInTab('/hadith-book', { book });
export const openKitab = (book: SahihSlug, kitab: number) => openInTab('/hadith-kitab', { book, kitab: String(kitab) });
export const openBab = (book: SahihSlug, kitab: number, bab: number, n?: number) => openWay(babWay(book, kitab, bab, n));
export const openSahih = (book: SahihSlug, n: number, match?: { query: string; part: number }) => goTo(sahihWay(book, n, match));

export const openPerson = (slug: string) => goTo(personWay(slug));
export const battleReportWay = (slug: string, n: number) => ({ pathname: '/battle-report', params: { slug, n: String(n) } }) as const;
export const openBattle = (slug: string) => goTo(battleWay(slug));
export const openScene = (id: string) => openFromCover(id, from => goTo({ pathname: '/scene', params: { id, ...(from ? { cover: from } : {}) } }));
export const gameCover = (id: GameId) => `game-${id}`;
export const openGame = (id: GameId) => openFromCover(gameCover(id), from => goTo({ pathname: '/play', params: { game: id, ...(from ? { cover: from } : {}) } }));
export const watchStory = (slug: string, report = 0) => goTo({ pathname: '/watch', params: { story: slug, report: String(report) } });
export const watchUnit = (unit: string, report: string) => goTo({ pathname: '/watch', params: { unit, report } });
export const openPlace = (name: string) => goTo(placeWay(name));
export const openOnMap = (name: string) => goTo({ pathname: '/atlas', params: { at: name, ...askedNow() } });
export const openPersonMap = (person: string, show: string) => goTo({ pathname: '/atlas', params: { person, show, ...askedNow() } });
export const openPersonTitles = (slug: string, at?: string) => goTo({ pathname: '/person-titles', params: at ? { slug, at } : { slug } });
export const openNasab = (slugs: readonly string[]) => goTo({ pathname: '/nasab', params: { slug: slugs.join(',') } });
export const openStory = (slug: string) => goTo(storyWay(slug));
