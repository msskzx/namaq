import type { ItqanParagraph } from '@shared/quran/itqanBalagha';
import { kashshafAt, type KashshafData, type KashshafPassage } from '@shared/quran/kashshaf';
import type { GharibAt, MufradatAt } from '@shared/quran/gharib';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { hasQiraat } from '@shared/quran/qiraatData';
import { irabWordsAt } from '@shared/quran/irabData';
import { ukbariAt, type BookPassage, type UkbariData } from '@shared/quran/irab';
import { OATHS, type OathKind } from '@shared/quran/oaths';
import { kindOf, openingKeys, openingLike, OPENING_CARDS } from '@shared/quran/openingKinds';
import { OATH_ALL } from '@shared/quran/oathReadings';
import { sectionAt, surahTopicsOf } from '@shared/quran/surahTopics';
import { toldOfAyah, type ToldScene } from '@shared/quran/prophets/told';
import { revealedIn, type AppStory, type AppStoryAyat } from '@shared/stories/story';
import { placeTies } from '@shared/history';
import { tiesOfAyah, type AyahTie } from '@shared/placeTies';
import { ayahOf } from './branches';
import { compareTargetsOfAyah } from './compare';
import { BOTH_KINDS_LIST, branchList } from './branchList';
import { inAyat, scenesOf, storiesOfAyah } from './links';
import { allPeople } from './tarajim';
import { bookState } from './books';
import { itqanParagraphsAt } from '@shared/quran/balaghaBooks';
import { gharibOfAyah, mufradatOfAyah } from '@shared/quran/wordBooks';

export type AyahSection =
  | { id: 'tafsir'; passage: NonNullable<ReturnType<typeof tafsirSadiOf>> }
  | { id: 'gharib'; entries: GharibAt[]; articles: MufradatAt[] }
  | { id: 'irab'; short: boolean; ukbari: BookPassage[] }
  | { id: 'balagha'; itqan: ItqanParagraph[]; kashshaf: KashshafPassage | null }
  | { id: 'qiraat' }
  | { id: 'trees'; count: number }
  | { id: 'compare'; count: number }
  | { id: 'opening'; card: string; title: string }
  | { id: 'oath'; oath: string; kind: OathKind; by: string[]; range: [number, number] }
  | { id: 'prophet'; slug: string; at: number; scene: ToldScene }
  | { id: 'sira'; story: AppStory; ayat: AppStoryAyat }
  | { id: 'person'; slug: string; kind: string }
  | { id: 'place'; ties: AyahTie[] }
  | { id: 'scene'; scene: string }
  | { id: 'topic'; section: number };

export type AyahSectionId = AyahSection['id'];

const holds = (surah: number, ayah: number, at: { surah: number; range: [number, number] }) => at.surah === surah && ayah >= at.range[0] && ayah <= at.range[1];

function topicOf(surah: number, ayah: number): Extract<AyahSection, { id: 'topic' }> | null {
  const topics = surahTopicsOf(surah);
  const section = sectionAt(surah, ayah);
  if (!topics || section < 0) return null;
  return { id: 'topic', section };
}

type PersonAyah = Pick<Extract<AyahSection, { id: 'person' }>, 'slug' | 'kind'>;
export function ayahPeople(people: PersonAyah[], stories: AppStoryAyat[]) {
  const named = new Set(stories.flatMap(ayat => revealedIn(ayat) && ayat.about ? [ayat.about.slug] : []));
  const shown = new Map<string, PersonAyah>();
  for (const person of people) {
    if (named.has(person.slug)) continue;
    if (!shown.has(person.slug) || person.kind === 'REVEALED_ABOUT') shown.set(person.slug, person);
  }
  return [...shown.values()];
}

let byAyah: Map<string, PersonAyah[]> | undefined;
function personAyat() {
  if (byAyah) return byAyah;
  byAyah = new Map();
  for (const person of allPeople()) {
    for (const fact of person.ayat) {
      if (typeof fact.value !== 'string') continue;
      const here = byAyah.get(fact.value) ?? [];
      here.push({ slug: person.slug, kind: fact.kind });
      byAyah.set(fact.value, here);
    }
  }
  return byAyah;
}

