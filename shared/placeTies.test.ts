import { describe, expect, it } from 'vitest';
import { ayatAt, contested, peopleAt, placesOfPerson, tiesOfAyah, type PlaceTies } from './placeTies';

const ref = (text: string) => ({ text, cite: 'الإتقان' });

const ties: PlaceTies = {
  within: [{ place: 'daraya', outer: 'damascus' }, { place: 'aleppo', outer: 'al-sham' }, { place: 'damascus', outer: 'al-sham' }],
  ayat: [
    { ayah: '16:126', place: 'uhud', refs: [ref('نزلت بأحد')] },
    { ayah: '16:127', place: 'uhud', refs: [ref('نزلت بأحد')] },
    { ayah: '2:196', place: 'uhud', refs: [ref('رواية أخرى')] },
    { ayah: '2:196', place: 'hudaybiyah', refs: [ref('نزلت بالحديبية')] },
  ],
  people: [
    { person: 'bilal', place: 'damascus', kind: 'DIED_AT', disputed: false, refs: [ref('توفي بدمشق')] },
    { person: 'bilal', place: 'daraya', kind: 'DIED_AT', disputed: false, refs: [ref('بداريا')] },
    { person: 'bilal', place: 'aleppo', kind: 'DIED_AT', disputed: false, refs: [ref('بحلب')] },
    { person: 'bilal', place: 'daraya', kind: 'LIVED_AT', disputed: true, refs: [ref('نزل داريا')] },
    { person: 'bilal', place: 'hijaz', kind: 'ORIGIN', disputed: false, refs: [ref('أصله من الحجاز')] },
    { person: 'bilal', place: 'sarat', kind: 'ORIGIN', disputed: false, refs: [ref('من مولدي السراة')] },
    { person: 'khawlan', place: 'daraya', kind: 'LIVED_AT', disputed: false, refs: [ref('خولان')] },
  ],
};

describe('ayatAt', () => {
  it('puts ayat told by the same words on one card', () => {
    expect(ayatAt(ties, 'uhud')[0]).toEqual({ keys: ['16:126', '16:127'], disputed: false, refs: [ref('نزلت بأحد')] });
  });

  it('separates ayat with the same place quotation when only one is disputed', () => {
    const ayat = [{ ...ties.ayat[0], disputed: true }, ties.ayat[1]];
    expect(ayatAt({ ...ties, ayat }, 'uhud')).toMatchObject([
      { keys: ['16:126'], disputed: true },
      { keys: ['16:127'], disputed: false },
    ]);
  });

  it('shows the other views of an ayah after the one about this place', () => {
    expect(ayatAt(ties, 'hudaybiyah')).toEqual([{ keys: ['2:196'], disputed: true, refs: [ref('نزلت بالحديبية'), ref('رواية أخرى')] }]);
  });
});

describe('contested', () => {
  it('distinguishes complementary place and time reports from explicit disagreement', () => {
    const event = { slug: 'banu-al-mustaliq', name: 'غزوة بني المصطلق', kind: 'battle' as const };
    const place = { ayah: '5:6', place: 'al-bayda', refs: [ref('نزلت بالبيداء')] };
    const during = { ayah: '5:6', event, refs: [ref('في غزوة بني المصطلق')] };
    expect(contested([place, during])).toBe(false);
    expect(ayatAt({ ...ties, ayat: [place, during] }, place.place)).toMatchObject([{ keys: ['5:6'], disputed: false }]);
    expect(contested([{ ...place, disputed: true }, during])).toBe(true);
    expect(contested([place, during, { ...during, event: { ...event, slug: 'other' }, refs: [ref('رواية أخرى')] }])).toBe(true);
  });

  it('is an ayah whose places come from different words, not one told with its place and its event', () => {
    const both = ref('نزلت يوم الفتح في جوف الكعبة');
    expect(contested(tiesOfAyah(ties, '2:196'))).toBe(true);
    expect(contested([{ ayah: '4:58', place: 'al-kabah', refs: [both] }, { ayah: '4:58', event: { slug: 'fath-makkah', name: 'فتح مكة', kind: 'battle' }, refs: [both] }])).toBe(false);
    expect(contested(tiesOfAyah(ties, '16:126'))).toBe(false);
  });
});

describe('peopleAt', () => {
  it('marks a place of death as disputed when another place is told too', () => {
    expect(peopleAt(ties, 'damascus')).toEqual([{ kind: 'DIED_AT', rows: [{ person: 'bilal', disputed: true, refs: [ref('توفي بدمشق')] }] }]);
  });

  it('marks an origin as disputed when another origin is told too', () => {
    expect(peopleAt(ties, 'hijaz')).toEqual([{ kind: 'ORIGIN', rows: [{ person: 'bilal', disputed: true, refs: [ref('أصله من الحجاز')] }] }]);
  });

  it('does not mark a place of death when the other places told lie inside it', () => {
    const syria = { ...ties, people: [...ties.people, { person: 'bilal', place: 'al-sham', kind: 'DIED_AT' as const, disputed: false, refs: [ref('مات بالشام')] }] };
    const marked = (place: string) => peopleAt(syria, place).find(({ kind }) => kind === 'DIED_AT')?.rows[0].disputed;
    expect([marked('al-sham'), marked('damascus')]).toEqual([false, true]);
  });

  it('marks living in a place as disputed only when its own report is', () => {
    const lived = peopleAt(ties, 'daraya').find(({ kind }) => kind === 'LIVED_AT');
    expect(lived?.rows.map(({ person, disputed }) => [person, disputed])).toEqual([['bilal', true], ['khawlan', false]]);
  });
});

describe('placesOfPerson', () => {
  const rowsOf = (person: PlaceTies['people']) => placesOfPerson({ ...ties, people: person }, 'bilal').map(({ kind, disputed, rows }) => [kind, disputed, rows.map(row => row.place)]);
  const death = (place: string) => ({ person: 'bilal', place, kind: 'DIED_AT' as const, disputed: false, refs: [ref(place)] });

  it('gathers his places under each tie, and marks the tie when the places told differ', () => {
    expect(rowsOf(ties.people)).toEqual([['ORIGIN', true, ['hijaz', 'sarat']], ['LIVED_AT', true, ['daraya']], ['DIED_AT', true, ['damascus', 'daraya', 'aleppo']]]);
  });

  it('does not mark a city and the land around it', () => {
    expect(rowsOf([death('damascus'), death('al-sham')])).toEqual([['DIED_AT', false, ['damascus', 'al-sham']]]);
  });
});

it('keeps conflicting places disputed even when the same judgment accompanies both reports', () => {
  const judgment = { ...ref('وهذا صحيح'), judgment: { scope: 'report' as const, support: [ref('نزلت بأحد')] } };
  const accounts = tiesOfAyah(ties, '2:196').map(tie => ({ ...tie, refs: [...tie.refs, judgment] }));
  expect(contested(accounts)).toBe(true);
});
