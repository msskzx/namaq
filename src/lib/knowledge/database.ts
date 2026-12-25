import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import surahs from '@shared/data/quran/surahs.json';
import { splitRef } from '../model/refs';
import { assertionStatuses, basisRoles, genres, identificationStatuses, layers, mentionRoles, predicates, statementRoles, verifications, voices, type Chain, type WorkFolder } from '../model/types';

const among = (column: string, values: readonly string[]) => `CHECK (${column} IN (${values.map((value) => `'${value}'`).join(', ')}))`;
const inUnit = (column: string, table: string) => `FOREIGN KEY (unit, ${column}) REFERENCES ${table} (unit, id)`;

const TABLES = `
CREATE TABLE agent (slug TEXT PRIMARY KEY);
CREATE TABLE event (slug TEXT PRIMARY KEY);
CREATE TABLE place (slug TEXT PRIMARY KEY);
CREATE TABLE title (slug TEXT PRIMARY KEY);
CREATE TABLE work (slug TEXT PRIMARY KEY, genre TEXT NOT NULL ${among('genre', genres)});
CREATE TABLE edition (slug TEXT PRIMARY KEY, work TEXT NOT NULL REFERENCES work, UNIQUE (work, slug));
CREATE TABLE witness (slug TEXT PRIMARY KEY, edition TEXT NOT NULL UNIQUE REFERENCES edition);
CREATE TABLE unit (id TEXT PRIMARY KEY, work TEXT NOT NULL REFERENCES work, type TEXT NOT NULL);
CREATE TABLE record (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, PRIMARY KEY (unit, id));
CREATE TABLE span (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, work TEXT NOT NULL, edition TEXT NOT NULL,
  layer TEXT NOT NULL ${among('layer', layers)}, PRIMARY KEY (unit, id), FOREIGN KEY (work, edition) REFERENCES edition (work, slug));
CREATE TABLE report (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, named_unit TEXT NOT NULL CHECK (named_unit = unit),
  voice TEXT NOT NULL ${among('voice', voices)}, origin TEXT, PRIMARY KEY (unit, id), ${inUnit('origin', 'mention')});
CREATE TABLE narrator (unit TEXT NOT NULL, report TEXT NOT NULL, mention TEXT NOT NULL, ${inUnit('report', 'report')}, ${inUnit('mention', 'mention')});
CREATE TABLE report_span (unit TEXT NOT NULL, report TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('report', 'report')}, ${inUnit('span', 'span')});
CREATE TABLE turn (unit TEXT NOT NULL, id TEXT NOT NULL, report TEXT NOT NULL, speaker TEXT, addressee TEXT, PRIMARY KEY (unit, id),
  ${inUnit('report', 'report')}, ${inUnit('speaker', 'mention')}, ${inUnit('addressee', 'mention')});
CREATE TABLE quoted_in (unit TEXT NOT NULL, report TEXT NOT NULL, turn TEXT NOT NULL, ${inUnit('report', 'report')}, ${inUnit('turn', 'turn')});
CREATE TABLE turn_span (unit TEXT NOT NULL, turn TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('turn', 'turn')}, ${inUnit('span', 'span')});
CREATE TABLE statement (unit TEXT NOT NULL, id TEXT NOT NULL, report TEXT NOT NULL, role TEXT NOT NULL ${among('role', statementRoles)},
  PRIMARY KEY (unit, id), ${inUnit('report', 'report')});
CREATE TABLE statement_span (unit TEXT NOT NULL, statement TEXT NOT NULL, span TEXT NOT NULL, UNIQUE (unit, statement, span),
  ${inUnit('statement', 'statement')}, ${inUnit('span', 'span')});
CREATE TABLE mention (unit TEXT NOT NULL, id TEXT NOT NULL, parent TEXT NOT NULL, role TEXT NOT NULL ${among('role', mentionRoles)},
  PRIMARY KEY (unit, id), ${inUnit('parent', 'span')});
CREATE TABLE identification (unit TEXT NOT NULL, id TEXT NOT NULL, mention TEXT NOT NULL, agent TEXT REFERENCES agent, event TEXT REFERENCES event, place TEXT REFERENCES place, ayat TEXT,
  status TEXT NOT NULL ${among('status', identificationStatuses)}, PRIMARY KEY (unit, id), ${inUnit('mention', 'mention')},
  CHECK ((agent IS NOT NULL) + (event IS NOT NULL) + (place IS NOT NULL) + (ayat IS NOT NULL) = 1));
CREATE TABLE identification_basis (unit TEXT NOT NULL, identification TEXT NOT NULL, span_unit TEXT NOT NULL, span TEXT NOT NULL,
  role TEXT NOT NULL ${among('role', basisRoles)}, ${inUnit('identification', 'identification')},
  FOREIGN KEY (span_unit, span) REFERENCES span (unit, id));
CREATE TABLE assertion (unit TEXT NOT NULL, id TEXT NOT NULL, subject TEXT NOT NULL, predicate TEXT NOT NULL ${among('predicate', predicates)},
  object TEXT, status TEXT NOT NULL ${among('status', assertionStatuses)}, verification TEXT ${among('verification', verifications)}, PRIMARY KEY (unit, id),
  ${inUnit('subject', 'mention')}, ${inUnit('object', 'mention')});
CREATE TABLE ayah (address TEXT PRIMARY KEY);
CREATE TABLE ayah_link (unit TEXT NOT NULL, assertion TEXT NOT NULL, ayah TEXT NOT NULL REFERENCES ayah,
  PRIMARY KEY (unit,assertion), ${inUnit('assertion','assertion')});
CREATE INDEX by_ayah ON ayah_link(ayah);
CREATE TABLE title_holding (unit TEXT NOT NULL, assertion TEXT NOT NULL, title TEXT NOT NULL REFERENCES title, ${inUnit('assertion', 'assertion')});
CREATE TABLE agent_name (agent TEXT NOT NULL REFERENCES agent, unit TEXT NOT NULL, mention TEXT NOT NULL, ${inUnit('mention', 'mention')});
CREATE TABLE assertion_span (unit TEXT NOT NULL, assertion TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('assertion', 'assertion')}, ${inUnit('span', 'span')});
CREATE TABLE rests_on (unit TEXT NOT NULL, assertion TEXT NOT NULL, statement TEXT NOT NULL, UNIQUE (unit, assertion, statement),
  ${inUnit('assertion', 'assertion')}, ${inUnit('statement', 'statement')});
CREATE TABLE rejected_by (unit TEXT NOT NULL, assertion TEXT NOT NULL, statement TEXT NOT NULL, UNIQUE (unit, assertion, statement),
  ${inUnit('assertion', 'assertion')}, ${inUnit('statement', 'statement')});
CREATE TABLE sharh_link (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, explains TEXT NOT NULL REFERENCES unit,
  PRIMARY KEY (unit, id), UNIQUE (unit, explains));
CREATE TABLE sharh_basis (unit TEXT NOT NULL, link TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('link', 'sharh_link')}, ${inUnit('span', 'span')});
CREATE TABLE event_link (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, PRIMARY KEY (unit, id));
CREATE TABLE event_link_unit (unit TEXT NOT NULL, link TEXT NOT NULL, target TEXT NOT NULL REFERENCES unit, UNIQUE (unit, link, target),
  ${inUnit('link', 'event_link')});
CREATE TABLE event_basis (unit TEXT NOT NULL, link TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('link', 'event_link')}, ${inUnit('span', 'span')});
`;

