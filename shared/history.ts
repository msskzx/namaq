import type { AppBattle } from './battles/battle';
import type { NamedPlace, Place } from './battles/places';
import type { PlaceTies } from './placeTies';
import type { AppStory } from './stories/story';
import type { AppLife } from './events/life';

export type History = { battles: AppBattle[]; stories: AppStory[]; life: AppLife; places: Record<string, Place>; unpinned: Record<string, NamedPlace>; placeTies: PlaceTies };

export const BATTLES: AppBattle[] = [];
export const PLACES: Record<string, Place> = {};
let current: History | undefined;

export function installHistory(data: History) {
  if (!data.stories.length || !data.battles.length || !Object.keys(data.life).length) throw Error('Incomplete phone history');
  BATTLES.splice(0, BATTLES.length, ...data.battles);
  for (const key of Object.keys(PLACES)) delete PLACES[key];
  Object.assign(PLACES, data.places);
  current = data;
}

function opened() {
  if (!current) throw Error('History has not opened');
  return current;
}

export const allStories = () => opened().stories;
export const allLife = () => opened().life;
export const placeTies = () => opened().placeTies;
export const unpinned = () => opened().unpinned;
export const placeOf = (slug: string): NamedPlace | undefined => opened().places[slug] ?? opened().unpinned[slug];
export const placeSlugOf = (name: string) => [opened().places, opened().unpinned].flatMap(Object.entries).find(([, place]) => place.name === name)?.[0];
