import { expect,it } from 'vitest';
import { peopleAdapter, project, type DomainAdapter } from './registry';
import { loadModel } from '../../model/load';
import { peopleFixture } from '../../../../scripts/graph/pilot';

const graph = peopleFixture(loadModel('.'));
const scope = {unit:graph.evidence[0].evidence.unit.id,revision:'fixture',start:0,end:42};
const input = {scope,records:graph.evidence};
const adapter = (id:string,index:number):DomainAdapter=>({
  id, applies:()=>['MARRIED','name.full'],extract:()=>({suggestions:[],unresolved:[],proposals:[]}),
  project:()=>[{...graph.entities.find(e=>e.facts.length)!,facts:[],attestations:[graph.evidence[index].evidence.id]},graph.evidence[index].evidence],
});
it('retains two attributions and one person in both registration orders',()=>{
  const a = adapter('report',0);
  const b = adapter('commentary',1);
  const result = project(input,[a,b]);
  expect(result).toEqual(project(input,[b,a]));
  expect(result.records).toHaveLength(3);
  expect(result.records.find(r=>'attestations' in r)?.attestations).toHaveLength(2);
  expect(()=>project(input,[a,a])).toThrow(/duplicate/);
  expect(()=>project(input,[a,{...b,project:()=>[{...graph.entities.find(e=>e.facts.length)!,kind:'EVENT'}]}])).toThrow(/commentary.*report/);
});

it('projects only the selected People records',()=>{
  expect(project(input,[peopleAdapter]).records).toHaveLength(5);
  expect(project({...input,records:[]},[peopleAdapter]).records).toEqual([]);
});
