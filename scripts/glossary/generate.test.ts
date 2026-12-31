import { registryValues } from './values';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { loadRegistry, loadGlossary, registry, readingChecklist, unitChecklist } from '../../src/lib/glossary/registry';
import { readingOwners, supportsUnit, unitEndpoints } from '../../src/lib/glossary/capabilities';
import { graphGlossary } from '../../shared/graphGlossary';
import { predicateMetadata, predicates } from '../../src/lib/glossary/generated';
import * as model from '../../src/lib/model/types';
import { generate, fingerprints, checkGenerated } from './generate';

it('uses the exact generated vocabulary in the model', () => {
  expect(model.predicates).toBe(predicates);
  expect(model.AssertionSchema.shape.predicate.options).toEqual(predicates);
  const {entries,values} = loadRegistry();
  expect(generate(entries,values)).toBe(readFileSync('src/lib/glossary/generated.ts','utf8'));
});
it('rejects two IDs that collapse to the same export token', () => {
  const rows = loadGlossary();
  const copy = rows.find(row => row.id === 'DEATH_DATE')!;
  if (copy.kind !== 'property') throw new Error('expected a property');
  expect(() => generate([...rows,{...copy,id:'death.date', order:900}],{})).toThrow(/collision/);
});
it('keeps presentation edits separate from extraction and semantics', () => {
  const rows = loadGlossary();
  const before = fingerprints(rows);
  const event = rows.find(row=>row.id==='EVENT');
  if(event?.kind!=='entity')throw Error('missing event types');
  event.types.GHAZWAH += ' آخر';
  const typeLabel = fingerprints(rows);
  expect(typeLabel.display).not.toBe(before.display);
  expect(typeLabel.meaning).toBe(before.meaning);
  rows[0].label += ' آخر';
  const after = fingerprints(rows);
  expect(after.display).not.toBe(typeLabel.display);
  expect(after.meaning).toBe(before.meaning);
  expect(after.extraction).toBe(before.extraction);
});

it('validates reading-only relations without admitting them into the assertion model', () => {
  const entries = loadGlossary();
  const child = entries.find(d => d.id === 'CHILD_OF')!;
  const probe = { ...child, id:'READ_TEST', order:999, shape:'reading' };
  const rows = registry([...entries,probe]);
  expect(readingChecklist(rows,probe.id).target).toMatchObject(probe);
  expect(generate(rows,{})).not.toContain(probe.id);
  expect(model.AssertionSchema.shape.predicate.safeParse(probe.id).success).toBe(false);
  expect(() => registry([...entries,{...probe,target:['MISSING']}])).toThrow(/unknown entity/);
});

it('stops a build when approved values change without regenerating the model',()=>{
  const current = loadRegistry();
  current.values['TYPE'].push('FIXTURE');
  expect(()=>checkGenerated(current)).toThrow(/stale predicates/);
});

it('keeps combined reading cues stable when definition files change order',()=>{
  const rows = loadGlossary();
  const reversed = rows.toReversed();
  expect(fingerprints(reversed)).toEqual(fingerprints(rows));
  for (const predicate of new Set(rows.filter(d=>d.kind==='vocabulary').map(d=>d.predicate))) {
    expect(readingChecklist(reversed,predicate)).toEqual(readingChecklist(rows,predicate));
  }
});

it('distinguishes an empty classification dictionary from a missing one',()=>{
  const {entries,values} = loadRegistry();
  const empty = {...values,'TYPE':[]};
  expect(registryValues(entries,empty)).toEqual(empty);
  delete values['TYPE'];
  expect(()=>registryValues(entries,values)).toThrow(/TYPE/);
});

it('rejects the retired place identity relation in authored units',()=>{
  expect(model.AssertionSchema.shape.predicate.safeParse('SAME_PLACE_AS').success).toBe(false);
});

it('shares graph endpoints while limiting units to identified subjects and objects',()=>{
  for (const predicate of predicates) {
    const row = predicateMetadata[predicate];
    if (row.kind === 'relation') {
      const relation = graphGlossary.relations[predicate as keyof typeof graphGlossary.relations];
      expect(row.source).toEqual(relation.source);
      expect(row.target).toEqual(relation.target);
    } else {
      expect(row.source).toEqual(graphGlossary.facts[predicate as keyof typeof graphGlossary.facts].source);
    }
  }
  expect(unitEndpoints(predicateMetadata.NAME).source).toEqual(['PERSON']);
  expect(readingOwners(predicateMetadata.NAME)).toEqual(['PERSON','PLACE']);
  expect(unitEndpoints(predicateMetadata.TYPE).source).toEqual(['PERSON','EVENT']);
  expect(unitEndpoints(predicateMetadata.REVEALED_ABOUT)).toEqual({source:['AYAH'],target:['PERSON','EVENT']});
  expect(unitEndpoints(predicateMetadata.LOCATION_PRECISION).source).toEqual([]);
});

it('offers only relation facts and roles supported by the unit validator',()=>{
  const entries=loadGlossary();
  for(const id of predicates){
    const row=predicateMetadata[id];
    if(!supportsUnit(row)) continue;
    const {target}=unitChecklist(entries,id);
    if(row.kind==='relation'){
      expect(target).toMatchObject({qualifiers:row.qualifiers});
      for(const key of row.qualifiers){
        if(key==='status') continue;
        const field=key==='word'?{kind:'IBN_AMM',of:'subject',span:'s',exact:'ابن عم'}:'s';
        expect(model.AssertionValueSchema.safeParse({object:'m',[key]:field}).success,key).toBe(true);
      }
    }else if('roleOwners' in row){
      expect(target).toMatchObject({roles:Object.keys(row.roleOwners)});
      for(const owner of Object.values(row.roleOwners))expect(unitEndpoints(row).source).toContain(owner);
    }
  }
  expect(unitChecklist(entries,'PARTICIPATED_IN').target).toMatchObject({qualifiers:['status','with']});
  expect(unitChecklist(entries,'REVEALED_ABOUT').target).toMatchObject({qualifiers:[]});
  expect(readingChecklist(entries,'REVEALED_ABOUT').target).toMatchObject({qualifiers:['said']});
  expect(readingChecklist(entries,'PARTICIPATED_IN').target).toMatchObject({qualifiers:['status','with','ROLE']});
});

it('preserves symmetric predicates for graph traversal and keeps directed affiliations distinct',()=>{
  const symmetric=loadGlossary().filter(r=>r.kind==='relation'&&r.inverse===r.id).map(r=>r.id);
  expect(symmetric).toEqual(expect.arrayContaining(['MARRIED','SIBLING_OF','MILK_SIBLING_OF','PACT_BROTHER','NEAR','DUELLED','ALLIED_WITH']));
  expect(symmetric).not.toContain('AFFILIATED_WITH');
  expect(symmetric).not.toContain('MAWLA_OF');
  for(const row of loadGlossary())if(row.kind==='relation'){
    const rule=graphGlossary.relations[row.id as keyof typeof graphGlossary.relations];
    expect('inverse' in rule?rule.inverse:undefined).toBe(row.inverse);
  }
});
