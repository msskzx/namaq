import quotes from '../../data/quran/mutashabihQuotes';
import answers from '../../data/quran/mutashabihAnswers';
import { cardAnswers } from './bookAnswer';

export const mutashabihAnswers = (citations: { id: string }[]) => cardAnswers(citations, answers, quotes.cited);