type Row = Record<string, SQLInputValue | undefined>;

function chainParts(chain: Chain): { spans: string[]; narrators: string[] } {
  const own = chain.elements.map((element) => ('kind' in element ? { spans: element.marker ?? [], narrators: [] } : { spans: element.mode, narrators: [element.narrator] }));
  const parts = [...own, { spans: chain.tahwil ?? [], narrators: [] }, ...(chain.branches ?? []).map(chainParts)];
  return { spans: parts.flatMap((part) => part.spans), narrators: parts.flatMap((part) => part.narrators) };
}

export interface Entities {
  readonly agents: Iterable<{ readonly slug: string; readonly nameFrom?: { readonly unit: string; readonly mention: string } }>;
  readonly places: Iterable<string>;
  readonly events: Iterable<string>;
  readonly titles: Iterable<string>;
}

function rowsOf(folders: WorkFolder[], { agents, events, places, titles }: Entities) {
  const rows: [table: string, row: Row][] = [];
  const add = (table: string, row: Row) => rows.push([table, row]);
  for (const surah of surahs) for (let n=1;n<=surah.numberOfAyat;n++) add('ayah',{address:surah.number+':'+n});
  const named: Row[] = [];
  for (const { slug, nameFrom } of agents) {
    add('agent', { slug });
    if (nameFrom) named.push({ agent: slug, unit: nameFrom.unit, mention: nameFrom.mention });
  }
  for (const slug of places) add('place', { slug });
  for (const slug of events) add('event', { slug });
  for (const slug of titles) add('title', { slug });
  for (const { work, editions, witnesses, units } of folders) {
    add('work', { slug: work.slug, genre: work.genre });
    for (const edition of editions) add('edition', { slug: edition.slug, work: edition.work });
    for (const witness of witnesses) add('witness', { slug: witness.slug, edition: witness.edition });
    for (const file of units) {
      const unit = file.unit.id;
      add('unit', { id: unit, work: file.unit.work, type: file.unit.type });
      for (const kind of [file.spans, file.reports, file.statements, file.mentions, file.identifications, file.assertions, file.sharhLinks ?? [], file.eventLinks ?? []])
        for (const { id } of kind) add('record', { unit, id });
      for (const report of file.reports) for (const scene of report.scenes ?? []) for (const { id } of scene.turns) add('record', { unit, id });
      for (const span of file.spans) add('span', { unit, id: span.id, work: file.unit.work, edition: span.edition, layer: span.layer });
      for (const report of file.reports) {
        add('report', { unit, id: report.id, named_unit: report.unit, voice: report.voice, origin: 'mention' in report.origin ? report.origin.mention : undefined });
        const chain = report.chain ? chainParts(report.chain) : { spans: [], narrators: [] };
        const spans = [...(report.frame ?? []), report.isnadSpan, report.voiceBasis, ...chain.spans].filter((span) => span !== undefined);
        for (const span of spans) add('report_span', { unit, report: report.id, span });
        for (const mention of chain.narrators) add('narrator', { unit, report: report.id, mention });
        for (const scene of report.scenes ?? []) {
          if (scene.inTurn !== undefined) add('quoted_in', { unit, report: report.id, turn: scene.inTurn });
          for (const turn of scene.turns) {
            add('turn', { unit, id: turn.id, report: report.id, speaker: turn.speaker, addressee: turn.addressee });
            for (const span of turn.spans) add('turn_span', { unit, turn: turn.id, span });
          }
        }
      }
      for (const statement of file.statements) {
        add('statement', { unit, id: statement.id, report: statement.report, role: statement.role });
        for (const span of statement.spans) add('statement_span', { unit, statement: statement.id, span });
      }
      for (const mention of file.mentions) add('mention', { unit, id: mention.id, parent: mention.parent, role: mention.role });
      for (const identification of file.identifications) {
        const { id, mention, agent, event, place, ayat, status } = identification;
        add('identification', { unit, id, mention, agent, event, place, ayat, status });
        for (const basis of identification.basis) {
          const ref = splitRef(basis.span);
          add('identification_basis', { unit, identification: id, span_unit: ref.unit ?? unit, span: ref.span, role: basis.role });
        }
      }
      for (const assertion of file.assertions) {
        const { id, subject, predicate, value, status, verification } = assertion;
        add('assertion', { unit, id, subject, predicate, object: 'object' in value ? value.object : undefined, status, verification });
        const spans = 'spans' in value ? [...value.spans, ...('yearFrom' in value && value.yearFrom ? [value.yearFrom] : []), ...('decadeFrom' in value && value.decadeFrom ? [value.decadeFrom] : [])] : value.word ? [value.word.span] : [];
        for (const span of spans) add('assertion_span', { unit, assertion: id, span });
        for (const statement of assertion.rejectedBy ?? []) add('rejected_by', { unit, assertion: id, statement });
        for (const statement of assertion.restsOn) add('rests_on', { unit, assertion: id, statement });
        if (predicate==='ABOUT_AYAH' || predicate==='REVEALED_ABOUT')
          add('ayah_link',{unit,assertion:id,ayah:'classified' in value ? value.classified : undefined});
        if (predicate === 'title') add('title_holding', { unit, assertion: id, title: 'classified' in value ? value.classified : undefined });
      }
      for (const link of file.sharhLinks ?? []) {
        add('sharh_link', { unit, id: link.id, explains: link.explains });
        for (const span of link.basis) add('sharh_basis', { unit, link: link.id, span });
      }
      for (const link of file.eventLinks ?? []) {
        add('event_link', { unit, id: link.id });
        for (const target of link.units) add('event_link_unit', { unit, link: link.id, target });
        for (const span of link.basis) add('event_basis', { unit, link: link.id, span });
      }
    }
  }
  for (const row of named) add('agent_name', row);
  return rows;
}

