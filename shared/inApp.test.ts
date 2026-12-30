import { describe, expect, it } from 'vitest';
import siyar from '../data/books/siyar.json';
import { inBookOf } from './inApp';
import { siyarPlace } from './readerBooks';
import { siyarUrl } from './siyarPages';

describe('a reference opens the place it cites inside the app', () => {
  it('finds every printed page of the Siyar from its outside link', () => {
    const pages = siyar.breaks as [entry: number, at: number, part: number, page: number][];
    const lost = pages.filter(([, , part, page]) => {
      const read = inBookOf(siyarUrl(part, page));
      return !read || !('printed' in read) || read.book !== 'siyar' || read.printed !== siyarPlace(part, page);
    });
    expect(pages.length).toBeGreaterThan(0);
    expect(lost.map(([, , part, page]) => siyarPlace(part, page))).toEqual([]);
  });
});
