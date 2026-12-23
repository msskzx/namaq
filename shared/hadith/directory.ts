import type { AppForty } from '../hadith';
import type { SahihIndex } from '../sahih';
import forty from '../data/hadith/forty.json';
import bukhari from '../data/hadith/bukhari.json';
import muslim from '../data/hadith/muslim.json';

const directory = { forty: forty as AppForty, indexes: { bukhari: bukhari as SahihIndex, muslim: muslim as SahihIndex } };
export const hadithDirectory = () => directory;
