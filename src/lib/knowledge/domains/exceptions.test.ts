import { expect,it } from 'vitest';
import { predicateMetadata } from '../../glossary/generated';
import { checkedDate,chronology } from './exceptions';
import type { CatalogEvent, CatalogOrdering } from '../../catalog/types';

it('separates companionship, status and distinct verse predicates',()=>{
  expect(predicateMetadata.COMPANION_OF.kind).toBe('relation');
  expect(predicateMetadata.TYPE).toMatchObject({ kind: 'property', source: expect.arrayContaining(['PERSON']), values: expect.arrayContaining(['SAHABI']) });
  expect(predicateMetadata).not.toHaveProperty('is-sahabi');
  expect(new Set([predicateMetadata.ABOUT_AYAH.token,predicateMetadata.REVEALED_ABOUT.token,predicateMetadata.EXPLAINS_AYAH.token]).size).toBe(3);
  expect(predicateMetadata.EXPLAINS_AYAH.shape).toBe('reserved');
});
it('checks the printed units and identified decade independently',()=>{
  expect(checkedDate('DEATH_DATE',68,'سنة ثمان','سنة سبع وستين','year')).toBe(68);
  expect(()=>checkedDate('DEATH_DATE',78,'سنة ثمان','سنة سبع وستين','year')).toThrow();
  expect(()=>checkedDate('NAME',8,'ثمان')).toThrow();
});
it('keeps both cited bounds including same-year ties and withholds disputed placement',()=>{
  const event = (slug:string,year?:number):CatalogEvent=>({slug,name:slug,kind:'EVENT',type:'OTHER',people:[],
    fields:year ? {hijriYear:{value:year,claims:['year/'+slug]}}:{}});
  const before = (earlier:string,later:string,source:string):CatalogOrdering=>({kind:'ORDERING',earlier,later,source,claims:[earlier+'/'+later]});
  const catalog = {events:[event('a',3),event('b'),event('c',3)],battles:[],orderings:[before('a','b','s'),before('b','c','s')]};
  const sources = new Map([['year/a',['s']]]);
  const view = chronology(catalog,sources,new Set());
  expect(chronology(catalog,sources,new Set(['a'])).approximate('b')).toBeUndefined();
  expect(()=>chronology({...catalog,events:[event('a',4),event('c',3)],orderings:[before('a','c','s')]},sources,new Set())).toThrow(/same source/);
  expect(view.orders).toHaveLength(2);
  expect(view.approximate('b')?.map(p=>p.order.claims)).toEqual([['a/b'],['b/c']]);
  expect(view.after('b')[0]).toBe(view.orders[0]);
  catalog.orderings.push(before('c','a','other'));
  expect(chronology(catalog,sources,new Set()).approximate('b')).toBeUndefined();
});
