import { tieItem } from './feedItems';
import type { AppBattle } from './battles/battle';
import type { AppLife } from './events/life';
import { personLifeItems } from './events/lifeTimeline';
import { livesPairs, meetItems } from './peopleCards';
import { nasabPairs } from './quiz/nasabMeet';
import { inAppOrder, type AppPerson } from './tarajim';
import { linkedPairs, peopleGraph } from './tarajimGraph';

export type PeoplePairs = { nasab: Record<string, string[]>; meet: string[]; lives: string[] };

export function peoplePairs(people: AppPerson[], life: AppLife, battles: readonly AppBattle[]): PeoplePairs {
  const nasab: Record<string, string[]> = {};
  for (const [a, b] of nasabPairs(people)) (nasab[a] ??= []).push(b);
  const app = inAppOrder(people);
  const battleOf = (slug: string) => battles.find(battle => battle.slug === slug);
  return {
    nasab,
    meet: meetItems(app, nasabPairs(app), peopleGraph(people)),
    lives: livesPairs(new Map(app.map(person => [person.slug, personLifeItems(person, life[person.slug] ?? [], battleOf)]))),
  };
}

export function tiesFor(people: AppPerson[]) {
  return linkedPairs(peopleGraph(inAppOrder(people))).map(({ a, b }) => tieItem(a, b));
}
