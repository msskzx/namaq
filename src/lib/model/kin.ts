import { HARAKAT, matchForm } from './span';
import type { KinKind } from './types';

export function kinKindOf(exact: string): KinKind | undefined {
  const words = matchForm(exact).replace(HARAKAT, '').replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/);
  if (words.length !== 2) return undefined;
  const female = /^[ول]?(?:ابنة|بنت)$/.test(words[0]);
  if (!female && !/^[ول]?(?:لابن|ابن)$/.test(words[0])) return undefined;
  if (/^عم(?:ة|ت)/.test(words[1])) return female ? 'BINT_AMMA' : 'IBN_AMMA';
  if (/^عم/.test(words[1])) return female ? 'BINT_AMM' : 'IBN_AMM';
  return undefined;
}
