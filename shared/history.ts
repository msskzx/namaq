import type { AppBattle } from './battles/battle';
import type { Place } from './battles/places';
import type { AppStory } from './stories/story';
import type { AppLife } from './events/life';

export type History = { battles: AppBattle[]; stories: AppStory[]; life: AppLife; places: Record<string, Place> };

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
