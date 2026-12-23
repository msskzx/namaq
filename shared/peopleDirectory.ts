import type { AppPerson } from './tarajim';

let directory: AppPerson[] | undefined;

export function installPeople(people: AppPerson[]) {
  if (!people.length) throw Error('No biographies in the phone database');
  directory = people;
}

export function allPeople() {
  if (!directory) throw Error('The biography directory has not opened');
  return directory;
}
