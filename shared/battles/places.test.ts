import { BATTLES } from '../history';
import { describe, expect, it } from 'vitest';
import { GEONAMES, LANDMARKS, PLACES } from './places';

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

  it('takes every pin from GeoNames records it links, never from coordinates of our own', () => {
    shown.forEach(key => {
      const records = PLACES[key].refs.filter(ref => ref.cite.startsWith(GEONAMES));
      expect(records.length, key).toBeGreaterThan(0);
      records.forEach(ref => expect(ref.url, key).toMatch(/^https:\/\/www\.geonames\.org\/\d+$/));
    });
  });
});

it('quotes the location source on a battle map, even when the same book also reports the battle', () => {
  const shown = BATTLES.flatMap(battle => battle.place ?? []);
  expect(shown.length).toBeGreaterThan(0);
  for (const place of shown) {
    const pin = Object.values(PLACES).find(p => p.name === place.name);
    expect(place.quote?.text, place.name).toBeTruthy();
    expect(pin?.refs, place.name).toContainEqual(place.quote);
  }
});
