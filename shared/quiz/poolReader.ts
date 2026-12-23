import quizzes from './pools.json';
import feed from '../feedLists.json';
import { allPeople } from '../peopleDirectory';
import { once } from '../once';
import { tiesFor } from '../peoplePairs';
import pairs from '../peoplePairs.json';
import type { PhonePools, QuizPools } from './poolData';

const ties = once(() => tiesFor(allPeople()));
const all: PhonePools = { ...quizzes as unknown as QuizPools, feed, get ties() { return ties(); }, pairs };

export function pool<K extends keyof PhonePools>(kind: K): PhonePools[K] {
  return all[kind];
}
