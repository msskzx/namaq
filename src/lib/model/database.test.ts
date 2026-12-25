import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkedEntities } from './checkInputs';
import { againstKnown, checkDatabase, knownFailuresFile, openDatabase, TIE_PREDICATES, type Entities } from './database';
import { loadModel } from './load';
import { profilesFromModel } from './profile';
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

const none = { events: [], titles: [], ayat: [], storySources: [], storyPeople: [], storyAyat: [], places: [], eventPlaces: [], eventPeople: [], namedIn: [], claims: [{ key: 'c', quotes: [{ source: 'siyar', volume: '1', page: '2', quote: 'شهد بدرا' }] }] };
const check = (change?: (file: UnitFile) => void) => checkDatabase(folder(change), { ...none, agents: [{ slug: 'umar' }], ayat: ['3:169'] });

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
    const entities = (titles: string[], mention: string) => ({ ...none, agents: [{ slug: 'umar', nameFrom: { unit: 'u1', mention } }], titles });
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
    expect(checkDatabase(unit, { ...none, agents: [{ slug: 'umar', nameFrom: { unit: 'u1', mention: 'm1' } }, { slug: 'abu-bakr' }] }).toSorted()).toEqual([
      'agent_name agent=umar unit=u1 mention=m1: the mention is not identified as umar',
      expect.stringMatching(/^title_holding .*: NOT NULL constraint failed: title_holding.title$/),
    ]);
  });

  it('refuses a tie to an ayah the mushaf does not have, from a model assertion or a catalog event', () => {
    const tie = (ayah: string) => (file: UnitFile) => (file.assertions[0] = { ...file.assertions[0], predicate: 'REVEALED_ABOUT', value: { classified: ayah, spans: ['s1'] } });
    expect(check(tie('3:169'))).toEqual([]);
    expect(check(tie('3:201'))).toEqual(['assertion_ayah unit=u1 assertion=a1 ayah=3:201: no ayah row for ayah=3:201']);
    expect(checkDatabase(folder(), { ...none, agents: [{ slug: 'umar' }], events: ['badr'], ayat: ['8:1'], storyAyat: [{ event: 'badr', kind: 'REVEALED_ABOUT' as const, ayah: '8:1', source: 's' }, { event: 'badr', kind: 'REVEALED_ABOUT' as const, ayah: '8:76', source: 's' }] }))
      .toEqual(['story_ayah event=badr kind=REVEALED_ABOUT ayah=8:76 source=s: no ayah row for ayah=8:76']);
  });

  it('refuses a battle naming no place record, a battle or story naming no person record, a role that is no participation relation, and the same person twice', () => {
    const notARelation = 'BYSTANDER' as never;
    const entities: Entities = {
      ...none,
      agents: [{ slug: 'umar' }],
      events: ['badr', 'hijrah'],
      places: ['badr-wells'],
      eventPlaces: [{ event: 'badr', place: 'badr-wells' }, { event: 'badr', place: 'nowhere' }],
      eventPeople: [
        { event: 'badr', agent: 'umar', role: 'PARTICIPATED_IN', claims: ['c'] },
        { event: 'badr', agent: 'nobody', role: 'PARTICIPATED_IN', claims: ['c'] },
        { event: 'hijrah', agent: 'someone', role: 'STORY', claims: ['c'] },
        { event: 'badr', agent: 'umar', role: notARelation, claims: ['c'] },
        { event: 'badr', agent: 'umar', role: 'PARTICIPATED_IN', claims: ['c'] },
      ],
    };
    expect(checkDatabase(folder(), entities).toSorted()).toEqual([
      'event_person event=badr agent=nobody role=PARTICIPATED_IN: no agent row for agent=nobody',
      "event_person event=badr agent=umar role=BYSTANDER: CHECK constraint failed: role IN ('PARTICIPATED_IN', 'ABSENT_FROM', 'STORY')",
      'event_person event=badr agent=umar role=PARTICIPATED_IN: UNIQUE constraint failed: event_person.event, event_person.agent, event_person.role',
      'event_person event=hijrah agent=someone role=STORY: no agent row for agent=someone',
      'event_person_claim event=badr agent=umar role=BYSTANDER claim=c: no event_person row for event=badr agent=umar role=BYSTANDER',
      'event_person_claim event=badr agent=umar role=PARTICIPATED_IN claim=c: UNIQUE constraint failed: event_person_claim.event, event_person_claim.agent, event_person_claim.role, event_person_claim.claim',
      'event_place event=badr place=nowhere: no place row for place=nowhere',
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

describe('the battle roster view', () => {
  const attended = (status: 'PROPOSED' | 'DISPUTED', verification?: 'AS_PRINTED' | 'CHECKED') => folder(file => {
    file.mentions.push({ id: 'm2', parent: 's1', exact: 'بدر', occurrence: 1, role: 'REFERENT' });
    file.identifications.push({ id: 'i2', mention: 'm2', event: 'badr', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
    file.assertions.push({ id: 'a2', subject: 'm1', predicate: 'PARTICIPATED_IN', value: { object: 'm2' }, restsOn: ['st1'], status, verification });
  });
  const roster = (folders: WorkFolder[], entities: Partial<Entities> = {}) => {
    const { db, problems } = openDatabase(folders, { ...none, agents: [{ slug: 'umar' }, { slug: 'ali' }, { slug: 'uthman' }], events: ['badr'], ...entities });
    expect(problems).toEqual([]);
    const rows = db.prepare('SELECT agent, disputed FROM battle_roster ORDER BY agent').all().map(row => (row as { agent: string; disputed: number }))
      .map(row => (row.disputed ? `${row.agent} على خلاف` : row.agent));
    db.close();
    return rows;
  };

  it('names whom a model sentence, a cited battle-file entry or a named list places there, and no one owed a source', () => {
    expect(roster(attended('PROPOSED'), {
      eventPeople: [{ event: 'badr', agent: 'ali', role: 'PARTICIPATED_IN', claims: ['c'] }, { event: 'badr', agent: 'uthman', role: 'PARTICIPATED_IN', claims: [] }],
    })).toEqual(['ali', 'umar']);
    expect(roster(folder(), { namedIn: [{ event: 'badr', agent: 'uthman', source: 'list', entry: 'عثمان بن عفان' }] })).toEqual(['uthman']);
  });

  it('names no one on a sentence nobody has checked yet', () => {
    expect(roster(attended('PROPOSED', 'AS_PRINTED'))).toEqual([]);
    expect(roster(attended('PROPOSED', 'CHECKED'))).toEqual(['umar']);
  });

  it('shows a disputed sentence, or a report against a cited absence, as «على خلاف»', () => {
    const absent = (claims: string[]) => ({ event: 'badr', agent: 'umar', role: 'ABSENT_FROM' as const, claims });
    expect(roster(attended('DISPUTED'))).toEqual(['umar على خلاف']);
    expect(roster(attended('PROPOSED'), { eventPeople: [absent(['c'])] })).toEqual(['umar على خلاف']);
    expect(roster(attended('PROPOSED'), { eventPeople: [absent([])] })).toEqual(['umar']);
    expect(roster(folder(), { eventPeople: [{ event: 'badr', agent: 'ali', role: 'PARTICIPATED_IN', claims: ['c'] }, { event: 'badr', agent: 'ali', role: 'ABSENT_FROM', claims: ['c'] }] })).toEqual(['ali على خلاف']);
  });

  it("leaves out a name only a list gives against a cited absence: al-Bukhari counts Uthman, who stayed behind, among Badr's people", () => {
    expect(roster(folder(), { namedIn: [{ event: 'badr', agent: 'uthman', source: 'list', entry: 'عثمان بن عفان' }],
      eventPeople: [{ event: 'badr', agent: 'uthman', role: 'ABSENT_FROM', claims: ['c'] }] })).toEqual([]);
  });

  it("gives each attendance the side its own quote names, the one named heads his own side, and two sides go to no side «على خلاف»", () => {
    const sided = (withs: string[]) => folder(file => {
      file.mentions.push({ id: 'm2', parent: 's1', exact: 'بدر', occurrence: 1, role: 'REFERENT' });
      file.identifications.push({ id: 'i2', mention: 'm2', event: 'badr', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
      file.mentions.push({ id: 'm3', parent: 's1', exact: 'علي', occurrence: 1, role: 'REFERENT' });
      file.identifications.push({ id: 'i3', mention: 'm3', agent: 'ali', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
      file.mentions.push({ id: 'm4', parent: 's1', exact: 'عثمان', occurrence: 1, role: 'REFERENT' });
      file.identifications.push({ id: 'i4', mention: 'm4', agent: 'uthman', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
      withs.forEach((mention, n) => file.assertions.push({ id: `a${n + 2}`, subject: 'm1', predicate: 'PARTICIPATED_IN', value: { object: 'm2', with: mention }, restsOn: ['st1'], status: 'PROPOSED' }));
    });
    const sides = (folders: WorkFolder[]) => {
      const { db, problems } = openDatabase(folders, { ...none, agents: [{ slug: 'umar' }, { slug: 'ali' }, { slug: 'uthman' }], events: ['badr'],
        eventPeople: [{ event: 'badr', agent: 'ali', role: 'PARTICIPATED_IN', claims: ['c'] }] });
      const rows = db.prepare('SELECT agent, side, disputed FROM battle_roster ORDER BY agent').all().map(row => row as { agent: string; side: string | null; disputed: number })
        .map(row => `${row.agent}:${row.side}${row.disputed ? ' على خلاف' : ''}`);
      db.close();
      return { rows, problems };
    };
    expect(sides(sided(['m3']))).toEqual({ rows: ['ali:ali', 'umar:ali'], problems: [] });
    expect(sides(sided(['m3', 'm4']))).toEqual({ rows: ['ali:null', 'umar:null على خلاف'], problems: [] });
  });

  it("leaves out a man whose own quote puts him with the enemy, and his fate with him", () => {
    const fought = (against: boolean) => folder(file => {
      file.mentions.push({ id: 'm2', parent: 's1', exact: 'بدر', occurrence: 1, role: 'REFERENT' }, { id: 'm3', parent: 's1', exact: 'المشركين', occurrence: 1, role: 'REFERENT' });
      file.identifications.push({ id: 'i2', mention: 'm2', event: 'badr', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
      file.assertions.push({ id: 'a2', subject: 'm1', predicate: 'PARTICIPATED_IN', value: { object: 'm2', ...(against && { with: 'm3' }) }, restsOn: ['st1'], status: 'PROPOSED' });
      file.assertions.push({ id: 'a3', subject: 'm1', predicate: 'KILLED_IN', value: { object: 'm2', said: 's1' }, restsOn: ['st1'], status: 'PROPOSED' });
    });
    const fates = (folders: WorkFolder[]) => {
      const { db } = openDatabase(folders, { ...none, agents: [{ slug: 'umar' }], events: ['badr'] });
      const rows = db.prepare('SELECT agent, fate FROM battle_fate').all().map(row => ({ ...row }));
      db.close();
      return rows;
    };
    expect(roster(fought(true))).toEqual([]);
    expect(fates(fought(true))).toEqual([]);
    expect(roster(fought(false))).toEqual(['umar']);
    expect(fates(fought(false))).toEqual([{ agent: 'umar', fate: 'KILLED_IN' }]);
  });

  it('puts a man killed there on the roster with no word of his attendance, and one the books dispute as «على خلاف»', () => {
    const fell = (predicate: 'KILLED_IN' | 'INJURED_IN', status: 'PROPOSED' | 'DISPUTED') => {
      const { db } = openDatabase(folder(file => {
        file.mentions.push({ id: 'm2', parent: 's1', exact: 'بدر', occurrence: 1, role: 'REFERENT' });
        file.identifications.push({ id: 'i2', mention: 'm2', event: 'badr', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
        file.assertions.push({ id: 'a2', subject: 'm1', predicate, value: { object: 'm2', said: 's1' }, restsOn: ['st1'], status });
      }), { ...none, agents: [{ slug: 'umar' }], events: ['badr'] });
      const rows = db.prepare('SELECT agent, killed, disputed FROM battle_roster').all().map(row => ({ ...row }));
      const quotes = db.prepare('SELECT agent, unit, statement FROM roster_quote').all().map(row => ({ ...row }));
      db.close();
      return { rows, quotes };
    };
    expect(fell('KILLED_IN', 'PROPOSED')).toEqual({ rows: [{ agent: 'umar', killed: 1, disputed: 0 }], quotes: [{ agent: 'umar', unit: 'u1', statement: 'st1' }] });
    expect(fell('KILLED_IN', 'DISPUTED').rows).toEqual([{ agent: 'umar', killed: 1, disputed: 1 }]);
    expect(fell('INJURED_IN', 'PROPOSED').rows).toEqual([]);
  });

  it('refuses a second live reading of one mention, so an ambiguous name never becomes two attendances', () => {
    const failing = check(file => {
      file.identifications.push({ id: 'i2', mention: 'm1', agent: 'umar', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
      file.identifications.push({ id: 'i3', mention: 'm1', agent: 'umar', basis: [{ span: 's1', role: 'NASAB' }], status: 'REJECTED' });
    });
    expect(failing.filter(line => line.includes('UNIQUE'))).toEqual(['identification unit=u1 id=i2: UNIQUE constraint failed: identification.unit, identification.mention']);
  });
});

describe('a shown row and its quote', () => {
  const unquoted = (folders: WorkFolder[], entities: Partial<Entities>) =>
    checkDatabase(folders, { ...none, agents: [{ slug: 'umar' }, { slug: 'ali' }], events: ['badr'], ...entities }).filter(line => line.includes('no source text to open'));

  it('refuses a roster name whose only source is a claim with no quoted citation', () => {
    const entry = { event: 'badr', agent: 'ali', role: 'PARTICIPATED_IN' as const, claims: ['bare'] };
    expect(unquoted(folder(), { eventPeople: [entry], claims: [{ key: 'bare', quotes: [] }] })).toEqual(['battle_roster badr ali: shown with no source text to open (docs/data-pipelines.md)']);
    expect(unquoted(folder(), { eventPeople: [{ ...entry, claims: ['c'] }] })).toEqual([]);
  });

  it('refuses a tie no sentence states on either side, and takes the other side of a marriage as its quote', () => {
    const tie = (restsOn: string[]) => folder(file => {
      file.mentions.push({ id: 'm2', parent: 's1', exact: 'علي', occurrence: 1, role: 'REFERENT' });
      file.identifications.push({ id: 'i2', mention: 'm2', agent: 'ali', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' });
      file.assertions.push({ id: 'a2', subject: 'm1', predicate: 'MARRIED', value: { object: 'm2' }, restsOn, status: 'LEGACY' });
    });
    expect(unquoted(tie([]), {})).toEqual(['person_tie u1#a2: shown with no source text to open (docs/data-pipelines.md)']);
    expect(unquoted(tie(['st1']), {})).toEqual([]);
    const both = tie([]);
    both[0].units[0].assertions.push({ id: 'a3', subject: 'm2', predicate: 'MARRIED', value: { object: 'm1' }, restsOn: ['st1'], status: 'PROPOSED' });
    expect(unquoted(both, {})).toEqual([]);
  });

  it('refuses a story person whose every source is a claim with no quote', () => {
    const person = { event: 'badr', agent: 'ali', speaks: false };
    expect(unquoted(folder(), { storyPeople: [{ ...person, source: 'claim:bare' }], claims: [{ key: 'bare', quotes: [] }] })).toEqual(['story_person badr ali: shown with no source text to open (docs/data-pipelines.md)']);
    expect(unquoted(folder(), { storyPeople: [{ ...person, source: 'claim:c' }, { ...person, source: 'hadith:bukhari:1' }] })).toEqual([]);
  });
});

describe('the person tie view', () => {
  const ties = (change: (file: UnitFile) => void) => {
    const { db, problems } = openDatabase(folder(file => {
      file.mentions.push({ id: 'm2', parent: 's1', exact: 'رَسُولِ اللَّهِ', occurrence: 1, role: 'REFERENT' });
      file.assertions.push({ id: 'a2', subject: 'm1', predicate: 'MARRIED', value: { object: 'm2' }, restsOn: ['st1'], status: 'PROPOSED' });
      change(file);
    }), { ...none, agents: [{ slug: 'umar' }, { slug: 'prophet-muhammad' }, { slug: 'ali' }] });
    expect(problems).toEqual([]);
    const rows = db.prepare('SELECT assertion, predicate, subject, object FROM person_tie').all();
    db.close();
    return rows.map(row => ({ ...row }));
  };

  it('reads «رسول الله» no identification names as the Prophet ﷺ, as the person pages do', () => {
    expect(ties(() => {})).toEqual([{ assertion: 'a2', predicate: 'MARRIED', subject: 'umar', object: 'prophet-muhammad' }]);
  });

  it('follows an identification over the standing name, and drops a rejected reading or a rejected tie', () => {
    expect(ties(file => file.identifications.push({ id: 'i2', mention: 'm2', agent: 'ali', basis: [{ span: 's1', role: 'NASAB' }], status: 'PROPOSED' })))
      .toEqual([{ assertion: 'a2', predicate: 'MARRIED', subject: 'umar', object: 'ali' }]);
    expect(ties(file => file.identifications.push({ id: 'i2', mention: 'm2', agent: 'ali', basis: [{ span: 's1', role: 'NASAB' }], status: 'REJECTED' }))).toEqual([]);
    expect(ties(file => { file.assertions[1].status = 'REJECTED'; })).toEqual([]);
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
    const failing = checkDatabase(loadModel('.'), await checkedEntities());
    const known = JSON.parse(readFileSync(knownFailuresFile, 'utf8')) as string[];
    expect(againstKnown(failing, known)).toEqual({ fresh: [], fixed: [] });
  });

  it('holds the same person ties the profiles read, each from the same assertion', async () => {
    const folders = loadModel('.');
    const stated = [...profilesFromModel(folders, '.').entries()].flatMap(([subject, entries]) => entries
      .filter(entry => (TIE_PREDICATES as readonly string[]).includes(entry.predicate) && entry.object)
      .map(entry => `${entry.unit}#${entry.assertionId} ${entry.predicate} ${subject} ${entry.object}`));
    const { db } = openDatabase(folders, await checkedEntities());
    const rows = db.prepare('SELECT unit, assertion, predicate, subject, object FROM person_tie').all() as Record<string, string>[];
    db.close();
    expect(stated.length).toBeGreaterThan(0);
    expect(rows.map(row => `${row.unit}#${row.assertion} ${row.predicate} ${row.subject} ${row.object}`).sort()).toEqual(stated.sort());
  }, 60_000);
});
