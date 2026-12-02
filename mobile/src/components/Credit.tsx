import { factSources, type PersonFact } from '@shared/tarajim';
import Reference from '@/ui/Reference';
import { sourcesOf } from '@/ui/SourceLine';
import type { Palette } from '@/lib/theme';

export function Credit({ facts, palette, quotes = false }: { facts: PersonFact[]; palette: Palette; quotes?: boolean }) {
  return <Reference sources={sourcesOf(factSources(facts, quotes))} palette={palette} />;
}
