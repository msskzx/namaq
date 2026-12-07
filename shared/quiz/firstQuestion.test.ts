import { describe, expect, it, vi } from 'vitest';
import type { ChoiceKind } from './choiceKinds';

// see docs/plans/quiz-pools.md
const SLOW_KINDS = ['COMPARE', 'RECITE', 'LEXICON_ROOT', 'TARAJIM_NASAB_FILL', 'TARAJIM_VIRTUE'];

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

async function freshKinds() {
  vi.resetModules();
  const mukhtar = (await import('../data/lexicon/mukhtar')).default;
  const corpus = (await import('../quran/quranText/corpus')).default;
  const { groups } = await import('../quran/mutashabih/data');
  const people = (await import('../data/tarajim/people.json')).default as unknown[];
  const counts = { whole: [counted('Mukhtar entries', mukhtar.entries), countedWords('ayah words', corpus.ayat), counted('mutashabih groups', groups)], people: counted('people', people) };
  counting = true;
  const { CHOICE_KINDS } = await import('./kinds');
  const { seededRandom } = await import('./feedQuiz');
  counting = false;
  const onLoad = flagged(counts);
  return { counts, onLoad, kinds: CHOICE_KINDS as ChoiceKind[], seededRandom };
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
  const { counts, kinds, seededRandom } = await freshKinds();
  const kind = kinds.find(each => each.id === id)!;
  const found: string[] = [];
  for (const seed of [1, 2]) {
    counting = true;
    kind.questions({ range: null, filters: {} }, 'medium', seededRandom(seed), 1);
    counting = false;
    found.push(...flagged(counts));
  }
  return [...new Set(found)];
}

describe('a quiz kind reads no whole book to ask one question; data-only work goes in quizPools() (owner, 2026-12-07)', async () => {
  const { kinds, onLoad } = await freshKinds();
  const ids = kinds.map(kind => kind.id);

  it('loading the quiz kinds reads no whole book', () => {
    expect(onLoad, 'a module of a quiz kind scans a book at load: build this in quizPools() (shared/quiz/pools.ts)').toEqual([]);
  });

  it('knows every slow kind it excuses', () => {
    for (const id of SLOW_KINDS) expect(ids, id).toContain(id);
  });

  for (const id of ids) {
    it(id, async () => {
      const found = await scans(id);
      if (SLOW_KINDS.includes(id)) expect(found, `${id} no longer scans a whole book on one question: take it off SLOW_KINDS`).not.toEqual([]);
      else expect(found, `${id}: build this in quizPools() (shared/quiz/pools.ts), then draw from POOLS`).toEqual([]);
    }, 60_000);
  }
});
