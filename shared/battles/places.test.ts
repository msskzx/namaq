import { BATTLES } from '../history';
import { describe, expect, it } from 'vitest';
import { placeWords } from '../hadith/reportText';
import { GEONAMES, LANDMARKS, placeQuote, PLACES } from './places';

describe('the places on the battle maps', () => {
  const shown = Object.keys(PLACES);

  it('has a record for every landmark the maps show', () => {
    LANDMARKS.forEach(key => expect(PLACES[key], key).toBeDefined());
  });

  it('names, for every pin, a book that places it, in the book’s own words with a link to its page', () => {
    shown.forEach(key => {
      const books = PLACES[key].refs.filter(ref => !ref.cite.startsWith(GEONAMES));
      expect(books.length, key).toBeGreaterThan(0);
      books.forEach(ref => {
        expect(ref.text, key).not.toBe('');
        expect(ref.url, key).toMatch(/^https:\/\/shamela\.ws\/book\/\d+\/\d+$/);
      });
    });
  });

  it('opens every place page with the words of a book of places it can name', () => {
    shown.forEach(key => expect(() => placeWords(placeQuote(PLACES[key].refs)!), key).not.toThrow());
  });

  it('shows a modern book that says where the place is today before Yaqut, whose words on old Basra speak of al-Khuraybah', () => {
    expect(placeQuote(PLACES['old-basra'].refs)!.cite).toMatch(/^مجلة لغة العرب/);
  });

  it('takes every pin from GeoNames records it links, never from coordinates of our own', () => {
    shown.forEach(key => {
      const records = PLACES[key].refs.filter(ref => ref.cite.startsWith(GEONAMES));
      expect(records.length, key).toBeGreaterThan(0);
      records.forEach(ref => expect(ref.url, key).toMatch(/^https:\/\/www\.geonames\.org\/\d+$/));
    });
  });
});

it('says where a battle was in the words of a book of places, never in a report of the battle', () => {
  const shown = BATTLES.filter(battle => battle.place);
  expect(shown.length).toBeGreaterThan(0);
  for (const { slug, place } of shown) {
    const pin = Object.values(PLACES).find(p => p.name === place!.name);
    expect(place!.quote?.text, slug).toBeTruthy();
    expect(pin?.refs, slug).toContainEqual(place!.quote);
    expect(place!.quote!.cite, slug).not.toMatch(/^سير أعلام النبلاء/);
  }
  const line = (slug: string) => BATTLES.find(battle => battle.slug === slug)?.place?.quote?.text;
  expect(line('khandaq')).toBe('طيبة، هي مدينة رسول الله ﷺ');
  expect(line('mutah')).toBe('مؤتة: بلدة أردنية، تقع جنوب الكرك غير بعيدة منها');
});
