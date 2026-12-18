import { expect,it } from 'vitest';
import { progress,inventory } from './pages';

it('counts intervals across shared pages independently of hits and newly arrived pages',()=>{
  const pages = ['a','b','c'].map(key=>({key,hash:'1',length:10}));
  const done = pages.map(p=>({...p,from:0,to:10,outcome:'absent' as const}));
  const partial = [{...done[0],outcome:'found' as const},{...done[1],to:5}];
  expect(progress(pages,partial).read).toBe(1);
  expect(progress(pages,[...partial,{...done[1],from:5},done[2]]).complete).toBe(true);
  expect(progress(pages,[...done,{...done[0],outcome:'ambiguous'}]).complete).toBe(false);
  expect(progress([...pages,{...pages[0],key:'new'}],done).complete).toBe(false);
  expect(progress([{...pages[0],hash:'changed'}],done).read).toBe(0);
  expect(progress([],[]).complete).toBe(false);
});
it('counts extents before considering model coverage',()=>{
  const report = inventory();
  expect(report.missing.length).toBeGreaterThan(0);
  expect(report.unsegmented.length).toBeGreaterThan(0);
  expect(report.unknown.length).toBeGreaterThan(0);
});

it('accepts recorded intervals without assuming any findings',async()=>{
  const {readingLog} = await import('./coverage');
  const page = {key:'p',hash:'h',length:2};
  const log = readingLog({runs:[],intervals:[{key:'p',hash:'h',from:0,to:2,outcome:'absent'}]});
  expect(progress([page],log.intervals).read).toBe(1);
  expect(()=>readingLog({runs:[],intervals:[{key:'p'}]})).toThrow();
});
