import { describe, expect, it } from 'vitest';
import surahRows from './../data/quran/surahs.json';
import { partAt, surahStrip } from './surahRoute';
import { sectionStart, surahTopicsOf } from './surahTopics';

const divided = surahRows.filter(row => surahTopicsOf(row.number));

describe("the strip over a surah's topics («مسار السورة»)", () => {
  it('lays its pieces in order inside the surah, never on top of each other', () => {
    for (const { number, numberOfAyat } of divided) {
      const pieces = surahStrip(number);
      pieces.forEach((piece, i) => {
        expect(piece.from, `${number}`).toBeGreaterThanOrEqual(1);
        expect(piece.to, `${number}`).toBeLessThanOrEqual(numberOfAyat);
        expect(piece.from, `${number}`).toBeLessThanOrEqual(piece.to);
        if (i) expect(piece.from, `${number}`).toBeGreaterThan(pieces[i - 1].to);
      });
    }
  });

  it('gives every printed section with ayat a piece, once, in the book order', () => {
    for (const { number } of divided) {
      const held = surahStrip(number).flatMap(piece => piece.sections);
      const printed = surahTopicsOf(number)!.sections.flatMap((section, i) => (sectionStart(section) === undefined ? [] : [i]));
      expect(held, `${number}`).toEqual(printed);
    }
  });

  it('starts each piece at its first section, unless an earlier section already holds those ayat', () => {
    for (const { number } of divided) {
      const sections = surahTopicsOf(number)!.sections;
      surahStrip(number).forEach((piece, i, pieces) => {
        const from = sectionStart(sections[piece.sections[0]])!;
        expect(piece.from, `${number}`).toBe(i && from <= pieces[i - 1].to ? pieces[i - 1].to + 1 : from);
      });
    }
  });

  it('puts sections the book gives the same ayat into one piece (al-Ra\'d 14–29, four sections)', () => {
    expect(surahStrip(13).find(piece => piece.from === 14)).toEqual({ sections: [4, 5, 6, 7], from: 14, to: 29 });
  });

  it('leaves the ayat no section names out of every piece (al-Fatiha\'s basmala, al-An\'am 21)', () => {
    expect(surahStrip(1)[0].from).toBe(2);
    expect(surahStrip(6).some(piece => piece.from <= 21 && piece.to >= 21)).toBe(false);
  });
});

describe('the part of a section that holds an ayah', () => {
  it('finds al-Baqara 255 in «قِصص الإحياء والإماتة», and no part without an ayah', () => {
    const section = surahTopicsOf(2)!.sections[2];
    expect(section.parts![partAt(section, 255)].title).toBe('قِصص الإحياء والإماتة');
    expect(partAt(section, undefined)).toBe(-1);
  });
});
