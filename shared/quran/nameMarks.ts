import { plainName } from './normalize';

export function marksOver(name: string): 'none' | 'one' | 'stacked' {
  if (/\u0651\u064f|\u064f\u0651/.test(name)) return 'stacked';
  return plainName(name) === name ? 'none' : 'one';
}
