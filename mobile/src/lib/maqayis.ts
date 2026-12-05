import { readBook, bookState, useBooks } from '@/lib/books';
import { useLoaded } from '@/lib/hooks/useLoaded';
import type { MaqayisData } from '@shared/lexicon/maqayis';

// see docs/plans/muajam.md
export function useMaqayis(): MaqayisData | null {
  useBooks();
  const on = bookState('maqayis') === 'on';
  const data = useLoaded(on ? 'maqayis' : null, () => readBook<MaqayisData>('maqayis').then(book => book ?? false));
  return data || null;
}
