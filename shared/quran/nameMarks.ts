import { plainName } from './normalize';

export const markUnder = (name: string) => /[\u0650\u064d]/.test(name);

export function marksOver(name: string): 'none' | 'one' | 'stacked' {
  if (/\u0651\u064f|\u064f\u0651/.test(name)) return 'stacked';
  return plainName(name) === name ? 'none' : 'one';
}
