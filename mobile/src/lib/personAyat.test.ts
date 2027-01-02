import { describe, expect, it, vi } from 'vitest';
import type { AppPerson } from '@shared/tarajim';
import { ayahSections } from './ayahPage';
import { peopleOfAyah } from './ayahDoors';
import { cardLead, itemSources, personAyat } from './personAyat';
import { referredAyat } from './referredAyat';
import { findPerson } from './tarajim';

vi.mock('./books', () => ({ bookState: () => 'on' }));
vi.mock('./ways', () => new Proxy({ __esModule: true } as Record<string, unknown>, { has: () => true, get: (_, name) => (name === 'then' ? undefined : () => {}) }));

const ABU_BAKR = findPerson('abu-bakr-as-siddiq')!;
const place = (key: string) => key.split(':').map(Number).reduce((surah, ayah) => surah * 1000 + ayah);
const cave = (person: AppPerson) => { const shown = personAyat(person); return { shown, cards: shown.items.filter(item => item.keys.includes('9:40')) }; };

describe("the ayat on a person's page (#2223)", () => {
  it('lists every ayah whose page opens the person as referred to, in the mushaf\'s order', () => {
    for (const { key, person } of referredAyat()) {
      const { items } = personAyat(findPerson(person)!);
      expect(peopleOfAyah(key, ayahSections(key)).map(({ slug }) => slug), key).toContain(person);
      expect(items.filter(item => item.keys.includes(key)), `${person} ${key}`).toHaveLength(1);
      const order = items.map(item => place(item.keys[0]));
      expect(order).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it('says al-Tawbah 40 refers to Abu Bakr, from al-Bukhari, and never that it came down about him', () => {
    const { shown, cards: [card] } = cave(ABU_BAKR);
    expect(shown.revealedMark(card)).toBe('تشير إليه');
    expect(cardLead(card, shown.revealedMark(card))).toContain('صحيح البخاري');
    expect(itemSources(card)).toEqual([{ book: 'صحيح البخاري', at: '٣٦٥٣' }]);
  });

  it('says al-Nur 22 came down about him, as the story of the slander tells, beside the ayat only quoted of him', () => {
    const { items, revealedMark } = personAyat(ABU_BAKR);
    expect(items.map(item => [item.keys[0], revealedMark(item)])).toEqual([['9:40', 'تشير إليه'], ['15:47', 'نزلت فيه'], ['24:22', 'نزلت فيه'], ['30:2', undefined]]);
  });

  it('counts a referred ayah in the title, so a person whose saved ayat all came down about them keeps the marks', () => {
    const saved = { ...ABU_BAKR.ayat[0], value: '24:22', kind: 'REVEALED_ABOUT' as const };
    const { shown } = cave({ ...ABU_BAKR, ayat: [saved] });
    expect(shown.title).toBe('آيات فيه');
    expect(shown.items.map(shown.revealedMark)).toEqual(['تشير إليه', 'نزلت فيه']);
    const hers = cave({ ...ABU_BAKR, sex: 'FEMALE' });
    expect(hers.shown.revealedMark(hers.cards[0])).toBe('تشير إليها');
  });

  it('shows an ayah once when a saved fact names it too, as the saved fact', () => {
    const saved = { ...ABU_BAKR.ayat[0], value: '9:40', kind: 'REVEALED_ABOUT' as const };
    const { cards } = cave({ ...ABU_BAKR, ayat: [saved] });
    expect(cards).toHaveLength(1);
    expect(cards[0].referred).toBeUndefined();
  });
});
