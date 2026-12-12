import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import people from '@shared/data/tarajim/people.json';
import stored from '@shared/data/tarajim/tarjama.json';
import { SIYAR_PAGES } from '@shared/siyarCites';
import { tarjamaOf, type TarjamaBook } from './tarjama';

const book = stored as unknown as TarjamaBook;
const pageOf = (volume: number, page: number) => {
  const path = join(SIYAR_PAGES, `v${volume}`, `${page}.md`);
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
};
const bare = (text: string) => text.replace(/\(\s*[٠-٩]+\s*\)|\*|\s/gu, '');
const NEXT_ENTRY = /^[٠-٩]+(?: - |\s*\n\s*\n- )|^\[- /mu;

describe("a person's «ترجمته»: al-Dhahabi's whole entry, in his order (owner, 2026-12-12)", () => {
  it('is rebuilt from the printed pages for every person with an entry outside the two sira volumes', () => {
    const shown = (people as { slug: string; entry: { volume: number; number?: string; from: string } }[]).filter((person) => tarjamaOf(person, pageOf));
    expect(shown.length).toBeGreaterThan(0);
    expect(Object.keys(book.entries).sort()).toEqual(shown.map((person) => person.slug).sort());
    for (const person of shown) expect(book.entries[person.slug], person.slug).toEqual(tarjamaOf(person, pageOf));
  });

  it("keeps every word of each page, leaving out only the editor's note marks and the entry's number", () => {
    for (const [slug, entry] of Object.entries(book.entries)) {
      for (const [page, text] of entry.pages) expect(bare(pageOf(entry.volume, page)!).includes(bare(text)), `${slug} ${entry.volume}/${page}`).toBe(true);
    }
  });

  it('opens with the heading and stops before the next entry', () => {
    for (const [slug, entry] of Object.entries(book.entries)) {
      const name = (people as { slug: string; entry: { volume: number } }[]).find((person) => person.slug === slug)!;
      expect(entry.volume, slug).toBe(name.entry.volume);
      entry.pages.forEach(([, text], at) => expect(NEXT_ENTRY.test(text) && !(at === 0 && /^\[- /u.test(text)), `${slug}: runs into the next entry`).toBe(false));
      expect(entry.pages.at(-1)![1].length, slug).toBeGreaterThan(0);
    }
  });
});
