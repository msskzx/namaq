import { describe, expect, it } from 'vitest';
import { bookPagesOf, searchBook, type BookEntry } from '../bookReader';
import { matchesQuery, namesHay } from '../tarajimLine';
import { searchBattles } from '../battles/battle';
import { searchForty } from '../hadith';
import { searchPlaces } from '../prayer';
import { searchAyat, indexAyat } from './ayahSearch';
import { holdsTyped, namesApart, typedOrApart } from './joinedNames';
import corpus from './quranText/corpus';
import { holdsTerms } from './searchAll';

describe('namesApart', () => {
  it('puts the space back in a name typed as one word', () => {
    const names = {
      ابوبكر: 'ابو بكر', أبوبكر: 'أبو بكر', عبدالله: 'عبد الله', امسلمة: 'ام سلمة', ابنعمر: 'ابن عمر', بنيقريظة: 'بني قريظة',
      ابوبكرالصديق: 'ابو بكر الصديق', ابنابيطالب: 'ابن ابي طالب', 'عمربن الخطاب': 'عمر بن الخطاب', عبدالرحمنبنعوف: 'عبد الرحمن بن عوف',
      رسولالله: 'رسول الله', امالبنين: 'ام البنين',
    };
    for (const [joined, apart] of Object.entries(names)) expect(namesApart(joined), joined).toBe(apart);
  });

  it('leaves a word that ends in a pronoun, but not a name that begins with its letters', () => {
    for (const typed of ['ابوها', 'أبيها', 'امهم', 'ابنهما', 'بناتهن', 'ابوكم', 'ابونا']) expect(namesApart(typed), typed).toBeNull();
    expect(namesApart('امهانئ')).toBe('ام هانئ');
    expect(namesApart('ابوهاشم')).toBe('ابو هاشم');
  });

  it('leaves a word that is no joined name, and a name that is already apart', () => {
    for (const typed of ['ابوه', 'امه', 'عبده', 'مالك', 'البنات', 'قال', 'ابو بكر', '', 'Abu Bakr']) expect(namesApart(typed), typed).toBeNull();
  });
});

describe('holdsTyped', () => {
  it('finds the name side by side, also after a joined letter', () => {
    expect(holdsTyped('اقبل ابو بكر', 'ابوبكر')).toBe(true);
    expect(holdsTyped('رضي الله عن عمر وابو بكر', 'ابوبكر')).toBe(true);
    expect(holdsTyped('لعبد الله', 'عبدالله')).toBe(true);
  });

  it('does not find its parts when another word ends with the first or stands between them', () => {
    expect(holdsTyped('قام هانئ', 'امهانئ')).toBe(false);
    expect(holdsTyped('ابو حفص وبكر', 'ابوبكر')).toBe(false);
  });
});

it('reads a name apart only when nothing is found as typed', () => {
  const asked: string[] = [];
  const find = (texts: string[]) => typedOrApart('عبدالله', typed => { asked.push(typed); return texts.filter(text => text.includes(typed)); });
  expect(find(['عبدالله'])).toEqual(['عبدالله']);
  expect(asked).toEqual(['عبدالله']);
  expect(find(['عبد الله'])).toEqual(['عبد الله']);
});

describe('every search finds a name typed as one word', () => {
  it('a person by the kunya or the name', () => {
    const hay = namesHay({ name: 'أبو بكر الصديق', fullName: { text: 'عَبْدُ اللَّهِ بنُ عُثْمَانَ' }, kunya: [{ text: 'أبو بكر' }], laqab: [] });
    for (const typed of ['ابوبكر', 'أبوبكر', 'عبدالله', 'ابوبكر الصديق', 'عبدالله بن عثمان']) expect(matchesQuery(hay, typed), typed).toBe(true);
    expect(matchesQuery(hay, 'ابوهريرة')).toBe(false);
  });

  it('a hadith, a story and a battle', () => {
    const entry = { heading: 'الحديث التاسع', companion: 'أَبِي هُرَيْرَةَ عَبْدِ الرَّحْمَنِ بْنِ صَخْرٍ', text: 'ما نهيتكم عنه فاجتنبوه' };
    expect(searchForty([entry], 'عبدالرحمن')).toEqual([entry]);
    expect(holdsTerms('أبو بكر يدفع عقبة عن النبي ﷺ', 'ابوبكر')).toBe(true);
    const battles = [{ name: 'غزوة بني قريظة' }, { name: 'غزوة بني النضير' }];
    expect(searchBattles(battles, 'بنيقريظة')).toEqual([battles[0]]);
  });

  it('a book, with its harakat and without the joined و', () => {
    const entries: BookEntry[] = [{ surah: 1, from: 1, to: 1, text: 'جَاءَ عُمَرُ وَأَبُو بَكْرٍ، وَقَامَ هَانِئٌ' }];
    const matches = (typed: string) => searchBook(entries, bookPagesOf(entries, [[0, 0, 1, 1]]), typed).hits.map(hit => hit.match);
    expect(matches('ابوبكر')).toEqual(['أَبُو بَكْرٍ']);
    expect(matches('امهانئ')).toEqual([]);
  });

  it('the mushaf and the cities', () => {
    const found = (query: string) => searchAyat(indexAyat(corpus.ayat), query, Infinity).hits.map(({ key, from, to }) => [key, from, to]);
    expect(found('ابنمريم')).toEqual(found('ابن مريم'));
    expect(found('بنياسرائيل').length).toBeGreaterThan(0);
    expect(searchPlaces('المدينةالمنورة').map(place => place.name)).toEqual(['المدينة المنورة']);
  });
});
