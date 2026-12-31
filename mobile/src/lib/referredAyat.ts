import { CALIPHS, type CaliphTextKey } from '@shared/scenes/caliphs';
import type { QuizSource } from '@shared/quiz/sources';
import { caliphPageLinks } from '@shared/scenes/links';
import { once } from '@shared/once';

/** An ayah that refers to a person, as the hadith drawn with it tells: no report we hold says it came down about them. */
export type ReferredAyah = { key: string; person: string; hadith: { key: CaliphTextKey; cite: string } };

export const referredAyat = once((): ReferredAyah[] => CALIPHS.flatMap(caliph => caliph.pages.flatMap((page, at) => (page.ayah
  ? caliphPageLinks(caliph, at).flatMap(link => ('person' in link ? [{ key: page.ayah!.key, person: link.person, hadith: { key: page.text, cite: page.ref } }] : []))
  : []))));

export function hadithSource({ hadith: { cite } }: ReferredAyah): QuizSource {
  const at = cite.lastIndexOf(' ');
  return { book: cite.slice(0, at), at: cite.slice(at + 1) };
}
