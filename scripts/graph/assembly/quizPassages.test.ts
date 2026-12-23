import { expect,it } from 'vitest';
import { quizPassages } from './quizPassages';

it('withdraws quiz evidence when a passage loses publication or its review expires',()=>{
  const {revisions}=quizPassages({target:'preview',publications:[]});
  expect(revisions.length).toBeGreaterThan(0);
  const publications=revisions.map(r=>({...r,id:r.record}));
  const preview=quizPassages({target:'preview',publications});
  expect(preview.selected.size).toBe(publications.length);
  for(const row of publications){
    const reduced=quizPassages({target:'preview',publications:publications.filter(p=>p!==row)});
    expect([...reduced.selected.values()].map(p=>p.id)).not.toContain(row.record);
  }
  const reviews=publications.map(p=>({...p,revision:'previous',reviewer:'test',qualification:'test',date:'2026-12-22'}));
  expect(quizPassages({target:'prod',publications,reviews}).selected.size).toBe(0);
});
