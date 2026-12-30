import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { eventSlugs, placeSlugs } from '../catalog/loadCatalog';
import { checkModel } from './check';
import { loadModel, ModelShapeError } from './load';
import { assertionStatuses, type UnitFile } from './types';

const NAME = 'الزُّبَيْرُ بنُ العَوَّامِ بنِ خُوَيْلِدِ بنِ أَسَدِ بنِ عَبْدِ العُزَّى';
const PAGE = `٣ - ${NAME} * (ع)\n\nابْنِ قُصَيِّ بنِ كِلاَبِ بنِ مُرَّةَ بنِ كَعْبِ بنِ لُؤَيِّ بنِ غَالِبٍ.\n\nقُتِلَ فِي رَجَبٍ، سَنَةَ سِتٍّ وَثَلاَثِيْنَ مِنَ الْهِجْرَةِ.\n\nوَرَوَى: اللَّيْثُ، عَنْ أَبِي الأَسْوَدِ، عَنْ عُرْوَةَ، قَالَ:\n`;

function unit(): UnitFile {
  return {
    unit: { id: 'u1', work: 'siyar', type: 'tarjama', numbers: { printed: '٣' } },
    spans: [
      {
        id: 'sp1',
        edition: 'ed',
        volume: 4,
        page: '41',
        layer: 'MAIN',
        exact: NAME,
        prefix: '٣ - ',
      },
      {
        id: 'sp2',
        edition: 'ed',
        volume: 4,
        page: '41',
        layer: 'MAIN',
        exact: '٣ - الزُّبَيْرُ بنُ العَوَّامِ',
      },
    ],
    reports: [
      {
        id: 'r1',
        unit: 'u1',
        ordinal: 1,
        voice: 'AUTHOR',
        voiceBasis: 'sp2',
        origin: { workAuthor: true },
        chainState: 'DEFERRED',
      },
    ],
    statements: [{ id: 'st1', report: 'r1', spans: ['sp1'], role: 'AUTHOR_REPORT' }],
    mentions: [{ id: 'm1', parent: 'sp1', exact: 'الزُّبَيْرُ', occurrence: 1, role: 'SUBJECT' }],
    identifications: [
      {
        id: 'i1',
        mention: 'm1',
        agent: 'az-zubayr',
        basis: [{ span: 'sp2', role: 'SAME_WORK_EXPLICIT' }],
        status: 'PROPOSED',
      },
    ],
    assertions: [
      {
        id: 'a1',
        subject: 'm1',
        predicate: 'NAME', role: 'full',
        value: { spans: ['sp1'] },
        restsOn: ['st1'],
        status: 'PROPOSED',
      },
    ],
  };
}

let root: string;

function write(file: UnitFile) {
  const dir = join(root, 'data/works/siyar');
  mkdirSync(join(dir, 'units'), { recursive: true });
  writeFileSync(
    join(dir, 'work.json'),
    JSON.stringify({ slug: 'siyar', author: 'al-dhahabi', genre: 'TARAJEM' }),
  );
  writeFileSync(
    join(dir, 'editions.json'),
    JSON.stringify({
      editions: [{ slug: 'ed', work: 'siyar', publisher: 'test', editors: [], printing: '1' }],
      witnesses: [
        {
          slug: 'wit',
          edition: 'ed',
          vowelled: true,
          hasFootnotes: false,
          checkedAgainstPrint: false,
        },
      ],
    }),
  );
  writeFileSync(join(dir, 'units/u1.json'), JSON.stringify(file));
  const pages = join(root, 'data/history/sources/wit/v4');
  mkdirSync(pages, { recursive: true });
  writeFileSync(join(pages, '41.md'), PAGE);
}

