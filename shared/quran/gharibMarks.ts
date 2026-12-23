import marks from '../data/quran/gharibWords.json';
import type { GharibWordsData } from './gharib';

export const gharibMarks = () => marks as unknown as GharibWordsData;
