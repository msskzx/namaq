import { describe, expect, it } from 'vitest';
import { ayatAt, peopleAt, type PlaceTies } from './placeTies';

const ref = (text: string) => ({ text, cite: 'الإتقان' });

const ties: PlaceTies = {
  ayat: [
    { ayah: '16:126', place: 'uhud', refs: [ref('نزلت بأحد')] },
    { ayah: '16:127', place: 'uhud', refs: [ref('نزلت بأحد')] },
    { ayah: '2:196', place: 'uhud', refs: [ref('رواية أخرى')] },
    { ayah: '2:196', place: 'hudaybiyah', refs: [ref('نزلت بالحديبية')] },
  ],
  people: [
    { person: 'bilal', place: 'damascus', kind: 'DIED_AT', disputed: false, refs: [ref('توفي بدمشق')] },
    { person: 'bilal', place: 'daraya', kind: 'DIED_AT', disputed: false, refs: [ref('بداريا')] },
    { person: 'bilal', place: 'daraya', kind: 'LIVED_AT', disputed: true, refs: [ref('نزل داريا')] },
    { person: 'bilal', place: 'hijaz', kind: 'ORIGIN', disputed: false, refs: [ref('أصله من الحجاز')] },
    { person: 'bilal', place: 'sarat', kind: 'ORIGIN', disputed: false, refs: [ref('من مولدي السراة')] },
    { person: 'khawlan', place: 'daraya', kind: 'LIVED_AT', disputed: false, refs: [ref('خولان')] },
  ],
};

describe('ayatAt', () => {
  it('puts ayat told by the same words on one card', () => {
    expect(ayatAt(ties, 'uhud')[0]).toEqual({ keys: ['16:126', '16:127'], refs: [ref('نزلت بأحد')] });
  });

  it('shows the other views of an ayah after the one about this place', () => {
    expect(ayatAt(ties, 'hudaybiyah')).toEqual([{ keys: ['2:196'], refs: [ref('نزلت بالحديبية'), ref('رواية أخرى')] }]);
  });
});

describe('peopleAt', () => {
  it('marks a place of death as disputed when another place is told too', () => {
    expect(peopleAt(ties, 'damascus')).toEqual([{ kind: 'DIED_AT', rows: [{ person: 'bilal', disputed: true, refs: [ref('توفي بدمشق')] }] }]);
  });

  it('marks an origin as disputed when another origin is told too', () => {
    expect(peopleAt(ties, 'hijaz')).toEqual([{ kind: 'ORIGIN', rows: [{ person: 'bilal', disputed: true, refs: [ref('أصله من الحجاز')] }] }]);
  });

  it('marks living in a place as disputed only when its own report is', () => {
    const lived = peopleAt(ties, 'daraya').find(({ kind }) => kind === 'LIVED_AT');
    expect(lived?.rows.map(({ person, disputed }) => [person, disputed])).toEqual([['bilal', true], ['khawlan', false]]);
  });
});
