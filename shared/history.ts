import battles from './data/battles/battles.json';
import places from './data/places.json';
import stories from './data/events/stories.json';
import life from './data/events/life.json';
import type { History } from './phoneHistory';

export const BATTLES = battles as History['battles'];
export const PLACES = places as unknown as History['places'];
export const allStories = () => stories as History['stories'];
export const allLife = () => life as History['life'];
