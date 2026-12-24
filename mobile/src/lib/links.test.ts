import { describe, expect, it, vi } from 'vitest';
import { linkKey } from '@shared/scenes/links';
import { bookPagesOf, spotOnPage, pageOfPrinted } from '@shared/bookReader';
import { headedEntries, type SiyarBookData } from '@shared/readerBooks';
import siyar from '../../../data/books/siyar.json';
import { hasTarjama } from '@shared/tarjamaText';
import { ayahSections } from './ayahPage';
import { allScenes, personOfEntry, scenesOf } from './links';
import { allPeople } from './tarajim';

vi.mock('./books', () => ({ bookState: () => 'on' }));

describe('pages that open each other', () => {
  it('every scene shows on the page of each ayah and hadith it draws', () => {
    for (const { id, links } of allScenes()) {
      expect(links.length, id).toBeGreaterThan(0);
      for (const link of links) {
        expect(scenesOf(link), `${id} ${linkKey(link)}`).toContain(id);
        if ('ayah' in link) expect(ayahSections(link.ayah).some(section => section.id === 'scene' && section.scene === id), `${id} ${link.ayah}`).toBe(true);
      }
    }
  });
  it("the entry a person's page opens in al-Siyar opens that person", () => {
    const book = siyar as unknown as SiyarBookData;
    const entries = headedEntries(book);
    const pages = bookPagesOf(entries, book.breaks);
    for (const person of allPeople().filter(each => hasTarjama(each.entry))) {
      const { number, volume, from } = person.entry;
      const page = pageOfPrinted(pages, volume, Number(from));
      const spot = page === null ? null : spotOnPage(entries, pages, page, number ? { head: `${number} - ` } : {});
      const entry = spot?.entry ?? pages[page!].slices.find(slice => slice.from === 0)?.entry;
      expect(entry === undefined ? undefined : personOfEntry(volume, Number(from), entries[entry].head)?.slug, person.slug).toBe(person.slug);
    }
  });
});
