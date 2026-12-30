import { expect,it } from 'vitest';
import readings from '../../../data/graph/readings/siyar-events.json';
import { classifications,vocabulary } from './vocabulary';
import { eventLayer,verifyEventReadings } from './eventReadings';
import { sourceGraph } from '../evaluation/sourceCoverage';
import { verify } from '../assembly/package';

it('attests historical events without inventing a report, participant or type',()=>{
  const graph=eventLayer();
  verify(graph);
  expect(graph.relations).toEqual([]);
  expect(sourceGraph(graph,'sahih').entities).toEqual([]);
  expect(sourceGraph(graph,'siyar').entities).toEqual(graph.entities);
  const {facts}=classifications(graph,vocabulary(),[]);
  const expeditions=readings.filter(r=>r.expedition);
  expect(expeditions.length).toBeGreaterThan(0);
  for(const row of expeditions){
    const event=graph.entities.find(e=>e.id===JSON.stringify(['EVENT',row.slug]))!;
    expect([...facts.values()].filter(f=>f.entity===event.id).map(f=>f.fact)).toContainEqual(
      expect.objectContaining({predicate:'event.kind',value:row.expedition,evidence:event.attestations}),
    );
  }
  const untyped=readings.filter(r=>!r.type&&!r.expedition);
  expect(untyped.length).toBeGreaterThan(0);
  for(const {slug} of untyped){
    const event=graph.entities.find(e=>e.id===JSON.stringify(['EVENT',slug]));
    expect(event?.attestations.length).toBeGreaterThan(0);
    expect([...facts.values()].some(f=>f.entity===event?.id)).toBe(false);
  }
});

it('rejects changed source paragraphs and a missing part of a multi-paragraph reading',()=>{
  const row=readings.find(r=>r.passages.length>1)!;
  expect(()=>eventLayer([{...row,passages:[{...row.passages[0],hash:'changed'}]}])).toThrow(/invalid event passage/);
  const graph=eventLayer(readings.map(r=>r===row?{...r,passages:r.passages.slice(1)}:r));
  expect(()=>verifyEventReadings(graph)).toThrow(/event reading mismatch/);
});

it('requires the selected passages to say the expedition label',()=>{
  const row=readings.find(r=>r.slug==='ghazwah-al-abwa')!;
  const graph=eventLayer([{...row,expedition:'SARIYYAH'}]);
  expect(()=>classifications(graph,vocabulary(),[])).toThrow(/سرية/);
});
