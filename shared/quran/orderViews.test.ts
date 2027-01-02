import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { PageBreak } from '../bookReader';
import { AYAT_ORDER, ORDER_VIEWS } from './orderViews';

type Book = { entries: [number, string, string?][]; breaks: PageBreak[] };
const book = (id: string): Book => JSON.parse(readFileSync(join(__dirname, `../../data/books/${id}.json`), 'utf8')) as Book;
const held = { itqan: book('itqan'), kirmani: book('kirmani') };

const pageOf = ({ entries, breaks }: Book, words: string) => {
  const entry = entries.findIndex(each => (each[2] ?? each[1]).includes(words));
  const at = entry < 0 ? -1 : (entries[entry][2] ?? entries[entry][1]).indexOf(words);
  return breaks.filter(each => each[0] === entry && each[1] <= at).at(-1)?.slice(2);
};

describe('the order of the surahs', () => {
  it('quotes each saying word for word from the page it names, in every book the app holds', () => {
    const sayings = [AYAT_ORDER, ...ORDER_VIEWS.flatMap(view => view.sayings)].filter(saying => saying.book in held);
    expect(sayings.length).toBeGreaterThan(0);
    for (const saying of sayings) expect(pageOf(held[saying.book as keyof typeof held], saying.text), saying.name).toEqual([saying.volume, saying.page]);
  });
});
