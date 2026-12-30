import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { propertyIndex } from '../resolution/identity';
import { verify } from '../assembly/package';
import { instructions } from './entry';
import { placeLayer,placeRules } from './places';
import { sourceGraph } from '../evaluation/sourceCoverage';
import review from '../../../data/graph/readings/place-readings.json';

it('resolves names without requiring a pin and keeps geography evidence out of Siyar',async()=>{
  const {places=[]}=await loadCatalog();
  const graph=placeLayer(places);
  verify(graph);
  const withoutPins=placeLayer(places.map(({slug,name,books})=>({slug,name,books})));
  expect(withoutPins.entities.map(e=>e.id)).toEqual(graph.entities.map(e=>e.id));
  expect(withoutPins.entities.flatMap(e=>e.facts).some(f=>f.predicate==='LATITUDE')).toBe(false);
  expect(graph.relations).toEqual([]);
  const lookup=propertyIndex(graph);
  for(const {name,slug} of places)expect(lookup(name,'NAME','full')).toEqual(new Set([JSON.stringify(['PLACE',slug])]));
  const scoped=sourceGraph(graph,'siyar');
  expect(scoped.entities.length).toBeGreaterThan(0);
  expect(scoped.entities.every(e=>e.facts.every(f=>f.predicate==='NAME'&&f.role==='full'))).toBe(true);
  expect(sourceGraph(graph,'sahih').entities).toEqual([]);
  for(const {name} of review.selections)expect(lookup(name,'NAME','full').size).toBe(1);
  const estimated=lookup('approximate','LOCATION_PRECISION');
  expect(estimated.size).toBeGreaterThan(0);
  expect(estimated).toEqual(new Set(Object.keys(review.pins).map(slug=>JSON.stringify(['PLACE',slug]))));
  const pin=graph.entities.flatMap(e=>e.facts).find(f=>f.predicate==='LATITUDE')!;
  pin.value=0;
  expect(()=>verify(graph)).toThrow(/place selection/);
});

it('refuses stale passages and ambiguous identities instead of picking the first place',async()=>{
  const {places=[]}=await loadCatalog();
  const changed=structuredClone(review);
  changed.selections[0].hash='0'.repeat(64);
  expect(()=>placeLayer(places,changed)).toThrow(/changed place passage/);
  const ambiguous=places.map((p,i)=>i<2?{...p,name:review.selections[0].name}:p);
  expect(()=>placeLayer(ambiguous)).toThrow(/ambiguous place/);
});

it('keeps place evidence stable for labels but tracks changed reading cues',()=>{
  const guide=instructions('PLACE',['name.full']);
  const before=placeRules(guide);
  guide.guides[0].target.label+=' آخر';
  expect(placeRules(guide)).toBe(before);
  guide.guides[0].include.push('fixture');
  expect(placeRules(guide)).not.toBe(before);
});
