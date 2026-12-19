import { readFileSync } from 'node:fs';
import { bukhariNamed, bukhariPlaces, type RosterPlace } from '@shared/battles/roster';

function badrChapter(others: readonly { slug: string; name: string }[], edition: string, people: string) {
  const { kitabs } = JSON.parse(readFileSync(edition, 'utf8')) as { kitabs: { said?: string[] }[] };
  const chapter = kitabs.flatMap(kitab => kitab.said ?? []).find(text => text.includes('حُرُوفِ الْمُعْجَمِ') && text.includes('بِلَالُ بْنُ رَبَاحٍ'));
  if (!chapter) throw new Error(`al-Bukhari's names of the people of Badr are not in ${edition}`);
  const entries = JSON.parse(readFileSync(people, 'utf8')) as { slug: string; name: string; nasab?: string[] }[];
  const known = new Set(entries.map(entry => entry.slug));
  return { chapter, named: [...entries, ...others.filter(other => !known.has(other.slug))] };
}

/**
 * Where al-Bukhari names each person in «تسمية من سُمّي من أهل بدر», read from our edition: the battle rosters keep his
 * order inside each letter (owner, 2026-12-04; docs/release-plan.md).
 */
export function badrPlaces(others: readonly { slug: string; name: string }[] = [], edition = 'data/hadith/sahih/bukhari.json', people = 'shared/data/tarajim/people.json'): Record<string, RosterPlace> {
  const { chapter, named } = badrChapter(others, edition, people);
  return bukhariPlaces(chapter, named);
}

/** The people al-Bukhari names in «تسمية من سُمّي من أهل بدر»: a source for the Badr roster (see docs/data-pipelines.md). */
export function badrNamed(others: readonly { slug: string; name: string }[] = [], prefer: ReadonlySet<string> = new Set(), edition = 'data/hadith/sahih/bukhari.json', people = 'shared/data/tarajim/people.json') {
  const { chapter, named } = badrChapter(others, edition, people);
  return bukhariNamed(chapter, named, prefer);
}
