import { peoplePairs } from '../../shared/peoplePairs';
import type { AppBattle } from '../../shared/battles/battle';
import type { AppLife } from '../../shared/events/life';
import type { AppPerson } from '../../shared/tarajim';
import people from '../../shared/data/tarajim/people.json';
import life from '../../shared/data/events/life.json';
import battles from '../../shared/data/battles/battles.json';
import { type Outputs, writeBuild } from '../build/manifest';

export const peoplePairsOutputs = (): Outputs => ({
  'shared/peoplePairs.json': `${JSON.stringify(peoplePairs(people as AppPerson[], life as AppLife, battles as AppBattle[]))}\n`,
});

if (process.argv[1]?.endsWith('buildPeoplePairs.ts')) void writeBuild('model:people-pairs', ['shared/data/battles/battles.json', 'shared/data/events/life.json', 'shared/data/quran/surahs.json', 'shared/data/tarajim/nasabSlips.json', 'shared/data/tarajim/people.json'], peoplePairsOutputs);
