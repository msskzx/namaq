import { expect, it, vi } from 'vitest';
import { loadModel } from '../../src/lib/model/load';
import { checkInferences } from '../../src/lib/model/inference';
import { checkDatabase } from '../../src/lib/model/database';
import { AssertionSchema, type Predicate } from '../../src/lib/model/types';

vi.mock('../../src/lib/glossary/generated', async importOriginal => {
  const original = await importOriginal<typeof import('../../src/lib/glossary/generated')>();
  return { ...original, predicates: [...original.predicates.filter(p => p !== 'CHILD_OF'), 'TEST_ONLY'] };
});

it('reads the same generated predicates in Zod, SQLite and inference checks', () => {
  const folders = loadModel('src/lib/model/fixtures/jibril');
  const file = folders[0].units[0];
  const subject = file.mentions[0].id;
  for (const id of ['CHILD_OF','TEST_ONLY']) {
    const predicate = id as Predicate;
    const accepted = id === 'TEST_ONLY';
    expect(AssertionSchema.shape.predicate.safeParse(id).success).toBe(accepted);
    const value = { kind: 'RELATION' as const, predicate, subject, object: subject };
    const issues = checkInferences(folders,[{ id:'test', unit:file.unit.id, status:'REPORTED', premises:[], passage:[], value }]);
    expect(issues.some(issue => issue.includes('closed list'))).toBe(!accepted);
    file.assertions = [{ id:'probe', predicate, subject, value:{ object:subject }, status:'PROPOSED', restsOn:[] }];
    const rows = checkDatabase(folders,{ agents:[], titles:[], events:[], ayat:[],storySources:[],storyPeople:[],storyAyat:[],namedIn:[],places:[],eventPlaces:[],eventPeople:[],claims:[] });
    expect(rows.some(issue => issue.includes('CHECK constraint failed: predicate'))).toBe(!accepted);
  }
});
