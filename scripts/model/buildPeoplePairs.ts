import { writeFileSync } from 'node:fs';
import { peoplePairs } from '../../shared/peoplePairs';
import type { AppBattle } from '../../shared/battles/battle';
import type { AppLife } from '../../shared/events/life';
import type { AppPerson } from '../../shared/tarajim';
import people from '../../shared/data/tarajim/people.json';
import life from '../../shared/data/events/life.json';
import battles from '../../shared/data/battles/battles.json';

writeFileSync('shared/peoplePairs.json', `${JSON.stringify(peoplePairs(people as AppPerson[], life as AppLife, battles as AppBattle[]))}\n`);
