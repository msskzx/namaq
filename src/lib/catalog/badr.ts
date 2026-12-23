import { bukhariNamed } from '@shared/battles/roster';
import { sahihBook } from './sahihText';

export function badrNamed(people: readonly { slug: string; name: string }[], prefer: ReadonlySet<string>) {
  const chapter = sahihBook('bukhari').kitabs.flatMap(kitab => kitab.said)
    .find(text => text.includes('حُرُوفِ الْمُعْجَمِ') && text.includes('بِلَالُ بْنُ رَبَاحٍ'));
  if (!chapter) throw Error('Missing Bukhari roster chapter');
  return bukhariNamed(chapter, people, prefer);
}
