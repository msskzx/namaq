import { describe, expect, it } from 'vitest';
import { allPeople } from '@shared/peopleDirectory';
import { phoneDb } from '../../../scripts/graph/openContent';
import { siyarPages } from './siyarPages';
import type { TarjamaEntry } from '@shared/tarjamaText';
import { tarjamaOf } from './tarjama';

const people = allPeople();
const entries = Object.fromEntries(phoneDb.prepare('SELECT person AS id, siyar FROM app_biography WHERE siyar IS NOT NULL').all()
  .map(row => [JSON.parse(String(row.id))[1], JSON.parse(String(row.siyar))])) as Record<string, TarjamaEntry>;
const pages = siyarPages();
const bare = (text: string) => text.replace(/\(\s*[٠-٩]+\s*\)|\*|\s/gu, '');
const plain = (text: string) => text.replace(/[ً-ْٰ]/gu, '').trim();
const NEXT_ENTRY = /^[٠-٩]+(?: - |\s*\n\s*\n- )|^\[- /mu;
const persons = people as { slug: string; entry: { volume: number; number?: string; from: string } }[];
const lastLine = (slug: string) => entries[slug].pages.at(-1)![1].split('\n').at(-1)!;

describe("a person's «ترجمته»: al-Dhahabi's whole entry, in his order (owner, 2026-12-12)", () => {
  it('is rebuilt from the printed pages for every person with an entry outside the two sira volumes', () => {
    const shown = persons.filter((person) => tarjamaOf(person, pages));
    expect(shown.length).toBeGreaterThan(0);
    expect(Object.keys(entries).sort()).toEqual(shown.map((person) => person.slug).sort());
    for (const person of shown) expect(entries[person.slug], person.slug).toEqual(tarjamaOf(person, pages));
  });

  it("keeps every word of each page, leaving out only the editor's note marks, the entry's number and his chapter headings", () => {
    for (const [slug, entry] of Object.entries(entries)) {
      for (const [page, text] of entry.pages) {
        const printed = bare(`${pages.page(entry.volume, page - 1) ?? ''}${pages.page(entry.volume, page)!}`);
        let at = 0;
        for (const line of text.split('\n')) {
          const found = printed.indexOf(bare(line), at);
          expect(found, `${slug} ${entry.volume}/${page}: «${line.slice(0, 40)}»`).toBeGreaterThanOrEqual(at);
          at = found + bare(line).length;
        }
        expect(text.split('\n').some((line) => line.startsWith('[')), `${slug}: editor's heading`).toBe(false);
      }
    }
  });

  it("stops before the next entry, the words that lead into it, a group line between entries, and the copyists' notes at a volume's end", () => {
    for (const slug of Object.keys(entries)) {
      entries[slug].pages.forEach(([, text]) => expect(NEXT_ENTRY.test(text), `${slug}: runs into the next entry`).toBe(false));
      const [lastPage, lastText] = entries[slug].pages.at(-1)!;
      const continued = !lastText.includes('\n') && !/[.؟!»)]\s*$/u.test(pages.page(entries[slug].volume, lastPage - 1)!.trim());
      if (!continued) expect(plain(lastLine(slug)), slug).not.toMatch(/:$|^و$/u);
      expect(plain(lastLine(slug)).split(/\s+/u).length > 3 || /[.،؟!()]/u.test(lastLine(slug)), `${slug}: ends on «${lastLine(slug)}»`).toBe(true);
      expect(entries[slug].pages.some(([, text]) => /^(?:جاء في آخر المجلد|تم الجزء|بعونه -تعالى- وتوفيقه نجز)/mu.test(plain(text))), slug).toBe(false);
    }
  });

  it('opens with the words that lead into it, as «وأخوه:», before its heading', () => {
    const led = Object.values(entries).filter((entry) => /:$|^و$/u.test(plain(entry.pages[0][1].split('\n')[0])));
    expect(led.length).toBeGreaterThan(0);
  });

  it('refuses to build an entry over a page missing from our copy that the print does not skip', () => {
    const gap = { ...pages, page: (volume: number, page: number) => (volume === 6 && page === 389 ? undefined : pages.page(volume, page)) };
    expect(() => tarjamaOf(persons.find((person) => person.slug === 'abdullah-ibn-as-saib')!, gap)).toThrow(/missing/u);
  });
});