const named = (row: Row, keys: string[]) => keys.filter((key) => row[key] !== undefined && row[key] !== null).map((key) => `${key}=${String(row[key])}`).join(' ');
const described = (table: string, row: Row) => `${table} ${named(row, 'id' in row ? ['unit', 'id', 'slug'] : Object.keys(row))}`;

function populate(db: DatabaseSync, folders: WorkFolder[], entities: Entities) {
  db.exec(TABLES);
  const problems: string[] = [];
  const inserts = new Map<string, ReturnType<DatabaseSync['prepare']>>();
  for (const [table, row] of rowsOf(folders, entities)) {
    const columns = Object.keys(row);
    const key = `${table}(${columns.join(',')})`;
    if (!inserts.has(key)) inserts.set(key, db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`));
    try {
      inserts.get(key)!.run(...columns.map((column) => row[column] ?? null));
    } catch (error) {
      problems.push(`${described(table, row)}: ${(error as Error).message}`);
    }
  }
  const unnamed = db.prepare(`SELECT * FROM agent_name n WHERE NOT EXISTS (SELECT 1 FROM identification i
    WHERE i.unit = n.unit AND i.mention = n.mention AND i.agent = n.agent AND i.status <> 'REJECTED')`).all() as Row[];
  for (const row of unnamed) problems.push(`${described('agent_name', row)}: the mention is not identified as ${String(row.agent)}`);
  const failed = db.prepare('PRAGMA foreign_key_check').all() as { table: string; rowid: number; parent: string; fkid: number }[];
  for (const { table, rowid, parent, fkid } of failed) {
    const key = (db.prepare(`PRAGMA foreign_key_list(${table})`).all() as { id: number; from: string }[]).filter((each) => each.id === fkid).map((each) => each.from);
    const row = db.prepare(`SELECT * FROM ${table} WHERE rowid = ?`).get(rowid) as Row;
    problems.push(`${described(table, row)}: no ${parent} row for ${named(row, key)}`);
  }
  return problems;
}

function usingDatabase<T>(run: (db: DatabaseSync) => T): T {
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
  try {
    return run(db);
  } finally {
    db.close();
  }
}

export function checkDatabase(folders: WorkFolder[], entities: Entities): string[] {
  return usingDatabase(db => populate(db, folders, entities));
}

function freeze(value: unknown) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freeze);
  }
}

export function withModelDatabase<T>(input: WorkFolder[], entities: Entities,
  use: (context: {db: DatabaseSync; folders: WorkFolder[]}) => T): T {
  const folders = structuredClone(input);
  return usingDatabase(db => {
    const failures = populate(db, folders, entities);
    if (failures.length) throw new Error(failures.join('\n'));
    db.exec('PRAGMA query_only = ON');
    const keys = new Set(db.prepare('SELECT unit, id FROM assertion').all().map(row => JSON.stringify([row.unit,row.id])));
    for (const folder of folders) for (const file of folder.units) for (const a of file.assertions) {
      if (!keys.delete(JSON.stringify([file.unit.id,a.id]))) throw new Error('missing assertion '+file.unit.id+'#'+a.id);
    }
    if (keys.size) throw new Error('unexpected SQL assertions');
    freeze(folders);
    const result = use({db,folders});
    if (result instanceof Promise) throw new Error('materialize the snapshot synchronously');
    return result;
  });
}
