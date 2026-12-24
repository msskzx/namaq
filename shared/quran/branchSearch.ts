import { searchPhrases, textHolds, type Opening } from './branches';
import { typedOrApart } from './joinedNames';

export const ALL_KINDS = 'mutashabeh,pondering,words';

export const PAGE_KINDS = [{ id: 'mutashabeh', ar: 'في كتب المتشابهات', en: 'In the mutashabih books' }, { id: 'pondering', ar: 'تدبّر', en: 'Pondering' },
  { id: 'tanasub', ar: 'في كتب تناسب السور', en: 'In the surah-order books' }] as const;
export const PAGE_DEFAULT_KIND = 'mutashabeh';


export function searchSharedPhrases<T extends Opening>(phrases: T[], query: string): T[] {
  const byId = new Map(phrases.map(phrase => [phrase.id, phrase]));
  const searchable = phrases.map(phrase => ({ ...phrase, aliases: undefined }));
  return typedOrApart(query, typed => searchPhrases(searchable, typed).filter(phrase => /[a-z]/i.test(typed)
    ? phrase.textEn?.toLowerCase().includes(typed.trim().toLowerCase())
    : (['strict', 'loose'] as const).some(level => textHolds(phrase.text, typed, level))))
    .map(phrase => byId.get(phrase.id)!);
}
