import { spellSigns } from './signs';
import { skeleton } from './irabUkbari';
import type { TurathPage } from './itqanBalagha';
import type { AyatSpan, StoryWords, ToldData, ToldStory } from '../../shared/quran/prophets/told';

// see docs/plans/prophet-stories.md
type Ayat = { surah: number; from: number; to?: number; words?: [number, number]; page?: number };
type Place = { vol: number; page: number };
type Span = { first: string; last: string; page: number; vol?: number; book?: 'bukhari'; number?: number; print?: [ours: string, printed: string][] };
type Scene = { ayah: Ayat; at?: Place; title: [number, number]; explain: Span[]; beside?: true; others: Ayat[]; picture: { words: string; draws: string } | null };
export type StoryFile = { style: string; scenes: Scene[]; places: (Ayat & Place)[]; hadith: { number: number; page: number }[]; headings?: (Span & { scenes: number[] })[] };

export type Books = { bidaya: (vol: number, page: number) => string; bukhari: (vol: number, page: number) => string; ayah: (key: string) => readonly string[] | undefined };

const BUKHARI_VOLUME = 4;
const NEAR = 2;
const QUOTED = 4;

const plain = (text: string) => text.replace(/[^ء-غف-ي\s]/g, '').replace(/[أإآ]/g, 'ا').split(/\s+/).filter(Boolean);
const clean = (text: string) => text.normalize('NFC').replace(/;/g, '؛');
const bones = (text: string) => text.replace(/[^ء-ۭ\s]/g, ' ').split(/\s+/).map(skeleton).filter(Boolean);

export function readPages(pages: readonly TurathPage[]): (vol: number, page: number) => string {
  const held = new Map<string, string>();
  for (const { vol, page, text } of pages) {
    const words = clean(text.replace(/<[^>]+>/g, '')).trim();
    const key = `${vol}/${page}`;
    const before = held.get(key);
    if (before?.includes(words)) continue;
    held.set(key, before ? `${before}\n${words}` : words);
  }
  return (vol, page) => held.get(`${vol}/${page}`) ?? '';
}

function find(words: readonly string[], wanted: readonly string[], from = 0): number[] {
  const found: number[] = [];
  for (let i = from; i + wanted.length <= words.length; i++) if (wanted.every((word, j) => words[i + j] === word)) found.push(i);
  return found;
}

function wordsOn(text: string) {
  const words: { word: string; plain: string }[] = [];
  for (const token of text.split(/\s+/).filter(Boolean)) {
    const letters = plain(token).join('');
    const last = words.at(-1);
    if (letters || !last) words.push({ word: token, plain: letters });
    else last.word += ` ${token}`;
  }
  return words;
}

function cut(span: Span, books: Books): StoryWords {
  const vol = span.vol ?? BUKHARI_VOLUME;
  const page = (at: number) => wordsOn((span.book ? books.bukhari : books.bidaya)(vol, at));
  const own = page(span.page);
  const words = [...own, ...page(span.page + 1)];
  const letters = words.map(each => each.plain);
  const starts = find(letters, plain(span.first)).filter(at => at < own.length);
  if (starts.length !== 1) throw new Error(`${vol}/${span.page}: «${span.first}» opens ${starts.length} spans`);
  const [end] = find(letters, plain(span.last), starts[0]);
  if (end === undefined) throw new Error(`${vol}/${span.page}: «${span.last}» does not close the span`);
  let text = spellSigns(words.slice(starts[0], end + plain(span.last).length).map(each => each.word).join(' ')).replace(/ ?[،؛:]$/, '');
  for (const [ours, printed] of (span.print ?? []).map(pair => pair.map(clean))) {
    if (text.split(ours).length !== 2) throw new Error(`${vol}/${span.page}: «${ours}» is not once in the span`);
    text = text.replace(ours, printed);
  }
  return span.book ? [vol, span.page, text, span.number!] : [vol, span.page, text];
}

const span = ({ surah, from, to = from, words }: Ayat): AyatSpan => (words ? [surah, from, to, words] : [surah, from, to]);

function wordsOf({ surah, from, to = from }: Ayat, books: Books): string[] {
  return Array.from({ length: to - from + 1 }, (_, i) => {
    const words = books.ayah(`${surah}:${from + i}`);
    if (!words) throw new Error(`no ayah ${surah}:${from + i}`);
    return [...words];
  }).flat();
}

