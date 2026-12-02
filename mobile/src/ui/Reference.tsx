import { useLiftSources, type Source } from '@/ui/sourceSlot';
import SourceLine from '@/ui/SourceLine';
import type { Palette } from '@/lib/theme';

export type { Quote, Source } from '@/ui/sourceSlot';

export default function Reference({ sources, palette }: { sources: Source[]; palette: Palette }) {
  const lifted = useLiftSources(sources);
  if (lifted || !sources.length) return null;
  return <SourceLine sources={sources} palette={palette} small />;
}
