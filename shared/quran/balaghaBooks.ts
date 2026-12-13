import itqan from '../data/quran/itqanBalagha';
import terms from '../data/quran/balaghaTerms';
import { itqanAt, type ItqanParagraph } from './itqanBalagha';
import { itqanSureAyat } from './ayahNotes';
import { chapterTitle, examplesOf, exampleWords, itqanExample, searchTerms, termNamed, termOfParagraph, termsByChapter, type BalaghaTerm, type TermExample } from './balaghaTerms';

export const itqanParagraphsAt = (key: string) => itqanAt(itqan, key);
export const itqanParagraphTerm = (paragraph: Pick<ItqanParagraph, 'kind' | 'heading'>) => termOfParagraph(itqan, paragraph);
export const itqanAyat = () => itqanSureAyat(itqan);
export const itqanChapter = (kind: number) => chapterTitle(itqan, kind);
export const balaghaExampleAt = (entry: number) => itqanExample(itqan, entry);
export const balaghaExamples = (term: Pick<BalaghaTerm, 'name' | 'quotes'>) => examplesOf(itqan, term);
export const balaghaExampleWords = (example: Pick<TermExample, 'entry'>, key: string) => exampleWords(itqan, example, key);

export const balaghaTerms = (): readonly BalaghaTerm[] => terms.terms;
export const balaghaTermNamed = (name: string) => termNamed(terms, name);
export const balaghaTermsFound = (query: string) => searchTerms(terms, query);
export const balaghaChapters = () => termsByChapter(terms);