function issuesFor(change: (file: UnitFile) => void) {
  const file = unit();
  change(file);
  write(file);
  try {
    return checkModel(loadModel(root), root);
  } catch (error) {
    if (error instanceof ModelShapeError) return error.problems;
    throw error;
  }
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'model-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('checkModel', () => {
  it('keeps opposing statements distinct from a disputed reading’s support', () => {
    const issues = issuesFor(file => {
      file.assertions[0].counterEvidence = ['st1', 'unknown'];
    }).join('\n');
    expect(issues).toContain('counterEvidence requires a disputed reading');
    expect(issues).toContain('repeated counterEvidence statement st1');
    expect(issues).toContain('unknown counterEvidence statement unknown');
  });

  it('accepts a unit whose spans resolve and whose records agree', () => {
    expect(issuesFor(() => {})).toEqual([]);
  });

  it('rejects graph-only subjects and classifications before unit projection', () => {
    const file = unit();
    const identity = file.identifications[0];
    delete identity.agent;
    identity.place = 'site';
    const check = () => {
      write(file);
      return checkModel(loadModel(root), root, undefined, new Set(['site']));
    };
    expect(check().join()).toMatch(/subject is identified as a place/);
    const assertion = file.assertions[0];
    assertion.predicate = 'TYPE';
    assertion.role = 'place';
    assertion.value = { spans: ['sp1'], classified: 'مدينة' };
    expect(check().join()).toMatch(/invalid PERSON type/);
    assertion.value.classified = 'OTHER';
    expect(check().join()).toMatch(/TYPE.*not one of/);
    assertion.role = 'action';
    assertion.value.classified = 'BATTLE';
    expect(check().join()).toMatch(/subject is identified as a place/);
    delete assertion.role;
    assertion.predicate = 'LATITUDE';
    assertion.value = { spans: ['sp1'] };
    expect(check().join()).toMatch(/graph reading/);
  });

  it('fails a span that does not resolve', () => {
    expect(issuesFor((f) => (f.spans[0].exact = `${NAME} بنِ زَيْدٍ`)).join()).toMatch(
      /span sp1.*0 times/,
    );
  });

  it('fails a span on a page with no text', () => {
    expect(issuesFor((f) => (f.spans[0].page = '99')).join()).toMatch(/no MAIN text/);
  });

  it('fails a mention that is not in its parent span', () => {
    expect(issuesFor((f) => (f.mentions[0].exact = 'عُمَرُ')).join()).toMatch(/mention m1/);
  });

  it("fails an identification whose basis is the mention's own span", () => {
    expect(issuesFor((f) => (f.identifications[0].basis[0].span = 'sp1')).join()).toMatch(
      /own span/,
    );
  });

  it.each(assertionStatuses)('requires a statement for a %s assertion', (status) => {
    expect(
      issuesFor((f) => {
        f.assertions[0].status = status;
        f.assertions[0].restsOn = [];
      }).join(),
    ).toMatch(/rests on no statement/);
  });

  it('fails an AUTHOR report with no voiceBasis, and a role that does not fit the voice', () => {
    expect(issuesFor((f) => delete f.reports[0].voiceBasis).join()).toMatch(/voiceBasis/);
    expect(issuesFor((f) => (f.statements[0].role = 'TRANSMITTED')).join()).toMatch(/does not fit/);
  });

  it('fails a predicate outside the closed list and a duplicate id', () => {
    expect(
      issuesFor((f) => ((f.assertions[0] as { predicate: string }).predicate = 'invented')).join(),
    ).toMatch(/assertions a1\.predicate: "invented" is not one of/);
    expect(issuesFor((f) => (f.statements[0].id = 'sp1')).join()).toMatch(/duplicate id sp1/);
  });

  it('reports, not throws, on values outside the closed lists', () => {
    expect(issuesFor((f) => ((f.reports[0] as { voice: string }).voice = 'BOGUS')).join()).toMatch(
      /reports r1\.voice: .*expected one of/,
    );
    expect(issuesFor((f) => ((f.mentions[0] as { role: string }).role = 'X')).join()).toMatch(
      /mentions m1\.role: .*expected one of/,
    );
    expect(
      issuesFor((f) => ((f.identifications[0] as { status: string }).status = 'REVIEWED')).join(),
    ).toMatch(/identifications \w+\.status: .*expected one of/);
  });

  it('treats a missing array as empty', () => {
    expect(issuesFor((f) => delete (f as Partial<UnitFile>).mentions)).not.toEqual([]);
  });

  it('fails an empty or non-integer mention quote', () => {
    expect(issuesFor((f) => (f.mentions[0].exact = '')).join()).toMatch(/empty quote/);
    expect(issuesFor((f) => (f.mentions[0].occurrence = 1.5)).join()).toMatch(/mentions m1\.occurrence: .*expected int/);
  });

  it("fails a basis whose text equals the mention's own span, and an EDITOR_NOTE basis on the main layer", () => {
    expect(
      issuesFor((f) => {
        f.spans.push({ ...f.spans[0], id: 'sp3' });
        f.identifications[0].basis[0].span = 'sp3';
      }).join(),
    ).toMatch(/own span/);
    expect(issuesFor((f) => (f.identifications[0].basis[0].role = 'EDITOR_NOTE')).join()).toMatch(
      /notes-layer/,
    );
  });

  it('fails a missing agent, a foreign report unit, a repeated span and a malformed value', () => {
    expect(issuesFor((f) => (f.identifications[0].agent = ' ')).join()).toMatch(/no agent/);
    expect(issuesFor((f) => (f.reports[0].unit = 'other')).join()).toMatch(/names unit/);
    expect(issuesFor((f) => (f.statements[0].spans = ['sp1', 'sp1'])).join()).toMatch(
      /repeats a span/,
    );
    expect(issuesFor((f) => (f.assertions[0].value = {} as never)).join()).toMatch(
      /assertions a1\.value: a value is one of/,
    );
    expect(
      issuesFor((f) => (f.assertions[0].value = { parsed: NaN, spans: ['sp1'] })).join(),
    ).toMatch(/assertions a1\.value: a value is one of/);
  });

  it('fails a frame or isnad span the unit does not define', () => {
    expect(issuesFor((f) => (f.reports[0].frame = ['nope'])).join()).toMatch(/unknown span nope/);
    expect(issuesFor((f) => (f.reports[0].isnadSpan = 'nope')).join()).toMatch(/unknown span nope/);
  });

  it("gives a chapter's bracketed headings to the editor, never the author", async () => {
    const [events, places] = await Promise.all([eventSlugs(), placeSlugs()]);
    const folders = loadModel('.');
    const year = folders.flatMap((folder) => folder.units).find((file) => file.unit.id === 'siyar-sira-sanah-3')!;
    const heading = year.reports.find((report) => report.voice === 'EDITOR_NOTE')!;
    const asked = () => checkModel(folders, '.', events, places).join('\n');
    expect(asked()).toBe('');
    heading.origin = { workAuthor: true };
    expect(asked()).toMatch(/only it, has the work's editor as origin/);
    Object.assign(heading, { voice: 'AUTHOR', voiceBasis: year.spans[0].id });
    expect(asked()).toMatch(/a heading in square brackets is the editor's/);
  });

  it('fails an AUTHOR statement that opens with a transmission formula', () => {
    expect(
      issuesFor((f) => {
        f.spans.push({
          id: 'sp3',
          edition: 'ed',
          volume: 4,
          page: '41',
          layer: 'MAIN',
          exact: 'وَرَوَى: اللَّيْثُ، عَنْ أَبِي الأَسْوَدِ',
        });
        f.statements[0].spans = ['sp3'];
      }).join(),
    ).toMatch(/transmission formula/);
  });

  it('fails two live identifications of one mention as the same agent', () => {
    expect(
      issuesFor((f) => f.identifications.push({ ...f.identifications[0], id: 'i2' })).join(),
    ).toMatch(/already identifies this mention as az-zubayr/);
  });

  it('accepts a death year assertion with parsed equal to the reader result', () => {
    expect(
      issuesFor((f) => {
        f.spans.push({
          id: 'sp3',
          edition: 'ed',
          volume: 4,
          page: '41',
          layer: 'MAIN',
          exact: 'سَنَةَ سِتٍّ وَثَلاَثِيْنَ',
        });
        f.assertions.push({
          id: 'a2',
          subject: 'm1',
          predicate: 'DEATH_DATE', role: 'year',
          value: { spans: ['sp3'], parsed: 36 },
          restsOn: ['st1'],
          status: 'PROPOSED',
        });
      }),
    ).toEqual([]);
  });

  it('reads an elided-decade year from its units and the decade of another span', () => {
    const add = (parsed: number, decadeFrom = 'sp4') => (f: UnitFile) => {
      f.spans.push({ id: 'sp3', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: 'سَنَةَ سِتٍّ', suffix: ' وَثَلاَثِيْنَ' });
      f.spans.push({ id: 'sp4', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: 'سَنَةَ سِتٍّ وَثَلاَثِيْنَ' });
      f.assertions.push({
        id: 'a2',
        subject: 'm1',
        predicate: 'DEATH_DATE', role: 'year',
        value: { spans: ['sp3'], parsed, decadeFrom },
        restsOn: ['st1'],
        status: 'PROPOSED',
      });
    };
    // The page prints the whole year, so the units span «سنة ست» stands in for an elided print such as «ثم سنة ثمان».
    expect(issuesFor(add(36))).toEqual([]);
    expect(issuesFor(add(46)).join()).toMatch(/parsed 46 but the quote and its decade read 36/);
    expect(issuesFor(add(36, 'nope')).join()).toMatch(/nope/);
  });

  it('accepts a died.age assertion read from its quote and fails an indefinite count', () => {
    const add = (exact: string, parsed: number) => (f: UnitFile) => {
      f.spans.push({ id: 'sp3', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact });
      f.assertions.push({
        id: 'a2',
        subject: 'm1',
        predicate: 'DEATH_AGE',
        value: { spans: ['sp3'], parsed },
        restsOn: ['st1'],
        status: 'PROPOSED',
      });
    };
    expect(issuesFor(add('سَنَةَ سِتٍّ وَثَلاَثِيْنَ', 36))).toEqual([]);
    expect(issuesFor(add('سَنَةَ سِتٍّ وَثَلاَثِيْنَ', 64)).join()).toMatch(/parsed 64 but the quote reads 36/);
    expect(issuesFor(add('وَلَهُ بِضْعٌ وَخَمْسُوْنَ سَنَةً', 50)).join()).toMatch(/parsed 50 but the quote reads nothing/);
  });

  it('keeps a cousin tie\'s word only as the page prints it, read as the word says', () => {
    const cousin = (word: object) => (f: UnitFile) => {
      f.mentions.push({ id: 'm2', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'REFERENT' });
      f.assertions.push({ id: 'a2', subject: 'm1', predicate: 'PATERNAL_COUSIN', value: { object: 'm2', word } as never, restsOn: ['st1'], status: 'PROPOSED' });
    };
    expect(issuesFor(cousin({ span: 'sp1', exact: 'ابْنُ عَمَّتِي', of: 'subject', kind: 'IBN_AMMA' })).join()).toMatch(/is not in span sp1/);
    expect(issuesFor(cousin({ span: 'sp1', exact: 'بنُ العَوَّامِ', of: 'subject', kind: 'IBN_AMM' })).join()).toMatch(/reads no tie, not IBN_AMM/);
  });

  it('names whom an attendance fought beside only by an agent mention inside its own quote', () => {
    const beside = (parent: string, predicate: 'PARTICIPATED_IN' | 'PATERNAL_COUSIN', identified = true) => (f: UnitFile) => {
      f.mentions.push({ id: 'm2', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'REFERENT' });
      f.mentions.push({ id: 'm3', parent, exact: 'الزُّبَيْرُ', occurrence: 1, role: 'REFERENT' });
      if (identified) f.identifications.push({ id: 'i3', mention: 'm3', agent: 'az-zubayr', basis: [{ span: 'sp2', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED' });
      f.assertions.push({ id: 'a2', subject: 'm1', predicate, value: { object: 'm2', with: 'm3' }, restsOn: ['st1'], status: 'PROPOSED' });
    };
    const about = (issues: string[]) => issues.filter(issue => /\bwith\b|fought beside/.test(issue));
    expect(about(issuesFor(beside('sp1', 'PARTICIPATED_IN')))).toEqual([]);
    expect(about(issuesFor(beside('sp2', 'PARTICIPATED_IN'))).join()).toMatch(/not in the quote the attendance rests on/);
    expect(about(issuesFor(beside('sp1', 'PARTICIPATED_IN', false))).join()).toMatch(/with must be identified as an agent/);
    expect(about(issuesFor(beside('sp1', 'PATERNAL_COUSIN'))).join()).toMatch(/only an attendance names whom he fought beside/);
  });

  it("takes the enemy's side as the book names it, with no person behind it", () => {
    const issues = issuesFor((f) => {
      f.mentions.push({ id: 'm3', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'REFERENT' });
      f.assertions.push({ id: 'a2', subject: 'm1', predicate: 'PARTICIPATED_IN', value: { object: 'm3', with: 'm3' }, restsOn: ['st1'], status: 'PROPOSED' });
    });
    expect(issues.join()).toMatch(/or name the side that fought the Muslims/);
  });

  it("keeps a fate in the book's own word, inside a statement it rests on", () => {
    const fate = (predicate: 'KILLED_IN' | 'INJURED_IN' | 'PARTICIPATED_IN', said?: string) => (f: UnitFile) => {
      f.mentions.push({ id: 'm2', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'REFERENT' });
      f.assertions.push({ id: 'a2', subject: 'm1', predicate, value: { object: 'm2', said }, restsOn: ['st1'], status: 'PROPOSED' });
    };
    const about = (issues: string[]) => issues.filter((issue) => /said|killed/.test(issue)).join();
    expect(about(issuesFor(fate('INJURED_IN')))).toMatch(/keeps the book's word/);
    expect(about(issuesFor(fate('INJURED_IN', 'sp1')))).toBe('');
    expect(about(issuesFor(fate('INJURED_IN', 'sp2')))).toMatch(/not in a statement it rests on/);
    expect(about(issuesFor(fate('KILLED_IN', 'sp1')))).toMatch(/does not say he was killed/);
    expect(about(issuesFor(fate('PARTICIPATED_IN', 'sp1')))).toMatch(/only a fate, an absence/);
  });

  it('accepts an office of a known kind and fails an unknown or missing kind', () => {
    const office = (value: object) => (f: UnitFile) => {
      f.assertions.push({
        id: 'a2',
        subject: 'm1',
        predicate: 'OFFICE',
        value: { spans: ['sp1'], ...value } as never,
        restsOn: ['st1'],
        status: 'PROPOSED',
      });
    };
    expect(issuesFor(office({ classified: 'caliph' }))).toEqual([]);
    expect(issuesFor(office({ classified: 'king' })).join()).toMatch(/OFFICE: "king" is not one of caliph, amir/);
    expect(issuesFor(office({})).join()).toMatch(/OFFICE needs a classified value/);
  });

  it('accepts a tie to an ayah of the mushaf and fails one that names no ayah', () => {
    const about = (classified?: string) => (f: UnitFile) => {
      const value = classified ? { spans: ['sp1'], classified } : { spans: ['sp1'] };
      f.assertions.push({ id: 'a2', subject: 'm1', predicate: 'ABOUT_AYAH', value, restsOn: ['st1'], status: 'PROPOSED' });
    };
    expect(issuesFor(about('114:6'))).toEqual([]);
    for (const key of ['114:7', '115:1', '2:0', 'al-ahzab 37'])
      expect(issuesFor(about(key)).join()).toMatch(/is not an ayah/);
    expect(issuesFor(about()).join()).toMatch(/ABOUT_AYAH needs its ayah/);
  });

  it('requires both ends of a revelation link on its supporting route', () => {
    const issues = (verseOutside: boolean, context?: 'counter' | 'interrupted') => issuesFor(f => {
      f.spans.push({id:'sp3',edition:'ed',volume:4,page:'41',layer:'MAIN',exact:'رَجَبٍ'});
      f.mentions.push({...f.mentions[0], id:'m2', parent:'sp3', exact:'رَجَبٍ'});
      const subject = verseOutside ? 'm2' : 'm1';
      const object = verseOutside ? 'm1' : 'm2';
      f.identifications[0].mention = object;
      f.identifications.push({id:'i2',mention:subject,ayat:'33:37',status:'PROPOSED',
        basis:[{span:verseOutside ? 'sp3' : 'sp1',role:'VERSE_REFERENCE'}]});
      f.assertions = [{id:'a2',subject,predicate:'REVEALED_ABOUT',value:{object},restsOn:['st1'],status:'PROPOSED'}];
      if (context) {
        f.statements.unshift({...f.statements[0],id:'against'});
        f.statements[1].spans = ['sp3'];
        if (context === 'counter') {
          f.assertions[0].status = 'DISPUTED';
          f.assertions[0].counterEvidence = ['against'];
        } else {
          f.spans.push({...f.spans[2],id:'middle',exact:'قُتِلَ'});
          f.statements.unshift({...f.statements[0],id:'between',spans:['middle']});
        }
      }
    });
    expect(issues(true, 'interrupted').join()).toMatch(/route does not identify whom/);
    expect(issues(true, 'counter').join()).toMatch(/route does not identify whom/);
    expect(issues(true).join()).toMatch(/route does not quote its ayah/);
    expect(issues(false).join()).toMatch(/route does not identify whom/);
  });

  it('requires the verse as the source of a revelation link', () => {
    expect(issuesFor(f => {
      f.assertions.push({ id: 'a2', subject: 'm1', predicate: 'REVEALED_ABOUT',
        value: { classified: '33:37', spans: ['sp1'] }, restsOn: ['st1'], status: 'PROPOSED' });
    }).join()).toMatch(/subject identified as an ayah/);
  });

  it('keeps classifications on the owner and role that allow them', () => {
    const classify = (classified: string, role?: string) => issuesFor(f => {
      f.assertions.push({ id: 'a2', subject: 'm1', predicate: 'TYPE', role,
        value: { classified, spans: ['sp1'] }, restsOn: ['st1'], status: 'PROPOSED' });
    });
    expect(classify('SAHABI')).toEqual([]);
    expect(classify('SARIYYAH').join()).toMatch(/invalid PERSON type/);
    expect(classify('SAHABI', 'action').join()).toMatch(/invalid EVENT type/);
  });

  it('takes an event identification for the object of a participation and checks its slug', () => {
    const participation = (identification: object) => (f: UnitFile) => {
      f.mentions.push({ id: 'm2', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'REFERENT' });
      f.assertions.push({
        id: 'a2',
        subject: 'm1',
        predicate: 'PARTICIPATED_IN',
        value: { object: 'm2' },
        restsOn: ['st1'],
        status: 'PROPOSED',
      });
      f.identifications.push({
        id: 'i2',
        mention: 'm2',
        basis: [{ span: 'sp2', role: 'SAME_WORK_EXPLICIT' }],
        status: 'PROPOSED',
        ...identification,
      });
    };
    const run = (change: (f: UnitFile) => void, events?: string[]) => {
      const file = unit();
      change(file);
      write(file);
      return checkModel(loadModel(root), root, events && new Set(events));
    };
    expect(run(participation({ event: 'badr' }), ['badr'])).toEqual([]);
    expect(run(participation({ event: 'badr' })).join()).toMatch(/no battle or event "badr"/);
    expect(run(participation({ event: 'nowhere' }), ['badr']).join()).toMatch(/no battle or event "nowhere"/);
    expect(run(participation({ agent: 'badr' }), ['badr']).join()).toMatch(/object of PARTICIPATED_IN must be identified as event, not agent/);
    const relation = (f: UnitFile) => {
      participation({ event: 'badr' })(f);
      f.assertions[f.assertions.length - 1].predicate = 'CHILD_OF';
    };
    expect(run(relation, ['badr']).join()).toMatch(/object of CHILD_OF must be identified as agent, not event/);
    expect(run(participation({ agent: 'badr', event: 'badr' })).join()).toMatch(/more than one of an agent, an event, a place and an ayah/);
    expect(run(participation({})).join()).toMatch(/no agent, event, place or ayah/);
  });

  describe('ties to a place', () => {
    const DIED = 'مَاتَ بِالبَصْرَةِ مِنْ أَرْضِ العِرَاقِ';
    const places = new Set(['basra', 'iraq']);
    const target = (id: string, mention: string, to: { agent?: string; event?: string; place?: string }): UnitFile['identifications'][number] =>
      ({ id, mention, basis: [{ span: 'sp2', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED', ...to });
    function issues(change: (f: UnitFile) => void) {
      const f = unit();
      f.spans.push({ id: 'died', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: DIED });
      f.statements.push({ id: 'st2', report: 'r1', spans: ['died'], role: 'AUTHOR_REPORT' });
      f.mentions.push(
        { id: 'basra', parent: 'died', exact: 'البَصْرَةِ', occurrence: 1, role: 'REFERENT' },
        { id: 'iraq', parent: 'died', exact: 'العِرَاقِ', occurrence: 1, role: 'REFERENT' },
      );
      f.identifications.push(target('i2', 'basra', { place: 'basra' }), target('i3', 'iraq', { place: 'iraq' }));
      f.assertions.push(
        { id: 'a2', subject: 'm1', predicate: 'DIED_AT', value: { object: 'basra' }, restsOn: ['st2'], status: 'PROPOSED' },
        { id: 'a3', subject: 'basra', predicate: 'PART_OF', value: { object: 'iraq' }, restsOn: ['st2'], status: 'PROPOSED' },
      );
      change(f);
      write(f);
      writeFileSync(join(root, 'data/history/sources/wit/v4/41.md'), PAGE + DIED + '\n');
      return checkModel(loadModel(root), root, new Set(['badr']), places).join('\n');
    }

    it('accepts a person and a place tied to a place their quote names', () => {
      expect(issues(() => {})).toBe('');
    });

    it('fails an end of the wrong kind', () => {
      expect(issues((f) => (f.identifications[1] = target('i2', 'basra', { event: 'badr' })))).toMatch(/object of DIED_AT must be identified as place, not event/);
      expect(issues((f) => (f.identifications[1] = target('i2', 'basra', { agent: 'basra' })))).toMatch(/PART_OF needs a subject identified as a place/);
      expect(issues((f) => f.identifications.splice(1, 1))).toMatch(/a2: its object is not identified as a place/);
      expect(issues((f) => (f.assertions[1].subject = 'iraq'))).toMatch(/a2: the subject is identified as a place/);
      expect(issues((f) => (f.assertions[1].value = { spans: ['died'] }))).toMatch(/DIED_AT needs its place as an identified mention/);
    });

    it('fails a tie resting on words that do not name the place', () => {
      expect(issues((f) => (f.assertions[1].restsOn = ['st1']))).toMatch(/a2: it rests on st1, which does not say it/);
      const named = (f: UnitFile) => {
        f.spans.push({ id: 'later', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: 'مِنْ أَرْضِ العِرَاقِ' });
        f.statements.push({ id: 'st3', report: 'r1', spans: ['later'], role: 'AUTHOR_REPORT' });
        f.mentions[2].parent = 'later';
        f.assertions[2].restsOn = ['st3'];
      };
      expect(issues(named)).toMatch(/a3: it rests on st3, which does not name its first place/);
    });

    it("keeps the book's own word for an origin", () => {
      expect(issues((f) => (f.assertions[1].predicate = 'ORIGIN'))).toMatch(/ORIGIN keeps the book's word/);
    });

    it('fails places inside each other, unless the views are disputed', () => {
      const reverse = (status: 'PROPOSED' | 'DISPUTED') => (f: UnitFile) =>
        f.assertions.push({ ...f.assertions[2], id: 'a4', subject: 'iraq', value: { object: 'basra' }, status });
      expect(issues(reverse('PROPOSED'))).toMatch(/PART_OF puts basra inside itself/);
      expect(issues(reverse('DISPUTED'))).toBe('');
      expect(issues((f) => (f.assertions[2].value = { object: 'basra' }))).toMatch(/PART_OF ties basra to itself/);
    });
  });

  describe('ties from an ayah', () => {
    const CAME = 'نَزَلَتْ {وَاتَّقُوا يَوْمًا} بِمِنًى يَوْمَ بَدْرٍ عَلَى النَّبِيِّ';
    const known = (id: string, mention: string, to: { event?: string; place?: string; ayat?: string }): UnitFile['identifications'][number] =>
      ({ id, mention, basis: [{ span: 'sp2', role: 'SAME_WORK_EXPLICIT' }], status: 'PROPOSED', ...to });
    function issues(change: (f: UnitFile) => void) {
      const f = unit();
      f.spans.push({ id: 'came', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: CAME });
      f.statements.push({ id: 'st2', report: 'r1', spans: ['came'], role: 'AUTHOR_REPORT' });
      f.mentions.push(
        { id: 'ayah', parent: 'came', exact: 'وَاتَّقُوا يَوْمًا', occurrence: 1, role: 'REFERENT' },
        { id: 'mina', parent: 'came', exact: 'مِنًى', occurrence: 1, role: 'REFERENT' },
        { id: 'day', parent: 'came', exact: 'بَدْرٍ', occurrence: 1, role: 'REFERENT' },
      );
      f.identifications.push(known('i2', 'ayah', { ayat: '2:281' }), known('i3', 'mina', { place: 'mina' }), known('i4', 'day', { event: 'badr' }));
      f.assertions.push(
        { id: 'a2', subject: 'ayah', predicate: 'REVEALED_AT', value: { object: 'mina' }, restsOn: ['st2'], status: 'PROPOSED' },
        { id: 'a3', subject: 'ayah', predicate: 'REVEALED_DURING', value: { object: 'day' }, restsOn: ['st2'], status: 'PROPOSED' },
      );
      change(f);
      write(f);
      writeFileSync(join(root, 'data/history/sources/wit/v4/41.md'), PAGE + CAME + '\n');
      return checkModel(loadModel(root), root, new Set(['badr']), new Set(['mina'])).join('\n');
    }

    it('accepts a standing person as the target of a revelation link unless explicitly rejected', () => {
      const about = (rejected: boolean) => issues(f => {
        f.mentions.push({ id: 'prophet', parent: 'came', exact: 'النَّبِيِّ', occurrence: 1, role: 'REFERENT' });
        f.assertions.push({ id: 'a4', subject: 'ayah', predicate: 'REVEALED_ABOUT', value: { object: 'prophet' }, restsOn: ['st2'], status: 'PROPOSED' });
        if (rejected) f.identifications.push({ ...known('i5', 'prophet', {}), agent: 'prophet-muhammad', status: 'REJECTED' });
      });
      expect(about(false)).toBe('');
      expect(about(true)).toMatch(/a4: its object is not identified/);
    });

    it('accepts an ayah or a run of ayat tied to the place and the event the passage names', () => {
      expect(issues(() => {})).toBe('');
      expect(issues((f) => (f.identifications[1].ayat = '2:285-286'))).toBe('');
    });

    it.each(['2:287', '2:285-287', '2:286-285', '2:0', '115:1', '2', '2:5-5'])('fails %s, which the mushaf does not have', (ayat) => {
      expect(issues((f) => (f.identifications[1].ayat = ayat))).toMatch(/i2: .* is not in the mushaf/);
    });

    it('fails an end of the wrong kind', () => {
      expect(issues((f) => (f.assertions[1].subject = 'm1'))).toMatch(/REVEALED_AT needs a subject identified as an ayah/);
      expect(issues((f) => (f.assertions[1].predicate = 'DIED_AT'))).toMatch(/a2: the subject is identified as an ayah/);
      expect(issues((f) => (f.assertions[1].value = { object: 'day' }))).toMatch(/object of REVEALED_AT must be identified as place, not event/);
      expect(issues((f) => f.identifications.splice(3, 1))).toMatch(/a3: its object is not identified as an event/);
      expect(issues((f) => (f.assertions[2].value = { spans: ['came'] }))).toMatch(/REVEALED_DURING needs an identified object/);
    });

    it('fails a tie resting on words that do not quote the ayah or do not name the place', () => {
      expect(issues((f) => (f.assertions[1].restsOn = ['st1']))).toMatch(/a2: it rests on st1, which does not quote its ayah\n.*a2: it rests on st1, which does not say it/);
    });
  });

  it('fails a parsed value different from the reader result', () => {
    expect(
      issuesFor((f) => {
        f.spans.push({
          id: 'sp3',
          edition: 'ed',
          volume: 4,
          page: '41',
          layer: 'MAIN',
          exact: 'سَنَةَ سِتٍّ وَثَلاَثِيْنَ',
        });
        f.assertions.push({
          id: 'a2',
          subject: 'm1',
          predicate: 'DEATH_DATE', role: 'year',
          value: { spans: ['sp3'], parsed: 99 },
          restsOn: ['st1'],
          status: 'PROPOSED',
        });
      }).join(),
    ).toMatch(/parsed.*99.*quote reads/);
  });

  it('fails an assertion with parsed but no date reader for its predicate', () => {
    expect(
      issuesFor((f) => {
        f.assertions[0].value = { spans: ['sp1'], parsed: 42 };
      }).join(),
    ).toMatch(/no date reader/);
  });

  it('fails a death month assertion without a death year on the same statement', () => {
    expect(
      issuesFor((f) => {
        f.assertions.push({
          id: 'a2',
          subject: 'm1',
          predicate: 'DEATH_DATE', role: 'month',
          value: { spans: ['sp1'] },
          restsOn: ['st1'],
          status: 'PROPOSED',
        });
      }).join(),
    ).toMatch(/needs a year on the same statement/);
  });

  it('fails a death day assertion without a death month on the same statement', () => {
    expect(
      issuesFor((f) => {
        f.assertions.push({
          id: 'a2',
          subject: 'm1',
          predicate: 'DEATH_DATE', role: 'day',
          value: { spans: ['sp1'] },
          restsOn: ['st1'],
          status: 'PROPOSED',
        });
      }).join(),
    ).toMatch(/needs a month on the same statement/);
  });

  const monthAndYear = (f: UnitFile) => {
    f.spans.push(
      { id: 'sp3', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: 'سَنَةَ سِتٍّ وَثَلاَثِيْنَ' },
      { id: 'sp4', edition: 'ed', volume: 4, page: '41', layer: 'MAIN', exact: 'رَجَبٍ', prefix: 'فِي ' },
    );
    f.assertions.push(
      { id: 'a2', subject: 'm1', predicate: 'DEATH_DATE', role: 'month', value: { spans: ['sp4'], parsed: 7 }, restsOn: ['st1'], status: 'PROPOSED' },
      { id: 'a3', subject: 'm1', predicate: 'DEATH_DATE', role: 'year', value: { spans: ['sp3'], parsed: 36 }, restsOn: ['st1'], status: 'PROPOSED' },
    );
  };

  it('accepts death month and death year on the same statement', () => {
    expect(issuesFor(monthAndYear)).toEqual([]);
  });

  it('fails a date predicate that carries no parsed number', () => {
    expect(
      issuesFor((f) => {
        monthAndYear(f);
        f.assertions[2].value = { spans: ['sp3'] };
      }).join(),
    ).toMatch(/DEATH_DATE needs a parsed number/);
  });

  it('fails a death month whose death year belongs to another subject', () => {
    expect(
      issuesFor((f) => {
        monthAndYear(f);
        f.mentions.push({ id: 'm2', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'SUBJECT' });
        f.assertions[2].subject = 'm2';
      }).join(),
    ).toMatch(/needs a year on the same statement/);
  });

  it('fails a death month whose death year is rejected', () => {
    expect(
      issuesFor((f) => {
        monthAndYear(f);
        f.assertions[2].status = 'REJECTED';
      }).join(),
    ).toMatch(/needs a year on the same statement/);
  });

  it('fails a date predicate whose value is an object and not a quote', () => {
    expect(
      issuesFor((f) => {
        f.mentions.push({ id: 'm2', parent: 'sp1', exact: 'العَوَّامِ', occurrence: 1, role: 'SUBJECT' });
        f.assertions.push({
          id: 'a2',
          subject: 'm1',
          predicate: 'DEATH_DATE', role: 'year',
          value: { object: 'm2' },
          restsOn: ['st1'],
          status: 'PROPOSED',
        });
      }).join(),
    ).toMatch(/DEATH_DATE needs a parsed number/);
  });

  const declare = (volumes: number[]) =>
    writeFileSync(
      join(root, 'data/history/sources/wit/source.json'),
      JSON.stringify({ slug: 'wit', title: 'test', volumes: volumes.map((number) => ({ number })) }),
    );

  it('fails a span whose volume the source manifest does not declare', () => {
    const file = unit();
    write(file);
    declare([5]);
    expect(checkModel(loadModel(root), root).join()).toMatch(/volume 4 is not declared by source wit/);
  });

  it('accepts a span whose volume the source manifest declares', () => {
    const file = unit();
    write(file);
    declare([4, 5]);
    expect(checkModel(loadModel(root), root)).toEqual([]);
  });

  it('skips the volume rule for a witness whose source has no manifest', () => {
    const file = unit();
    file.spans.forEach((span) => (span.volume = 9));
    write(file);
    const pages = join(root, 'data/history/sources/wit/v9');
    mkdirSync(pages, { recursive: true });
    writeFileSync(join(pages, '41.md'), PAGE);
    expect(checkModel(loadModel(root), root).join()).not.toMatch(/is not declared by source/);
  });
});
