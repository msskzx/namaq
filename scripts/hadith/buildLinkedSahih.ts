import { type Outputs, writeBuild } from '../build/manifest';
import { LINKED_FILE, linkedSahih } from './linkedSahih';

export const linkedSahihOutputs = (): Outputs => ({ [LINKED_FILE]: `${JSON.stringify(linkedSahih())}\n` });

if (process.argv[1]?.endsWith('buildLinkedSahih.ts')) void writeBuild('hadith:linked', ['data/hadith/sahih', 'shared/data/events/stories.json', 'shared/data/tarajim/people.json', 'shared/data/hadith/forty.json', 'shared/data/quran/mutashabih.json', 'shared/data/quran/surahs.json'], linkedSahihOutputs);
