import { expect, it } from 'vitest';
import { loadModel } from '../../src/lib/model/load';
import { peopleFixture } from './experiments/pilot';
import { graphInputs } from './app';

it('requires a current graph edge for each resolved assertion and keeps research additions out of the phone', () => {
  const folders = loadModel('.');
  const graph = peopleFixture(folders);
  const { unit, assertion } = graph.evidence[0].evidence;
  const folder = folders.find(f => f.units.some(u => u.unit.id === unit.id))!;
  const file = folder.units.find(u => u.unit.id === unit.id)!;
  const input = [{ ...folder, units: [{ ...file, assertions: [assertion] }] }];
  const result = graphInputs(input, graph);
  expect(result.units[0].units[0].assertions).toEqual([assertion]);
  expect(result.researchOnly).toEqual([graph.evidence[1].evidence.id]);
  expect(() => graphInputs(input, { ...graph, relations: [] })).toThrow(/Missing graph/);
  graph.evidence[0].hash = 'expired';
  expect(() => graphInputs(input, graph)).toThrow(/Stale graph/);
});
