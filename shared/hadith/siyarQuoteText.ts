import held from '../data/siyarQuotes.json';
import { siyarQuote as heldQuote } from './reportText';
import type { Passage } from '../bookText';

export const siyarQuote = (text: string, url: string): Passage[] | undefined => heldQuote(text, url, held);
