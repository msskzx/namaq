import { expect,it } from 'vitest';
import { ayahIndex, canonicalAyah } from './quran';
import { withModelDatabase } from '../database';
import { loadModel } from '../../model/load';
import { loadIdentities,loadTitles } from '../../catalog/identity';
import { eventSlugs, placeSlugs } from '../../catalog/loadCatalog';

it('keeps canonical readings apart from partial quotations and maps each classified reference',async()=>{
  const index = ayahIndex();
  expect(index.size).toBe(6236);
  const verse = canonicalAyah(index,'1:4');
  expect(verse.variants.length).toBeGreaterThan(0);
  expect(()=>canonicalAyah(index,'1:4',verse.text.slice(0,4))).toThrow();
  expect(()=>canonicalAyah(index,'1:8')).toThrow();
  const folders = loadModel('.');
  const links = withModelDatabase(folders,{agents:loadIdentities().values(),events:await eventSlugs(),places:await placeSlugs(),titles:loadTitles().keys()},
    ({db})=>db.prepare('SELECT * FROM ayah_link').all());
  const expected = folders.flatMap(f=>f.units.flatMap(u=>u.assertions.filter(a=>['ABOUT_AYAH','REVEALED_ABOUT'].includes(a.predicate))));
  expect(links).toHaveLength(expected.length);
  for (const link of links) expect(index.has(String(link.ayah))).toBe(true);
},20000);
