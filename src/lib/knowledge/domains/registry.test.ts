import { expect,it } from 'vitest';
import { peopleAdapter, unitScope, project, type DomainAdapter } from './registry';
import { loadModel } from '../../model/load';
import { peopleFixture } from '../../../../scripts/graph/experiments/pilot';

const folders = loadModel('.');
const graph = peopleFixture(folders);
const file = folders.flatMap(f=>f.units).find(f=>f.unit.id===graph.evidence[0].evidence.unit.id)!;
const scope = unitScope(file);
const input = {file,scope,records:graph.evidence};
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

it('rejects stale or oversized scopes and emission beyond the selection',()=>{
  for (const edit of [{revision:'bad'},{end:100000},{end:1}])
    expect(()=>project({...input,scope:{...scope,...edit}},[peopleAdapter])).toThrow(/scope/);
  expect(()=>project({...input,records:[]},[adapter('bad',0)])).toThrow(/selection/);
});
