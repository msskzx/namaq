import { expect, it } from 'vitest';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { guideFor } from './compatibility';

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
