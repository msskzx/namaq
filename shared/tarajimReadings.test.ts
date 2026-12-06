import { describe, expect, it } from 'vitest';
import { agesOf, placesOf, yearsOf } from './tarajimReadings';
import type { PersonFact } from './tarajim';

const said = (value: number | undefined, text: string, by: string[] = []) => ({ id: text, text, refs: [], by, ...(value === undefined ? {} : { value }) }) as PersonFact;

describe('a fact the book gives more than once, on a person card (owner, 2026-12-05: option أ, values joined with «أو», who said each only in the sources sheet)', () => {
  it('names each death year once, in the book\'s order, and no sayer', () => {
    const years = [said(74, 'سَنَةَ أَرْبَعٍ وَسَبْعِيْنَ', ['سالم بن عبد الله']), said(73, 'سَنَةَ ثَلاَثٍ وَسَبْعِيْنَ', ['ضمرة بن ربيعة']), said(73, 'سَنَةَ ثَلاَثٍ وَسَبْعِيْنَ', ['أبو نعيم'])];
    expect(yearsOf(years)).toBe('سنة ٧٤ أو ٧٣هـ');
    expect(yearsOf(years)).not.toMatch(/سالم|ضمرة|نعيم|عند|قال/u);
  });

  it('counts the unit once, after the last age', () => {
    expect(agesOf([said(84, 'أربعا وثمانين'), said(87, 'سبعا وثمانين'), said(85, 'خمسا وثمانين')])).toBe('٨٤ أو ٨٧ أو ٨٥ سنة');
    expect(agesOf([said(63, 'عن ثلاث وستين سنة', ['أبو معشر'])])).toBe('٦٣ سنة');
  });

  it('keeps a value the book gives only in words, and a place without its «ب»', () => {
    expect(yearsOf([said(undefined, 'فِي خِلاَفَةِ عُثْمَانَ')])).toBe('في خلافة عثمان');
    expect(placesOf([said(undefined, 'بِالمَدِيْنَةِ'), said(undefined, 'بالمدينة')])).toBe('المدينة');
  });
});
