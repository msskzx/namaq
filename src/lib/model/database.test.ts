import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { eventSlugs } from '../catalog/loadCatalog';
import { loadIdentities, loadTitles } from '../catalog/identity';
import { againstKnown, checkDatabase, knownFailuresFile, withModelDatabase } from './database';
import { loadModel } from './load';
import type { UnitFile, WorkFolder } from './types';

function folder(change: (file: UnitFile) => void = () => {}): WorkFolder[] {
  const file: UnitFile = {
    unit: { id: 'u1', work: 'w', type: 'entry', numbers: {} },
    spans: [{ id: 's1', edition: 'e', volume: 1, page: '1', layer: 'MAIN', exact: 'عمر بن الخطاب' }],
    reports: [{ id: 'r1', unit: 'u1', ordinal: 1, voice: 'AUTHOR', origin: { workAuthor: true }, chainState: 'COMPLETE' }],
    statements: [{ id: 'st1', report: 'r1', spans: ['s1'], role: 'AUTHOR_REPORT' }],
    mentions: [{ id: 'm1', parent: 's1', exact: 'عمر', occurrence: 1, role: 'SUBJECT' }],
    identifications: [{ id: 'i1', mention: 'm1', agent: 'umar', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' }],
    assertions: [{ id: 'a1', subject: 'm1', predicate: 'name.full', value: { spans: ['s1'] }, restsOn: ['st1'], status: 'PROPOSED' }],
  };
  change(file);
  return [{
    work: { slug: 'w', author: 'a', genre: 'TARAJEM' },
    editions: [{ slug: 'e', work: 'w', publisher: 'p', editors: [], printing: '1' }],
    witnesses: [{ slug: 'wit', edition: 'e', vowelled: true, hasFootnotes: false, checkedAgainstPrint: false }],
    units: [file],
  }];
}

const check = (change?: (file: UnitFile) => void) => checkDatabase(folder(change), { agents: [{ slug: 'umar' }], events: [], titles: [] });

describe('the throwaway database', () => {
  it('accepts a unit whose every link names a row', () => {
    expect(check()).toEqual([]);
  });

  it('names every link to a missing row, not only the first', () => {
    const failing = check((file) => {
      file.mentions[0].parent = 'gone';
      file.assertions[0].restsOn = ['nothing'];
      file.identifications[0].agent = 'nobody';
    });
    expect(failing).toEqual(expect.arrayContaining([
      expect.stringMatching(/^mention .*: no span row for unit=u1 parent=gone$/),
      expect.stringMatching(/^rests_on .*: no statement row for unit=u1 statement=nothing$/),
      expect.stringMatching(/^identification .*: no agent row for agent=nobody$/),
    ]));
    expect(failing).toHaveLength(3);
  });

  it('refuses a record id used twice in one unit and keeps checking', () => {
    const failing = check((file) => {
      file.mentions.push({ ...file.mentions[0] });
      file.statements[0].spans = ['s1', 'missing'];
    });
    expect(failing).toEqual([
      'record unit=u1 id=m1: UNIQUE constraint failed: record.unit, record.id',
      'mention unit=u1 id=m1: UNIQUE constraint failed: mention.unit, mention.id',
      expect.stringMatching(/^statement_span .*: no span row for unit=u1 span=missing$/),
    ]);
  });

  it('reads a basis in another unit by its unit#span reference', () => {
    expect(check((file) => (file.identifications[0].basis[0].span = 'u2#s1'))).toEqual([
      expect.stringMatching(/^identification_basis .*: no span row for span_unit=u2 span=s1$/),
    ]);
  });

  it('follows the links of a report: its voice basis, its chain and a scene quoted in a turn', () => {
    const failing = check((file) => {
      const report = file.reports[0];
      report.voiceBasis = 'v';
      report.chain = { elements: [{ narrator: 'n', mode: ['md'], modeKey: 'haddathana' }, { kind: 'GAP', marker: ['mk'] }], tahwil: ['th'] };
      report.scenes = [{ ordinal: 1, inTurn: 'nt', turns: [] }];
    });
    expect(failing.map((line) => line.split(': ')[1]).sort()).toEqual([
      'no mention row for unit=u1 mention=n',
      ...['md', 'mk', 'th', 'v'].map((span) => `no span row for unit=u1 span=${span}`),
      'no turn row for unit=u1 turn=nt',
    ]);
  });

  it('keeps one id per record in a unit, whatever its kind', () => {
    expect(check((file) => (file.mentions[0].id = 's1')).join()).toMatch(/^record unit=u1 id=s1: UNIQUE constraint failed/);
  });

  it('refuses a title no entity holds, and a name read from a mention that is not there', () => {
    const unit = folder((file) => (file.assertions[0] = { ...file.assertions[0], predicate: 'title', value: { classified: 'al-farouq', spans: ['s1'] } }));
    const entities = (titles: string[], mention: string) => ({ agents: [{ slug: 'umar', nameFrom: { unit: 'u1', mention } }], events: [], titles });
    expect(checkDatabase(unit, entities(['al-farouq'], 'm1'))).toEqual([]);
    expect(checkDatabase(unit, entities([], 'gone')).toSorted()).toEqual([
      expect.stringMatching(/^agent_name .*: no mention row for unit=u1 mention=gone$/),
      expect.stringMatching(/^agent_name .*: the mention is not identified as umar$/),
      expect.stringMatching(/^title_holding .*: no title row for title=al-farouq$/),
    ]);
  });

  it('refuses a title assertion that names no title, and a name read from a mention identified as someone else', () => {
    const unit = folder((file) => {
      file.assertions[0] = { ...file.assertions[0], predicate: 'title', value: { spans: ['s1'] } };
      file.identifications[0].agent = 'abu-bakr';
    });
    expect(checkDatabase(unit, { agents: [{ slug: 'umar', nameFrom: { unit: 'u1', mention: 'm1' } }, { slug: 'abu-bakr' }], events: [], titles: [] }).toSorted()).toEqual([
      'agent_name agent=umar unit=u1 mention=m1: the mention is not identified as umar',
      expect.stringMatching(/^title_holding .*: NOT NULL constraint failed: title_holding.title$/),
    ]);
  });

  it("refuses a span in another work's edition and a report naming another unit", () => {
    const failing = check((file) => {
      file.spans[0].edition = 'elsewhere';
      file.reports[0].unit = 'u2';
    });
    expect(failing).toEqual(expect.arrayContaining([
      'report unit=u1 id=r1: CHECK constraint failed: named_unit = unit',
      'span unit=u1 id=s1: no edition row for work=w edition=elsewhere',
    ]));
  });
});

describe('the known failures', () => {
  it('counts a repeated line once for each time it fails', () => {
    expect(againstKnown(['a', 'a'], ['a'])).toEqual({ fresh: ['a'], fixed: [] });
    expect(againstKnown(['a'], ['a', 'a', 'b'])).toEqual({ fresh: [], fixed: ['a', 'b'] });
  });
});

describe('the repo data', () => {
  it('fails only the rows the known list holds, and the list holds no fixed row', async () => {
    const failing = checkDatabase(loadModel('.'), { agents: loadIdentities().values(), events: await eventSlugs(), titles: loadTitles().keys() });
    const known = JSON.parse(readFileSync(knownFailuresFile, 'utf8')) as string[];
    expect(againstKnown(failing, known)).toEqual({ fresh: [], fixed: [] });
  });
});

describe('validated snapshot', () => {
  const entities = { agents:[{slug:'umar'}], events:[], titles:[] };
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
