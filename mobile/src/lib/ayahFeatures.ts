import { useMemo } from 'react';
import type { KashshafData } from '@shared/quran/kashshaf';
import type { UkbariData } from '@shared/quran/irab';
import { ayahSections, sectionOn, type AyahSection } from './ayahPage';
import { bookState, readBook, useBooks } from './books';
import { useLoaded } from './hooks/useLoaded';

export function useAyahSections(key: string | null): AyahSection[] {
  useBooks();
  const kashshaf = useLoaded(key && bookState('kashshaf') === 'on' ? 'kashshaf' : null, () => readBook<KashshafData>('kashshaf'));
  const ukbari = useLoaded(key && bookState('ukbari') === 'on' ? 'ukbari' : null, () => readBook<UkbariData>('ukbari'));
  const sections = useMemo(() => (key ? ayahSections(key, { kashshaf, ukbari }) : []), [key, kashshaf, ukbari]);
  return sections.filter(sectionOn);
}
