import { factSources, type PersonFact } from '@shared/tarajim';
import Reference from '@/ui/Reference';
import { sourcesOf } from '@/ui/SourceLine';
import { uniqueSources, withNote, type QuizSource } from '@shared/quiz/sources';
import type { Palette } from '@/lib/theme';

export function Credit({ facts, palette, quotes = false, note, first = [] }: { facts: PersonFact[]; palette: Palette; quotes?: boolean; note?: string; first?: QuizSource[] }) {
  const sources = sourcesOf(uniqueSources([...first, ...factSources(facts, quotes)]));
  return <Reference sources={note ? withNote(sources, note) : sources} palette={palette} />;
}
