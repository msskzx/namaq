import { CALIPHS } from '@shared/quiz/groups';
import type { AppPerson } from '@shared/tarajim';
import type { PostArt } from '@/ui/headArt';
import { inDispute, PROPHET } from './tarajim';

const GROUP_ART: readonly (readonly [string, PostArt])[] = [
  ['the-ten-promised-paradise', 'the_ten'],
  ['mother-of-believers', 'mothers'],
  ['daughter-of-prophet', 'daughters'],
  ['naqib', 'naqibs'],
  ['al-sabiqoon', 'sabiqun'],
];

export const groupArt = (key: string): PostArt => GROUP_ART.find(([group]) => group === key)?.[1] ?? 'person';

export function personArt(person: AppPerson): PostArt {
  if (person.slug === PROPHET) return 'prophet';
  if (CALIPHS.some(slug => slug === person.slug)) return 'caliphs';
  const held = GROUP_ART.find(([group]) => person.titles.some(({ title }) => title === group) && !inDispute(person, group));
  return held?.[1] ?? 'person';
}
