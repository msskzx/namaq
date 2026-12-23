import { openContent as install, phoneDb } from '../scripts/graph/openContent';
import { allPeople } from '../shared/peopleDirectory';
import { allStories } from '../shared/history';

export { phoneDb };
export { BATTLES } from '../shared/history';
export let people: ReturnType<typeof allPeople>;
export let stories: ReturnType<typeof allStories>;

export async function openContent() {
  await install();
  people = allPeople();
  stories = allStories();
}
