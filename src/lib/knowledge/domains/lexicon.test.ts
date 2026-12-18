import { expect,it } from 'vitest';
import { lexicon } from './lexicon';

it('keeps homographs and direct entry evidence across the dictionaries',()=>{
  const a = lexicon('maqayis');
  const b = lexicon('mukhtar');
  expect(a.exact("تلب").filter(e=>!e.id)).toHaveLength(2);
  const matches = a.exact('بني');
  expect(matches.length).toBeGreaterThan(1);
  expect(new Set(matches.map(e=>e.id)).size).toBe(matches.length);
  expect(a.exact('كتب')[0].id).not.toBe(b.exact('كتب')[0].id);
  expect(b.exact('كَتَبَ')).toEqual([]);
  expect(b.lookup('ابد')?.heading).toBe('ءبد');
  expect(b.lookup('ابد')).not.toHaveProperty('root');
  expect(a.lookup('__proto__')).toBeUndefined();
});
