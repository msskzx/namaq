import { openingCards, type OpeningCard } from '@shared/quran/openingKinds';
import { buildOaths, type OathView } from '@shared/quran/oaths';
import { ayahOf } from './branches';
import { ayahMushafWords } from './mushaf';

let openings: OpeningCard[] | undefined;
export const openingList = () => (openings ??= openingCards(ayahOf));

let oaths: OathView[] | undefined;
export const oathList = () => (oaths ??= [...buildOaths('allah', ayahMushafWords), ...buildOaths('others', ayahMushafWords)]);
