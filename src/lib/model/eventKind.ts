import { HARAKAT, matchForm } from './span';

export function saysExpedition(quote: string, word: 'غزوة' | 'سرية') {
  return matchForm(quote).replace(HARAKAT, '').split(/[^\p{L}]+/u).some(token => token.replace(/^[وف]?(?:ال)?/, '') === word);
}
