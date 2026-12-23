import people from './data/tarajim/people.json';
import type { AppPerson } from './tarajim';

export const allPeople = () => people as AppPerson[];
