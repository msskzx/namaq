import { tafsirLine } from './tafsirLine';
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
import type { HeadArt } from '@/ui/headArt';
import type { AyahSection } from './ayahPage';
import { compareTargetsOfAyah } from './compare';
import { pageOfAyah } from './mushaf';
import { storyName } from './prophets';
import { referredAyat } from './referredAyat';
import { findPerson, personName, unvowelled } from './tarajim';
import { goTo, openAyahPart, openBookAt, openCompare, openMushaf, openPerson, openProphetScene, openProphetStory, openSahih, openScene, openStory, openTreesOf } from './ways';

export type AyahDoor = { label: string; line?: string; art: HeadArt; open: () => void };

export const AYAH_PARTS = {
  words: { of: 'كلمات', line: 'شرح كلماتها', art: 'words' },
  irab: { of: 'إعراب', line: 'إعراب كل كلمة', art: 'irab' },
  balagha: { of: 'بلاغة', line: 'حسن التعبير فيها', art: 'balagha' },
  compare: { of: 'مقارنات', line: 'مع الآية الشبيهة', art: 'compare' },
  oath: { of: 'القسم في', line: 'بمَ كان القسم', art: 'oaths' },
  people: { of: 'تراجم', line: 'أشخاص لهم صلة بها', art: 'people' },
  stories: { of: 'قصص', line: 'قصص ذُكرت فيها', art: 'stories' },
  scenes: { of: 'مشاهد', line: 'رسوم لمعناها', art: 'scenes' },
  place: { of: 'نزول', art: 'atlas' },
  topic: { of: 'مسار سورة', line: 'موضوعات السورة', art: 'order' },
} as const satisfies Record<string, { of: string; line?: string; art: HeadArt }>;
export type AyahPart = keyof typeof AYAH_PARTS;
export const ayahPartOf = (part: string | undefined) => (part !== undefined && Object.hasOwn(AYAH_PARTS, part) ? part as AyahPart : undefined);

export function ayahPartHead(key: string, part: AyahPart) {
  const [surah, number] = key.split(':').map(Number);
  const { of, art, line }: { of: string; art: HeadArt; line?: string } = AYAH_PARTS[part];
  return { art, line, title: part === 'topic' ? `${of} ${surahName(surah)}` : `${of} ${surahName(surah)}\u00a0${num(number)}` };
}

export const sectionsOf = <I extends AyahSection['id']>(sections: AyahSection[], id: I) =>
  sections.filter((section): section is Extract<AyahSection, { id: I }> => section.id === id);

const CALIPH_PEOPLE: ReadonlySet<string> = new Set([...CALIPHS.flatMap(caliph => caliphPageLinks(caliph, 0).flatMap(link => ('person' in link ? [link.person] : []))), 'umar-ibn-al-khattab']);

type Why = 'فيمن نزلت' | 'من تشير إليه' | 'في التراجم';
export type AyahPerson = { slug: string; why: Why };
export function peopleOfAyah(key: string, sections: AyahSection[]): AyahPerson[] {
  const people = new Map<string, Why>();
  const add = (slug: string, why: Why) => { if (!people.has(slug)) people.set(slug, why); };
  for (const { ayat } of sectionsOf(sections, 'sira')) if (revealedIn(ayat) && ayat.about) add(ayat.about.slug, 'فيمن نزلت');
  for (const { slug, kind } of sectionsOf(sections, 'person')) add(slug, kind === 'REVEALED_ABOUT' ? 'فيمن نزلت' : 'في التراجم');
  for (const { person } of referredAyat().filter(each => each.key === key)) add(person, 'من تشير إليه');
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
  return hadith ? [{ label: 'حديثها', line: ref.cite.replace('صحيح ', '').replace('، رقم', ''), art: 'hadith', open: () => openSahih(hadith.book, hadith.n) }] : [];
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
    ...own('tafsir', ({ passage }) => ({ label: 'تفسيرها', line: tafsirLine(passage), art: 'tafsir', open: () => openBookAt('sadi', key) })),
    ...(people.length > 1 ? [{ label: people.every(({ why }) => why === 'فيمن نزلت') ? 'فيمن نزلت' : 'أهلها', line: AYAH_PARTS.people.line, art: 'people' as const, open: part('people') }] : people.map(personDoor)),
    ...(stories.length > 1 ? [{ label: 'قصصها', line: AYAH_PARTS.stories.line, art: 'stories' as const, open: part('stories') }] : stories.map(({ name, art, open }) => ({ label: 'قصتها', line: name, art, open }))),
    ...hadithDoor(sections),
    ...(scenes.length > 1 ? [{ label: 'مشاهدها', line: AYAH_PARTS.scenes.line, art: 'scenes' as const, open: part('scenes') }] : scenes.map((scene): AyahDoor => ({ label: 'مشهدها', line: AYAH_PARTS.scenes.line, art: 'scenes', open: () => openScene(scene) }))),
    ...own('place', section => placeDoor(key, section)),
    ...own('gharib', () => ({ label: 'كلماتها', line: AYAH_PARTS.words.line, art: 'words', open: part('words') })),
    ...own('trees', () => ({ label: 'متشابهاتها', line: 'آيات تشبهها لفظًا', art: 'trees', open: () => openTreesOf(key) })),
    ...own('compare', () => ({ label: 'المقارنة', line: AYAH_PARTS.compare.line, art: 'compare', open: targets.length === 1 ? () => openCompare(targets[0]) : part('compare') })),
    ...own('irab', () => ({ label: 'إعرابها', line: AYAH_PARTS.irab.line, art: 'irab', open: part('irab') })),
    ...own('balagha', () => ({ label: 'بلاغتها', line: AYAH_PARTS.balagha.line, art: 'balagha', open: part('balagha') })),
    ...own('qiraat', () => ({ label: 'قراءاتها', line: 'قرأ بها النبي ﷺ', art: 'qiraat', open: () => goTo({ pathname: '/qiraat', params: { ayah: key } }) })),
    ...own('opening', ({ card }) => ({ label: 'فاتحة السورة', line: 'بأي كلام بدأت', art: 'openings', open: () => goTo({ pathname: '/opening-kind', params: { at: card } }) })),
    ...own('oath', ({ oath }) => ({ label: 'القسم', line: AYAH_PARTS.oath.line, art: 'oaths', open: hasOathReadings(oath) ? part('oath') : () => goTo({ pathname: '/oath-part', params: { at: oath } }) })),
    ...own('topic', () => ({ label: 'مسار السورة', line: AYAH_PARTS.topic.line, art: 'order', open: part('topic') })),
    { label: 'في المصحف', line: `الصفحة ${num(pageOfAyah(key) ?? 0)}`, art: 'mushaf', open: () => openMushaf(key) },
  ];
}
