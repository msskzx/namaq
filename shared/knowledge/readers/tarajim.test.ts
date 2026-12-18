import { expect,it } from 'vitest';
import people from '../../data/tarajim/people.json';
import type { AppPerson } from '../../tarajim';
import { tarajim } from './tarajim';

it('uses stable bookmarks and existing Arabic search rules',()=>{
  const reader = tarajim(people as AppPerson[]);
  expect(reader.bookmark('retired',new Map())).toBeUndefined();
  const id = reader.people[0].slug;
  expect(reader.bookmark('retired',new Map([['retired',id]]))?.slug).toBe(id);
  expect(reader.search('عُمَر')).toEqual(reader.search('عمر'));
});

it('rejects unsupported schemas',async()=>{
  const {shadowTarajim} = await import('./tarajim');
  expect(()=>shadowTarajim({getAllSync:()=>[]})).toThrow(/unsupported/);
});