const scanned = new Map<string, AyahSection[]>();
function scan(key: string): AyahSection[] {
  const known = scanned.get(key);
  if (known) return known;
  const [surah, ayah] = key.split(':').map(Number);
  const sections: AyahSection[] = [];
  const passage = tafsirSadiOf(key);
  if (passage) sections.push({ id: 'tafsir', passage });
  const entries = gharibOfAyah(key);
  const articles = mufradatOfAyah(key);
  if (entries.length || articles.length) sections.push({ id: 'gharib', entries, articles });
  if (irabWordsAt(key).some(word => word?.role)) sections.push({ id: 'irab', short: true, ukbari: [] });
  const paragraphs = itqanParagraphsAt(key);
  if (paragraphs.length) sections.push({ id: 'balagha', itqan: paragraphs, kashshaf: null });
  if (hasQiraat(key)) sections.push({ id: 'qiraat' });
  const trees = branchList({ ...BOTH_KINDS_LIST, ayah: key }).length;
  if (trees) sections.push({ id: 'trees', count: trees });
  const pairs = compareTargetsOfAyah(key).length;
  if (pairs) sections.push({ id: 'compare', count: pairs });
  const like = openingLike(surah);
  const opening = kindOf(surah) === 'oath' ? OATH_ALL : like && OPENING_CARDS.find(card => card.id === like.card);
  if (opening && openingKeys(surah, k => ayahOf(k)?.words ?? []).includes(key)) sections.push({ id: 'opening', card: opening.id, title: opening.title });
  for (const kind of ['allah', 'others'] as const) {
    for (const oath of OATHS[kind]) {
      if (holds(surah, ayah, oath)) sections.push({ id: 'oath', oath: `${oath.surah}:${oath.range[0]}`, kind, by: oath.by, range: oath.range });
    }
  }
  for (const told of toldOfAyah(key)) sections.push({ id: 'prophet', ...told });
  for (const story of storiesOfAyah(key)) {
    for (const ayat of story.ayat.filter(each => inAyat(key, each.from, each.to))) sections.push({ id: 'sira', story, ayat });
  }
  const stories = sections.flatMap(section => section.id === 'sira' ? [section.ayat] : []);
  for (const person of ayahPeople(personAyat().get(key) ?? [], stories)) sections.push({ id: 'person', ...person });
  const ties = tiesOfAyah(placeTies(), key);
  if (ties.length) sections.push({ id: 'place', ties });
  for (const scene of scenesOf({ ayah: key })) sections.push({ id: 'scene', scene });
  const topic = topicOf(surah, ayah);
  if (topic) sections.push(topic);
  scanned.set(key, sections);
  return sections;
}

export type AyahBooks = { kashshaf?: KashshafData | null; ukbari?: UkbariData | null };

function withBook(sections: AyahSection[], section: AyahSection, merge: (found: AyahSection) => AyahSection): AyahSection[] {
  const at = sections.findIndex(each => each.id === section.id);
  if (at >= 0) return sections.map((each, i) => (i === at ? merge(each) : each));
  const before = sections.findIndex(each => ORDER.indexOf(each.id) > ORDER.indexOf(section.id));
  return before < 0 ? [...sections, section] : [...sections.slice(0, before), section, ...sections.slice(before)];
}

export function ayahSections(key: string, books: AyahBooks = {}): AyahSection[] {
  let sections = scan(key);
  const passage = books.kashshaf ? kashshafAt(books.kashshaf, key) : null;
  if (passage) sections = withBook(sections, { id: 'balagha', itqan: [], kashshaf: passage }, found => ({ ...found, kashshaf: passage }) as AyahSection);
  const ukbari = books.ukbari ? ukbariAt(books.ukbari, key) : [];
  if (ukbari.length) sections = withBook(sections, { id: 'irab', short: false, ukbari }, found => ({ ...found, ukbari }) as AyahSection);
  return sections;
}

export const ORDER: AyahSectionId[] = ['tafsir', 'gharib', 'irab', 'balagha', 'qiraat', 'trees', 'compare', 'opening', 'oath', 'prophet', 'sira', 'person', 'place', 'scene', 'topic'];

export const sectionOn = (section: AyahSection) =>
  section.id === 'tafsir' ? bookState('sadi') === 'on'
    : section.id === 'gharib' ? (section.entries.length > 0 && bookState('gharib') === 'on') || (section.articles.length > 0 && bookState('mufradat') === 'on')
    : section.id === 'irab' ? (section.short && bookState('irab-words') === 'on') || (section.ukbari.length > 0 && bookState('ukbari') === 'on')
    : section.id === 'balagha' ? section.itqan.length > 0 || (!!section.kashshaf && bookState('kashshaf') === 'on')
    : true;
