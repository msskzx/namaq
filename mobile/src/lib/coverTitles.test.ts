import { describe, expect, it } from 'vitest';
import { APP_BOOKS } from '@shared/books';
import { BOOK_COVERS, COVER_LINES } from '@shared/covers';
import titles from './coverTitles.json';

describe('the covers of books', () => {
  it.each(APP_BOOKS)('$id shows its whole title', ({ id, title }) => {
    expect(BOOK_COVERS[id].join(' ')).toBe(title);
  });

  it('has a drawing for every line, and no other', () => {
    expect(Object.keys(titles).sort()).toEqual([...COVER_LINES].sort());
  });
});
