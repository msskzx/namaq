import { factSources, type PersonFact } from '@shared/tarajim';
import Reference from '@/ui/Reference';
import { sourcesOf } from '@/ui/SourceLine';
import { withNote } from '@shared/quiz/sources';
import type { Palette } from '@/lib/theme';

export function Credit({ facts, palette, quotes = false, note }: { facts: PersonFact[]; palette: Palette; quotes?: boolean; note?: string }) {
  const sources = sourcesOf(factSources(facts, quotes));
  return <Reference sources={note ? withNote(sources, note) : sources} palette={palette} />;
}
