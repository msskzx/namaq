import { describe, expect, it } from 'vitest';
import type { UnitFile, WorkFolder } from '../model/types';
import { checkDatabase, withModelDatabase } from './database';

function folder(change: (file: UnitFile) => void = () => {}): WorkFolder[] {
  const file: UnitFile = {
    unit: { id: 'u1', work: 'w', type: 'entry', numbers: {} },
    spans: [{ id: 's1', edition: 'e', volume: 1, page: '1', layer: 'MAIN', exact: 'عمر بن الخطاب' }],
    reports: [{ id: 'r1', unit: 'u1', ordinal: 1, voice: 'AUTHOR', origin: { workAuthor: true }, chainState: 'COMPLETE' }],
    statements: [{ id: 'st1', report: 'r1', spans: ['s1'], role: 'AUTHOR_REPORT' }],
    mentions: [{ id: 'm1', parent: 's1', exact: 'عمر', occurrence: 1, role: 'SUBJECT' }],
    identifications: [{ id: 'i1', mention: 'm1', agent: 'umar', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' }],
    assertions: [{ id: 'a1', subject: 'm1', predicate: 'NAME', role: 'full', value: { spans: ['s1'] }, restsOn: ['st1'], status: 'PROPOSED' }],
  };
  change(file);
  return [{
    work: { slug: 'w', author: 'a', genre: 'TARAJEM' },
    editions: [{ slug: 'e', work: 'w', publisher: 'p', editors: [], printing: '1' }],
    witnesses: [{ slug: 'wit', edition: 'e', vowelled: true, hasFootnotes: false, checkedAgainstPrint: false }],
    units: [file],
  }];
}

describe('validated snapshot', () => {
  const entities = { agents: [{ slug: 'umar' }], events: [], places: [], titles: [] };
  it('does not expose a partial database', () => {
    const bad = folder(file => file.assertions[0].subject = 'missing');
    const messages = checkDatabase(bad,entities);
    expect(messages.length).toBeGreaterThan(0);
    expect(() => withModelDatabase(bad,entities,() => 'partial')).toThrow(messages.join('\n'));
  });
  it('materializes values independently of the database lifetime', async () => {
    const input = folder(file => {
      file.assertions.push({ ...file.assertions[0], id:'kin', predicate:'PATERNAL_COUSIN', value:{ object:'m1', word:{ span:'s1',exact:'ابن عم',of:'subject',kind:'IBN_AMM' } } });
      file.assertions[0].value = {parsed:42, spans:['s1']};
      file.reports[0].chain = {elements:[{kind:'GAP'}, {narrator:'m1',mode:[],modeKey:'unknown'}]};
    });
    const copy = withModelDatabase(input,entities,({folders}) => folders);
    input[0].units[0].assertions.length = 0;
    await Promise.resolve();
    const file = copy[0].units[0];
    expect(file.assertions[0].value).toMatchObject({parsed:42});
    expect(file.assertions[1].value).toMatchObject({word:{exact:"ابن عم"}});
    expect(file.reports[0].chain?.elements[0]).toEqual({kind:'GAP'});
    expect(Object.isFrozen(file.assertions)).toBe(true);
  });
  it('closes the read-only database when projection fails', () => {
    let open = () => true;
    expect(() => withModelDatabase(folder(),entities,({db}) => {
      open = () => db.isOpen;
      db.exec('DELETE FROM agent');
    })).toThrow(/readonly/);
    expect(open()).toBe(false);
  });
});

it('requires one typed identification with a known place',()=>{
  const input=folder();
  const id=input[0].units[0].identifications[0];
  const refs={agents:[{slug:'umar'}],events:[],places:['known'],titles:[]};
  id.place='known';
  expect(checkDatabase(input,refs).join()).toMatch(/CHECK constraint/);
  delete id.agent;
  expect(checkDatabase(input,refs)).toEqual([]);
  id.place='unknown';
  expect(checkDatabase(input,refs).join()).toMatch(/no place row/);
});
