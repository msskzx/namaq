import { expect, it } from 'vitest';
import { searchBattles } from '@shared/battles/battle';
import { BATTLES, placeOf } from '@shared/history';
import { placesFound } from './mapPlaces';

it.each([
  ['ctesiphon', 'توسفون'], ['ctesiphon', 'الطيسفون'], ['hunayn', 'وادي الشرائع'],
  ['madinah', 'طيبة'], ['makkah', 'مكة المكرمة'], ['makkah', 'أم القرى'], ['nakhlah', 'نخلة اليمانية'],
])('finds %s and its battles by the recorded name %s', (slug, alias) => {
  const name = placeOf(slug)!.name;
  expect(placesFound(alias)).toContainEqual(expect.objectContaining({ name, alias }));
  const battles = BATTLES.filter(battle => battle.place?.name === name);
  expect(searchBattles(BATTLES, alias)).toEqual(expect.arrayContaining(battles));
});

it('keeps a canonical result unique and a place without coordinates reachable', () => {
  const makkah = placesFound('مكة').filter(place => place.name === 'مكة');
  expect(makkah).toHaveLength(1);
  expect(makkah[0]).not.toHaveProperty('alias');
  expect(placesFound('حراء').some(place => place.name === 'حراء' && !place.at)).toBe(true);
});
