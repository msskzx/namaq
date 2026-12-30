import { describe, expect, it, vi } from 'vitest';
import type { ChoiceKind } from './choiceKinds';

// see docs/plans/quiz-pools.md
const WHOLE = 0.9;
const BIG = 500;
const READS_PER_PERSON = 300;

type Count = { name: string; size: number; touched: Set<number>; reads: number };

function counted(name: string, items: unknown[]): Count {
  const count: Count = { name, size: items.length, touched: new Set(), reads: 0 };
  items.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    items[index] = new Proxy(item, {
      get(target, key) {
        if (counting) {
          count.touched.add(index);
          count.reads++;
        }
        return Reflect.get(target, key, target);
      },
    });
  });
  return count;
}

function countedWords(name: string, ayat: { words: string[] }[]): Count {
  const count: Count = { name, size: ayat.length, touched: new Set(), reads: 0 };
  ayat.forEach((ayah, index) => {
    ayah.words = new Proxy(ayah.words, {
      get(target, key) {
        if (counting) {
          count.touched.add(index);
          count.reads++;
        }
        return Reflect.get(target, key, target);
      },
    });
  });
  return count;
}

let counting = false;

const history = await import('../history');
vi.doMock('../history', () => history);
const directory = await import('../lexicon/directory');
const peopleData = await import('../peopleDirectory');
const quran = await import('../quran/quranData');
const books = await import('../hadith/directory');
const pools = await import('./poolReader');
const sira = await import('./sira');
vi.doMock('../lexicon/directory', () => directory);
vi.doMock('../peopleDirectory', () => peopleData);
vi.doMock('../quran/quranData', () => quran);
vi.doMock('../hadith/directory', () => books);
vi.doMock('./poolReader', () => pools);
vi.doMock('./sira', () => sira);

async function freshKinds() {
  vi.resetModules();
  const mukhtar = directory.mukhtarDirectory();
  const entries: Count = { name: 'Mukhtar entries', size: mukhtar.size(), touched: new Set(), reads: 0 };
  const original = mukhtar.entry;
  const spy = vi.spyOn(mukhtar, 'entry').mockImplementation(index => {
    if (counting) entries.touched.add(index);
    return original(index);
  });
  const corpus = (await import('../quran/quranText/corpus')).default;
  const groups = (await import('../quran/mutashabih/data')).mutashabihGroups();
  const people = peopleData.allPeople();
  const counts = { whole: [entries, countedWords('ayah words', corpus.ayat), counted('mutashabih groups', groups)], people: counted('people', people) };
  counting = true;
  const { CHOICE_KINDS } = await import('./kinds');
  const { seededRandom } = await import('./feedQuiz');
  counting = false;
  const onLoad = flagged(counts);
  return { spy, counts, onLoad, kinds: CHOICE_KINDS as ChoiceKind[], seededRandom };
}

type Counts = { whole: Count[]; people: Count };

function flagged(counts: Counts): string[] {
  const found: string[] = [];
  for (const count of counts.whole) if (count.size >= BIG && count.touched.size >= WHOLE * count.size) found.push(`reads ${count.touched.size} of ${count.size} ${count.name}`);
  if (counts.people.reads > READS_PER_PERSON * counts.people.size) found.push(`reads each person ${Math.round(counts.people.reads / counts.people.size)} times`);
  for (const count of [...counts.whole, counts.people]) {
    count.touched.clear();
    count.reads = 0;
  }
  return found;
}

async function scans(id: string): Promise<string[]> {
  const { spy, counts, kinds, seededRandom } = await freshKinds();
  const kind = kinds.find(each => each.id === id)!;
  const found: string[] = [];
  for (const seed of [1, 2]) {
    counting = true;
    kind.questions({ range: null, filters: {} }, 'medium', seededRandom(seed), 1);
    kind.count({ range: null, filters: {} });
    counting = false;
    found.push(...flagged(counts));
  }
  spy.mockRestore();
  return [...new Set(found)];
}

describe('a quiz kind reads no whole book to ask one question or to count its questions; data-only work goes in writePools() (owner, 2026-12-07)', async () => {
  const { kinds, onLoad, spy } = await freshKinds();
  spy.mockRestore();

  it('loading the quiz kinds reads no whole book', () => {
    expect(onLoad, 'a module of a quiz kind scans a book at load: build this in writePools() (scripts/app/pools.ts)').toEqual([]);
  });

  for (const { id } of kinds) {
    it(id, async () => {
      expect(await scans(id), `${id}: build this in writePools() (scripts/app/pools.ts), then draw from pool()`).toEqual([]);
    }, 60_000);
  }
});
