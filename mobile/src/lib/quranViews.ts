import { openingCardOf, openingCards, type OpeningCard } from '@shared/quran/openingKinds';
import { OATH_ALL, SUYUTI_OATH_CARDS } from '@shared/quran/oathReadings';
import { buildOaths, type OathView } from '@shared/quran/oaths';
import { ayahOf } from './branches';
import { ayahMushafWords } from './mushaf';

let openings: OpeningCard[] | undefined;
const ownOpenings = () => {
  const cards = openingCards(ayahOf);
  const at = cards.findIndex(card => SUYUTI_OATH_CARDS.has(card.id));
  return [...cards.slice(0, at), openingCardOf(OATH_ALL, ayahOf), ...cards.slice(at).filter(card => !SUYUTI_OATH_CARDS.has(card.id))];
};
export const openingList = () => (openings ??= ownOpenings());

let oaths: OathView[] | undefined;
export const oathList = () => (oaths ??= [...buildOaths('allah', ayahMushafWords), ...buildOaths('others', ayahMushafWords)]);
