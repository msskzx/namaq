import { expect,it } from 'vitest';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { peopleFixture } from '../experiments/pilot';
import { loadModel } from '../../../src/lib/model/load';
import { peopleLayer } from '../extraction/people';
import { sourceBaseline,sourceGraph } from './sourceCoverage';

it('scopes both endpoints by citation and keeps a shared citation in both views',async()=>{
  const sahih='hadith:bukhari:1',siyar='siyar-v4-entry#mention';
  const link={source:'event:example',target:'person:shared',t:'SPEAKS_IN',src:[sahih,siyar]};
  const second='siyar-v5-entry#mention';
  const baseline=sourceBaseline([link,{...link,target:'person:other',src:[second]}],await loadCatalog(),[]);
  expect(baseline('sahih').links).toEqual([{...link,src:[sahih]}]);
  expect(baseline('sahih').entities.has('person:other')).toBe(false);
  expect([...baseline('sahih').entities.get(link.source)!]).toEqual([sahih]);
  expect([...baseline('siyar').entities.get(link.source)!]).toEqual([siyar,second]);
  expect(baseline('siyar').entities.has('person:other')).toBe(true);
  expect(baseline('sahih').entities.has(link.source)).toBe(true);
});

it('keeps Siyar paragraph attestations out of the Sahih graph',()=>{
  const graph=peopleLayer();
  expect(sourceGraph(graph,'sahih').entities).toEqual([]);
  expect(sourceGraph(graph,'siyar').entities).toEqual(graph.entities);
});

it('keeps interpretation from another unit separate from the source of the relationship',()=>{
  const graph=peopleFixture(loadModel('.'));
  const record=graph.evidence.find(r=>graph.relations[0].evidence.includes(r.evidence.id))!.evidence;
  const context=structuredClone(record.citations[0]);
  context.unit='commentary';
  context.witness.slug='sahih-muslim';
  record.citations.push(context);
  expect(sourceGraph(graph,'sahih').relations).toEqual([]);
  expect(sourceGraph(graph,'siyar').relations).toEqual(graph.relations);
});
