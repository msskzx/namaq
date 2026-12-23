import { openContent as install, phoneDb } from '../scripts/graph/openContent';
import { allPeople } from '../shared/phonePeople';
import { allStories } from '../shared/phoneHistory';

export { phoneDb };
export { BATTLES } from '../shared/phoneHistory';
export let people: ReturnType<typeof allPeople>;
export let stories: ReturnType<typeof allStories>;

export async function openContent() {
  await install();
  people = allPeople();
  stories = allStories();
}
