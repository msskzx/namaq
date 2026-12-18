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

it('preserves both marriage directions and title filtering',()=>{
  const reader = tarajim(people as AppPerson[]);
  const title = reader.people.flatMap(p=>p.titles).find(t=>t.shared)!.title;
  expect(reader.search('',title)).toEqual(reader.people.filter(p=>p.titles.some(t=>t.title===title)));
  const a = 'awn-ibn-jaafar';
  const b = 'umm-kulthum-bint-ali';
  for (const [from,to] of [[a,b],[b,a]])
    expect(reader.graph.ties.get(from)?.some(t=>t.to===to && t.kind==='spouse')).toBe(true);
});

it('rejects a cited claim that lost its quote',async()=>{
  const {shadowTarajim} = await import('./tarajim');
  const rows = [[{user_version:1}],[{header:JSON.stringify({schema:1,target:'research',projection:'phone-v2-test'})}],
    [{id:people[0].slug,record:JSON.stringify({ordinal:0,person:people[0]})}],
    [{record:JSON.stringify({evidence:{id:'r',statements:[{quotes:[]}]}})}]];
  const reader = shadowTarajim({getAllSync:<T>()=>rows.shift() as T[]});
  expect(()=>reader.evidence('r')).toThrow(/missing citation/);
});
