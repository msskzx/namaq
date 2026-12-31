import { expect,it } from 'vitest';
import { loadModel } from '../../../src/lib/model/load';
import { peopleFixture } from '../experiments/pilot';
import { auditPublication } from './publicationAudit';

it('reports a covered relation as held until its own publication and review match the revision',()=>{
  const graph=peopleFixture(loadModel('.'));
  const edge=graph.relations[0];
  const row={scope:'Main links',family:edge.kind,item:edge.id,change:'matched',edges:[edge.id]};
  const {hash,evidence}=graph.evidence.find(r=>r.evidence.id===edge.evidence[0])!;
  const publication={record:evidence.id,revision:hash,id:'test-publication'};
  const review={...publication,id:'test-review',reviewer:'test',qualification:'test',date:'2026-12-22'};
  const check=(publications:typeof publication[],reviews:typeof review[])=>{
    const report=auditPublication(graph,{target:'prod',publications,reviews},[row]);
    expect(report.summary.previewSelected).toBe(publications.length);
    return report.links[0].paths[0].support[0].reason;
  };
  expect(check([],[])).toBe('unpublished');
  expect(check([],[review])).toBe('unpublished');
  expect(check([publication],[])).toBe('pending');
  expect(check([publication],[review])).toBe('selected');
  expect(check([publication],[{...review,revision:'old'}])).toBe('expired');
  const second=structuredClone(evidence);
  second.id='unpublished';
  graph.evidence.push({evidence:second,hash});
  edge.evidence=[...edge.evidence,second.id];
  const audited=auditPublication(graph,{target:'prod',publications:[publication],reviews:[review]},[row]);
  expect(audited.links[0].status).toBe('direct evidence selected');
  expect(audited.links[0].paths[0].support.map(s=>s.reason)).toEqual(['selected','unpublished']);
  expect(()=>auditPublication(graph,{target:'prod',publications:[],reviews:[]},[{...row,edges:['missing']}])).toThrow(/unknown dashboard relation/);
});
