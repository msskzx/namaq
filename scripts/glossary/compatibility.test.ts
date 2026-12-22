import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import { loadGlossary } from '../../src/lib/glossary/registry';
import { checkBaseline, guideFor, report } from './compatibility';

const entries = loadGlossary();
it('fails closed on missing rules and mismatched endpoint kinds',()=>{
  expect(()=>guideFor(entries,'UNKNOWN','PERSON','PERSON')).toThrow(/unmapped/);
  expect(()=>guideFor(entries,'SON','PERSON','EVENT')).toThrow(/endpoint/);
  expect(()=>guideFor(entries,'PARTICIPATED_IN','BATTLE','PERSON')).toThrow(/endpoint/);
  expect(guideFor(entries,'FATHER','PERSON','PERSON')).toMatchObject({target:'CHILD_OF',direction:'reverse'});
  expect(guideFor(entries,'SON','PERSON','PERSON')).toMatchObject({target:'CHILD_OF',direction:'forward'});
  expect(guideFor(entries,'PARTICIPATED_IN','PERSON','BATTLE').target).toBe('PARTICIPATED_IN');
  expect(()=>guideFor(entries.filter(e=>e.id!=='MAWLA_OF'),'PATRON','PERSON','PERSON')).toThrow(/MAWLA_OF/);
});
it('protects the earlier model including unused predicates and domain endpoints',()=>{
  for (const id of ['born.day','CHILD_OF','EXPLAINS_AYAH','WORD','HADITH','UTTERANCE'])
    expect(()=>checkBaseline(entries.filter(e=>e.id!==id))).toThrow(id);
});
it('audits all live labels, directions and field dispositions reproducibly',async()=>{
  const text = await report();
  expect(text).toContain('mutah/zayd-command');
  for (const key of ['prophet/uncle-abu-talib','jabr-ibn-atik-siyar/paternal-uncle-harith','al-abbas-ibn-abd-al-muttalib-siyar11/nephew-aqil'])
    expect(text).toContain('KIN_OF | review | '+key);
  expect(text).toBe(readFileSync('docs/plans/knowledge-graph/compatibility.md','utf8'));
},60000);
