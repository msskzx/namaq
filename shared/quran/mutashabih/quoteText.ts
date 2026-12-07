import quotes from '../../data/quran/mutashabihQuotes';
import { quoteWords } from './bookAnswer';
import type { Passage } from '../../bookText';

export const mutashabihQuote = (id: string): Passage[] | undefined => quoteWords(id, quotes);
