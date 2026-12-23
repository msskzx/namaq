import type { HeldQuotes } from '../siyarCites';
import { siyarQuote as heldQuote } from './reportText';
import type { Passage } from '../bookText';

let held: HeldQuotes = {};

export function installQuotes(quotes: HeldQuotes) {
  held = quotes;
}

export const siyarQuote = (text: string, url: string): Passage[] | undefined => heldQuote(text, url, held);
