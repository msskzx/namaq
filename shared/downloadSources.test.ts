import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { APP_BOOKS, bookUrl } from './books';
import { BOOK_VERSION } from './bookVersion';

it('downloads every optional book from a file the worker publishes', () => {
  const optional = APP_BOOKS.filter(book => !book.builtIn);
  expect(optional.length).toBeGreaterThan(0);
  for (const { id } of optional) {
    const [, path] = bookUrl(id).split(`https://namaq.msskzx.workers.dev/books/v${BOOK_VERSION}/`);
    expect(path && existsSync(path), id).toBe(true);
  }
});
