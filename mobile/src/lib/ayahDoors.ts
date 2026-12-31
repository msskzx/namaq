import { CALIPHS, caliphOf } from '@shared/scenes/caliphs';
import { caliphPageLinks } from '@shared/scenes/links';
import { UMAR_KEY } from '@shared/scenes/umar';
import { findProphet } from '@shared/quran/prophets';
import { inSpan, toldSlugs, toldStory } from '@shared/quran/prophets/told';
import { oathReadings } from '@shared/quran/oathReadings';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { contested } from '@shared/placeTies';
import { placeOf } from '@shared/history';
import { reportHadith, revealedIn } from '@shared/stories/story';
import { once } from '@shared/once';
import type { HeadArt } from '@/ui/headArt';
import type { AyahSection } from './ayahPage';
import { compareTargetsOfAyah } from './compare';
import { pageOfAyah } from './mushaf';
import { storyName } from './prophets';
import { findPerson, personName, unvowelled } from './tarajim';
import { goTo, openAyahPart, openBookAt, openCompare, openMushaf, openPerson, openProphetScene, openProphetStory, openSahih, openScene, openStory, openTreesOf } from './ways';

export type AyahDoor = { label: string; line?: string; art: HeadArt; open: () => void };

export const AYAH_PARTS = {
  words: { of: 'كلمات', art: 'words' },
  irab: { of: 'إعراب', art: 'irab' },
  balagha: { of: 'بلاغة', art: 'balagha' },
  compare: { of: 'مقارنات', art: 'compare' },
  oath: { of: 'القسم في', art: 'oaths' },
  people: { of: 'تراجم', art: 'people' },
  stories: { of: 'قصص', art: 'stories' },
  scenes: { of: 'مشاهد', art: 'scenes' },
  place: { of: 'نزول', art: 'atlas' },
  topic: { of: 'مسار سورة', art: 'order' },
} as const satisfies Record<string, { of: string; art: HeadArt }>;
export type AyahPart = keyof typeof AYAH_PARTS;
export const ayahPartOf = (part: string | undefined) => (part !== undefined && Object.hasOwn(AYAH_PARTS, part) ? part as AyahPart : undefined);

export function ayahPartHead(key: string, part: AyahPart) {
  const [surah, number] = key.split(':').map(Number);
  const { of, art } = AYAH_PARTS[part];
  return { art, title: part === 'topic' ? `${of} ${surahName(surah)}` : `${of} ${surahName(surah)}\u00a0${num(number)}` };
}

export const sectionsOf = <I extends AyahSection['id']>(sections: AyahSection[], id: I) =>
  sections.filter((section): section is Extract<AyahSection, { id: I }> => section.id === id);

const drawnWith = once(() => {
  const people = new Map<string, Set<string>>();
  for (const caliph of CALIPHS) {
    caliph.pages.forEach((_, at) => {
      const links = caliphPageLinks(caliph, at);
      const named = links.flatMap(link => ('person' in link ? [link.person] : []));
      for (const link of links) if ('ayah' in link) people.set(link.ayah, new Set([...people.get(link.ayah) ?? [], ...named]));
    });
  }
  return people;
});

const CALIPH_PEOPLE: ReadonlySet<string> = new Set([...CALIPHS.flatMap(caliph => caliphPageLinks(caliph, 0).flatMap(link => ('person' in link ? [link.person] : []))), 'umar-ibn-al-khattab']);

type Why = 'فيمن نزلت' | 'من تشير إليه' | 'في التراجم';
export type AyahPerson = { slug: string; why: Why };
export function peopleOfAyah(key: string, sections: AyahSection[]): AyahPerson[] {
  const people = new Map<string, Why>();
  const add = (slug: string, why: Why) => { if (!people.has(slug)) people.set(slug, why); };
  for (const { ayat } of sectionsOf(sections, 'sira')) if (revealedIn(ayat) && ayat.about) add(ayat.about.slug, 'فيمن نزلت');
  for (const { slug, kind } of sectionsOf(sections, 'person')) add(slug, kind === 'REVEALED_ABOUT' ? 'فيمن نزلت' : 'في التراجم');
  for (const slug of drawnWith().get(key) ?? []) add(slug, 'من تشير إليه');
  return [...people].map(([slug, why]) => ({ slug, why })).filter(({ slug }) => findPerson(slug));
}

const onOwnLine = (name: string) => name.replace(/ (?=علي)/, '\n');

export type AyahStory = { name: string; art: HeadArt; open: () => void };
export function storiesToldOf(key: string, sections: AyahSection[]): AyahStory[] {
  const [surah, ayah] = key.split(':').map(Number);
  const scenes = sectionsOf(sections, 'prophet');
  const prophets = toldSlugs().filter(slug => scenes.some(scene => scene.slug === slug) || toldStory(slug)!.places.some(place => inSpan(surah, ayah, place)));
  const sira = new Map(sectionsOf(sections, 'sira').map(({ story }) => [story.slug, story]));
  return [
    ...prophets.map((slug): AyahStory => {
      const scene = scenes.find(each => each.slug === slug);
      return { name: onOwnLine(storyName(findProphet(slug)!).replace(/^قصة /, '')), art: 'prophets', open: () => (scene ? openProphetScene(slug, scene.at) : openProphetStory(slug)) };
    }),
    ...[...sira.values()].map(({ slug, name }): AyahStory => ({ name, art: 'stories', open: () => openStory(slug) })),
  ];
}

