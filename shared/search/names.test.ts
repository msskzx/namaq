import { describe, expect, it } from 'vitest';
import { nameSearch } from './names';

type Person = { name: string; kunya?: string[]; nasab?: string };
const find = nameSearch<Person>(({ name, kunya, nasab }) => [name, kunya, nasab]);
const named = (people: Person[], query: string) => find(people, query).map(({ name }) => name);
const list = (...names: string[]) => names.map(name => ({ name }));

describe('the search of a list of names', () => {
  const kulthum: Person[] = [
    { name: 'أبو عبيدة بن الجراح' }, { name: 'الزبير بن العوام' }, { name: 'البراء بن مالك' },
    { name: 'كلثوم بن الهدم', nasab: 'كُلْثُوْمُ بنُ الهِدْمِ بنِ امْرِئِ القَيْسِ' }, { name: 'خديجة', kunya: ['أم المؤمنين'], nasab: 'خديجة بنت خويلد بن كلاب' },
    { name: 'أم كلثوم بنت محمد' }, { name: 'أم كلثوم بنت عقبة' },
  ];

  it('puts the names that begin with the typed words first, also before the last word is finished (owner, 2026-12-24)', () => {
    expect(named(kulthum, 'ام ك')).toEqual(['أم كلثوم بنت محمد', 'أم كلثوم بنت عقبة', 'خديجة']);
    expect(named(kulthum, 'ام كلثوم')).toEqual(['أم كلثوم بنت محمد', 'أم كلثوم بنت عقبة']);
    expect(named(kulthum, 'كلثوم')).toEqual(['كلثوم بن الهدم', 'أم كلثوم بنت محمد', 'أم كلثوم بنت عقبة']);
  });

  it('puts words side by side before the same words apart, and a finished word before a longer one', () => {
    expect(named(list('زيد بن أرقم بن ثابت', 'زيد بن ثابت'), 'زيد ثابت')).toEqual(['زيد بن ثابت', 'زيد بن أرقم بن ثابت']);
    expect(named(list('عمرو بن العاص', 'عمر بن الخطاب'), 'عمر')).toEqual(['عمر بن الخطاب', 'عمرو بن العاص']);
  });

  it('puts the shown name before the kunya, and the kunya before the nasab', () => {
    const people = [{ name: 'سعد', nasab: 'سعد بن حفص' }, { name: 'عمر', kunya: ['أبو حفص'] }, { name: 'حفص' }];
    expect(named(people, 'حفص')).toEqual(['حفص', 'عمر', 'سعد']);
  });

  it('counts «عبد الله» as one name, so the son of Umar comes before a son of Amr', () => {
    expect(named(list('سهيل بن عمرو', 'عبد الله بن عمر'), 'ابن عمر')).toEqual(['عبد الله بن عمر', 'سهيل بن عمرو']);
  });

  it('puts a name that is just what was typed before a longer one', () => {
    expect(named(list('بدر الأولى', 'بدر'), 'بدر')).toEqual(['بدر', 'بدر الأولى']);
  });

  it('parts with the weight only the names that the words leave equal', () => {
    const weighed = nameSearch<Person & { pages: number }>(({ name }) => [name], ({ pages }) => pages);
    const people = [{ name: 'خالد بن البكير', pages: 1 }, { name: 'أم خالد', pages: 90 }, { name: 'خالد بن الوليد', pages: 18 }];
    expect(weighed(people, 'خالد').map(({ name }) => name)).toEqual(['خالد بن الوليد', 'خالد بن البكير', 'أم خالد']);
    expect(weighed(people, '')).toEqual(people);
  });

  it.each([
    ['أبي هريرة', 'أبو هريرة'], ['ابا هريره', 'أبو هريرة'], ['ابوهريرة', 'أبو هريرة'], ['«أبو هريرة»،', 'أبو هريرة'],
    ['ابن عباس', 'عبد الله بن عباس'], ['عبدالله ابن عباس', 'عبد الله بن عباس'], ['عايشه', 'عائشة بنت أبي بكر'], ['اسماء بنت ابو بكر', 'أسماء بنت أبي بكر'],
    ['الحمزة', 'حمزة'], ['زبير', 'الزبير بن العوام'], ['الخطاب عمر', 'عمر بن الخطاب'],
  ])('finds %s', (typed, name) => {
    const people = list('أبو هريرة', 'عبد الله بن عباس', 'عائشة بنت أبي بكر', 'أسماء بنت أبي بكر', 'حمزة', 'الزبير بن العوام', 'عمر بن الخطاب');
    expect(named(people, typed)).toEqual([name]);
  });

  it('keeps the order of the list for an empty query and for equal names, and finds nothing for other letters', () => {
    const people = list('زيد بن ثابت', 'زيد بن أرقم');
    expect(find(people, ' ')).toEqual(people);
    expect(find(people, 'زيد')).toEqual(people);
    expect(find(people, 'ززز')).toEqual([]);
    expect(find(people, 'رقم')).toEqual([]);
  });
});