function checkQuoted(ayat: Ayat, { vol, page }: Place, books: Books) {
  const near = ` ${Array.from({ length: 2 * NEAR + 1 }, (_, i) => books.bidaya(vol, page - NEAR + i)).flatMap(bones).join(' ')} `;
  const words = wordsOf(ayat, books).slice(...(ayat.words ?? [])).map(skeleton).filter(Boolean);
  const run = Math.min(QUOTED, words.length);
  if (!Array.from({ length: words.length - run + 1 }, (_, i) => words.slice(i, i + run).join(' ')).some(part => near.includes(` ${part} `)))
    throw new Error(`${ayat.surah}:${ayat.from} is not quoted near ${vol}/${page}`);
}

export function tellStory(file: StoryFile, books: Books): ToldStory {
  const scenes = file.scenes.map((scene): ToldStory['scenes'][number] => {
    const explain = scene.explain.map(each => cut(each, books));
    const own = scene.explain.find(each => !each.book);
    const at = scene.at ?? (own && { vol: own.vol!, page: own.page });
    const name = `${scene.ayah.surah}:${scene.ayah.from}`;
    if (!at) throw new Error(`${name}: say where the book quotes it`);
    checkQuoted(scene.ayah, at, books);
    for (const other of scene.others) checkQuoted(other, { vol: at.vol, page: other.page ?? at.page }, books);
    const words = wordsOf(scene.ayah, books);
    const [from, until] = scene.title;
    if (from >= until || until > words.length) throw new Error(`${name}: the title leaves the ayah`);
    if (scene.picture) {
      const said = bones([words.join(' '), ...explain.map(each => each[2])].join(' ')).join(' ');
      if (!said.includes(bones(scene.picture.words).join(' '))) throw new Error(`${name}: the picture's words «${scene.picture.words}» are not in the scene`);
    }
    return { ayat: span(scene.ayah), title: scene.title, explain, others: scene.others.map(span), ...(scene.beside ? { beside: true as const } : {}), ...(scene.picture ? { drawn: true as const } : {}) };
  });
  for (const place of file.places) checkQuoted(place, place, books);
  for (const { number, page } of file.hadith) {
    const printed = String(number).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
    if (!new RegExp(`(?<![٠-٩])${printed}(?![٠-٩])`).test(books.bukhari(BUKHARI_VOLUME, page))) throw new Error(`hadith ${number} is not on ${BUKHARI_VOLUME}/${page}`);
  }
  const headed = file.headings?.flatMap(each => each.scenes) ?? [];
  if (headed.length && (headed.length !== scenes.length || headed.some((scene, i) => scene !== i + 1))) throw new Error('the headings do not hold every scene once, in order');
  const headings = file.headings?.map(each => ({ words: cut(each, books), from: each.scenes[0] - 1 }));
  return { scenes, places: file.places.map(span), hadith: file.hadith.map(each => each.number), ...(headings?.length ? { headings } : {}) };
}

function joinPlaces(places: readonly (Ayat & Place)[]): (Ayat & Place)[] {
  const joined: (Ayat & Place)[] = [];
  for (const place of places) {
    const last = (each: Ayat) => each.to ?? each.from;
    const same = joined.findIndex(each => each.surah === place.surah && !each.words && !place.words && each.from <= last(place) && place.from <= last(each));
    if (same < 0) joined.push(place);
    else joined[same] = { ...joined[same], from: Math.min(joined[same].from, place.from), to: Math.max(last(joined[same]), last(place)) };
  }
  return joined;
}

export function joinParts(files: Readonly<Record<string, StoryFile>>): Record<string, StoryFile> {
  const joined: Record<string, StoryFile> = {};
  for (const [name, file] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const slug = name.replace(/-\d+$/, '');
    const before = joined[slug];
    const seen = before?.hadith.map(({ number }) => number) ?? [];
    joined[slug] = before ? {
      style: before.style,
      scenes: [...before.scenes, ...file.scenes],
      places: joinPlaces([...before.places, ...file.places]),
      hadith: [...before.hadith, ...file.hadith.filter(({ number }) => !seen.includes(number))],
      headings: [...before.headings ?? [], ...(file.headings ?? []).map(each => ({ ...each, scenes: each.scenes.map(scene => scene + before.scenes.length) }))],
    } : file;
  }
  return joined;
}

export const tellAll = (files: Readonly<Record<string, StoryFile>>, books: Books): ToldData =>
  Object.fromEntries(Object.entries(files).map(([slug, file]) => {
    try { return [slug, tellStory(file, books)]; } catch (error) { throw new Error(`${slug}: ${(error as Error).message}`); }
  }));