export const scenesDrawnOf = (sections: AyahSection[]) => sectionsOf(sections, 'scene').map(({ scene }) => scene).filter(scene => scene !== UMAR_KEY && !caliphOf(scene));

export const hasOathReadings = (oath: string) => oath.endsWith(':1') && oathReadings(Number(oath.split(':')[0])).length > 0;

function personDoor({ slug, why }: AyahPerson): AyahDoor {
  return { label: why, line: unvowelled(personName(findPerson(slug)!)), art: CALIPH_PEOPLE.has(slug) ? 'caliphs' : 'people', open: () => openPerson(slug) };
}

function hadithDoor(sections: AyahSection[]): AyahDoor[] {
  const [ref] = sectionsOf(sections, 'sira').flatMap(({ ayat }) => (revealedIn(ayat) ? ayat.refs.filter(reportHadith) : []));
  const hadith = ref && reportHadith(ref);
  return hadith ? [{ label: 'حديث نزولها', line: ref.cite.replace('صحيح ', '').replace('، رقم', ''), art: 'hadith', open: () => openSahih(hadith.book, hadith.n) }] : [];
}

function placeDoor(key: string, { ties }: Extract<AyahSection, { id: 'place' }>): AyahDoor {
  const places = [...new Set(ties.flatMap(tie => placeOf(tie.place ?? '')?.name ?? []))];
  const names = places.length ? places : [...new Set(ties.flatMap(tie => (tie.event ? [tie.event.name] : [])))];
  return { label: places.length ? 'أين نزلت' : 'متى نزلت', line: contested(ties) ? 'على خلاف' : names[0], art: 'atlas', open: () => openAyahPart(key, 'place') };
}

export function ayahDoors(key: string, sections: AyahSection[]): AyahDoor[] {
  const part = (id: AyahPart) => () => openAyahPart(key, id);
  const own = <I extends AyahSection['id']>(id: I, door: (section: Extract<AyahSection, { id: I }>) => AyahDoor) => sectionsOf(sections, id).slice(0, 1).map(door);
  const people = peopleOfAyah(key, sections);
  const stories = storiesToldOf(key, sections);
  const scenes = scenesDrawnOf(sections);
  const targets = compareTargetsOfAyah(key);
  return [
    ...own('tafsir', () => ({ label: 'تفسيرها', line: 'السعدي', art: 'tafsir', open: () => openBookAt('sadi', key) })),
    ...(people.length > 1 ? [{ label: people.every(({ why }) => why === 'فيمن نزلت') ? 'فيمن نزلت' : 'أهلها', art: 'people' as const, open: part('people') }] : people.map(personDoor)),
    ...(stories.length > 1 ? [{ label: 'قصصها', art: 'stories' as const, open: part('stories') }] : stories.map(({ name, art, open }) => ({ label: 'قصتها', line: name, art, open }))),
    ...hadithDoor(sections),
    ...(scenes.length > 1 ? [{ label: 'مشاهدها', art: 'scenes' as const, open: part('scenes') }] : scenes.map((scene): AyahDoor => ({ label: 'مشهدها', art: 'scenes', open: () => openScene(scene) }))),
    ...own('place', section => placeDoor(key, section)),
    ...own('gharib', () => ({ label: 'كلماتها', art: 'words', open: part('words') })),
    ...own('trees', () => ({ label: 'متشابهاتها', art: 'trees', open: () => openTreesOf(key) })),
    ...own('compare', () => ({ label: 'المقارنة', art: 'compare', open: targets.length === 1 ? () => openCompare(targets[0]) : part('compare') })),
    ...own('irab', () => ({ label: 'إعرابها', art: 'irab', open: part('irab') })),
    ...own('balagha', () => ({ label: 'بلاغتها', art: 'balagha', open: part('balagha') })),
    ...own('qiraat', () => ({ label: 'قراءاتها', art: 'qiraat', open: () => goTo({ pathname: '/qiraat', params: { ayah: key } }) })),
    ...own('opening', ({ card }) => ({ label: 'فاتحة السورة', art: 'openings', open: () => goTo({ pathname: '/opening-kind', params: { at: card } }) })),
    ...own('oath', ({ oath }) => ({ label: 'القسم', art: 'oaths', open: hasOathReadings(oath) ? part('oath') : () => goTo({ pathname: '/oath-part', params: { at: oath } }) })),
    ...own('topic', () => ({ label: 'مسار السورة', art: 'order', open: part('topic') })),
    { label: 'في المصحف', line: `الصفحة ${num(pageOfAyah(key) ?? 0)}`, art: 'mushaf', open: () => openMushaf(key) },
  ];
}
