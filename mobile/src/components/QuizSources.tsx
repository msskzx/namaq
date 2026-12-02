import Reference from '@/ui/Reference';
import { sourcesOf } from '@/ui/SourceLine';
import type { QuizSource } from '@shared/quiz/sources';
import type { Palette } from '@/lib/theme';

export default function QuizSources({ sources, palette }: { sources?: QuizSource[]; palette: Palette }) {
  return <Reference sources={sourcesOf(sources ?? [])} palette={palette} />;
}
