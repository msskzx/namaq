// docs/plans/data-pipeline/plan.md, L5
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { HADITH_BOOKS } from '@shared/links';
import { STATUSES_BY_RELATION } from '../catalog/types';
import { standingAgent } from './referents';
import { splitRef } from './refs';
import { assertionStatuses, basisRoles, fates, genres, identificationStatuses, layers, mentionRoles, predicates, statementRoles, voices, type Chain, type WorkFolder } from './types';

const among = (column: string, values: readonly string[]) => `CHECK (${column} IN (${values.map((value) => `'${value}'`).join(', ')}))`;
const inUnit = (column: string, table: string) => `FOREIGN KEY (unit, ${column}) REFERENCES ${table} (unit, id)`;

export const TIE_PREDICATES = ['CHILD_OF', 'SIBLING_OF', 'MARRIED', 'PATERNAL_COUSIN'] as const;

const TABLES = `
CREATE TABLE agent (slug TEXT PRIMARY KEY);
CREATE TABLE event (slug TEXT PRIMARY KEY);
CREATE TABLE title (slug TEXT PRIMARY KEY);
CREATE TABLE ayah (key TEXT PRIMARY KEY);
CREATE TABLE story_source (event TEXT NOT NULL REFERENCES event, source TEXT NOT NULL, hadith INTEGER NOT NULL CHECK (hadith IN (0, 1)),
  CHECK (hadith = 0 OR ${Object.values(HADITH_BOOKS).map((book) => `(source GLOB 'hadith:${book}:[1-9]*' AND NOT substr(source, ${`hadith:${book}:`.length + 1}) GLOB '*[^0-9]*')`).join(' OR ')}));
CREATE TABLE story_person (event TEXT NOT NULL REFERENCES event, agent TEXT NOT NULL REFERENCES agent, source TEXT NOT NULL CHECK (source <> ''),
  speaks INTEGER NOT NULL CHECK (speaks IN (0, 1)));
CREATE TABLE story_ayah (event TEXT NOT NULL REFERENCES event, kind TEXT NOT NULL ${among('kind', ['RECITED', 'REVEALED_ABOUT'])},
  ayah TEXT NOT NULL REFERENCES ayah, about TEXT REFERENCES agent, source TEXT NOT NULL CHECK (source <> ''));
CREATE TABLE place (slug TEXT PRIMARY KEY);
CREATE TABLE event_place (event TEXT NOT NULL REFERENCES event, place TEXT NOT NULL REFERENCES place);
CREATE TABLE event_person (event TEXT NOT NULL REFERENCES event, agent TEXT NOT NULL REFERENCES agent, role TEXT NOT NULL ${among('role', [...Object.keys(STATUSES_BY_RELATION), 'STORY'])}, UNIQUE (event, agent, role));
CREATE TABLE named_in (event TEXT NOT NULL REFERENCES event, agent TEXT NOT NULL REFERENCES agent, source TEXT NOT NULL,
  entry TEXT NOT NULL CHECK (entry <> ''), UNIQUE (event, agent, source));
CREATE TABLE claim (key TEXT PRIMARY KEY);
CREATE TABLE claim_quote (claim TEXT NOT NULL REFERENCES claim, source TEXT NOT NULL, volume TEXT, page TEXT, quote TEXT NOT NULL CHECK (quote <> ''));
CREATE TABLE event_person_claim (event TEXT NOT NULL, agent TEXT NOT NULL, role TEXT NOT NULL, claim TEXT NOT NULL REFERENCES claim,
  UNIQUE (event, agent, role, claim), FOREIGN KEY (event, agent, role) REFERENCES event_person (event, agent, role));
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
CREATE TABLE identification (unit TEXT NOT NULL, id TEXT NOT NULL, mention TEXT NOT NULL, agent TEXT REFERENCES agent, event TEXT REFERENCES event, place TEXT REFERENCES place,
  status TEXT NOT NULL ${among('status', identificationStatuses)}, PRIMARY KEY (unit, id), ${inUnit('mention', 'mention')},
  CHECK ((agent IS NOT NULL) + (event IS NOT NULL) + (place IS NOT NULL) = 1));
CREATE TABLE standing_referent (unit TEXT NOT NULL, mention TEXT NOT NULL, agent TEXT NOT NULL REFERENCES agent, UNIQUE (unit, mention), ${inUnit('mention', 'mention')});
CREATE TABLE identification_basis (unit TEXT NOT NULL, identification TEXT NOT NULL, span_unit TEXT NOT NULL, span TEXT NOT NULL,
  role TEXT NOT NULL ${among('role', basisRoles)}, ${inUnit('identification', 'identification')},
  FOREIGN KEY (span_unit, span) REFERENCES span (unit, id));
CREATE TABLE assertion (unit TEXT NOT NULL, id TEXT NOT NULL, subject TEXT NOT NULL, predicate TEXT NOT NULL ${among('predicate', predicates)},
  object TEXT, beside TEXT, number INTEGER, kind TEXT, status TEXT NOT NULL ${among('status', assertionStatuses)}, PRIMARY KEY (unit, id),
  ${inUnit('subject', 'mention')}, ${inUnit('object', 'mention')}, ${inUnit('beside', 'mention')});
CREATE TABLE assertion_ayah (unit TEXT NOT NULL, assertion TEXT NOT NULL, ayah TEXT NOT NULL REFERENCES ayah, ${inUnit('assertion', 'assertion')});
CREATE TABLE title_holding (unit TEXT NOT NULL, assertion TEXT NOT NULL, title TEXT NOT NULL REFERENCES title, ${inUnit('assertion', 'assertion')});
CREATE TABLE agent_name (agent TEXT NOT NULL REFERENCES agent, unit TEXT NOT NULL, mention TEXT NOT NULL, ${inUnit('mention', 'mention')});
CREATE TABLE assertion_span (unit TEXT NOT NULL, assertion TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('assertion', 'assertion')}, ${inUnit('span', 'span')});
CREATE TABLE rests_on (unit TEXT NOT NULL, assertion TEXT NOT NULL, statement TEXT NOT NULL, UNIQUE (unit, assertion, statement),
  ${inUnit('assertion', 'assertion')}, ${inUnit('statement', 'statement')});
CREATE TABLE set_aside (unit TEXT NOT NULL, assertion TEXT NOT NULL, statement TEXT NOT NULL, UNIQUE (unit, assertion, statement),
  ${inUnit('assertion', 'assertion')}, ${inUnit('statement', 'statement')});
CREATE TABLE sharh_link (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, explains TEXT NOT NULL REFERENCES unit,
  PRIMARY KEY (unit, id), UNIQUE (unit, explains));
CREATE TABLE sharh_basis (unit TEXT NOT NULL, link TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('link', 'sharh_link')}, ${inUnit('span', 'span')});
CREATE TABLE event_link (unit TEXT NOT NULL REFERENCES unit, id TEXT NOT NULL, PRIMARY KEY (unit, id));
CREATE TABLE event_link_unit (unit TEXT NOT NULL, link TEXT NOT NULL, target TEXT NOT NULL REFERENCES unit, UNIQUE (unit, link, target),
  ${inUnit('link', 'event_link')});
CREATE TABLE event_basis (unit TEXT NOT NULL, link TEXT NOT NULL, span TEXT NOT NULL, ${inUnit('link', 'event_link')}, ${inUnit('span', 'span')});
CREATE UNIQUE INDEX one_reading ON identification (unit, mention) WHERE status <> 'REJECTED';
CREATE VIEW model_event_tie AS SELECT DISTINCT a.predicate, a.status, event_id.event, agent_id.agent, a.unit, a.id AS assertion FROM assertion a
  JOIN identification agent_id ON agent_id.unit = a.unit AND agent_id.mention = a.subject AND agent_id.status <> 'REJECTED' AND agent_id.agent IS NOT NULL
  JOIN identification event_id ON event_id.unit = a.unit AND event_id.mention = a.object AND event_id.status <> 'REJECTED' AND event_id.event IS NOT NULL
  WHERE a.predicate IN ('PARTICIPATED_IN', 'ABSENT_FROM', ${fates.map((fate) => `'${fate}'`).join(', ')}) AND a.status <> 'REJECTED';
CREATE VIEW opponent AS SELECT DISTINCT t.event, t.agent, t.unit, t.assertion FROM model_event_tie t
  JOIN assertion a ON a.unit = t.unit AND a.id = t.assertion WHERE t.predicate = 'PARTICIPATED_IN' AND a.beside IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM mention_agent w WHERE w.unit = a.unit AND w.mention = a.beside);
CREATE VIEW model_attendance AS SELECT event, agent, unit, assertion FROM model_event_tie WHERE predicate = 'PARTICIPATED_IN' AND status <> 'DISPUTED'
  AND (unit, assertion) NOT IN (SELECT unit, assertion FROM opponent);
CREATE VIEW battle_fate AS SELECT t.event, t.agent, t.predicate AS fate, t.status, t.unit, t.assertion FROM model_event_tie t
  WHERE t.predicate IN (${fates.map((fate) => `'${fate}'`).join(', ')}) AND (t.event, t.agent) NOT IN (SELECT event, agent FROM opponent);
CREATE VIEW roster_absence AS SELECT event, agent FROM event_person_claim WHERE role = 'ABSENT_FROM'
  UNION SELECT event, agent FROM model_event_tie WHERE predicate = 'ABSENT_FROM';
CREATE VIEW roster_source AS
  SELECT event, agent, 'claim' AS kind, claim AS ref FROM event_person_claim WHERE role = 'PARTICIPATED_IN'
  UNION ALL SELECT event, agent, 'assertion', unit || '#' || assertion FROM model_attendance
  UNION ALL SELECT event, agent, CASE status WHEN 'DISPUTED' THEN 'disputed' ELSE 'assertion' END, unit || '#' || assertion FROM battle_fate WHERE fate = 'KILLED_IN'
  UNION ALL SELECT event, agent, 'list', source || ': ' || entry FROM named_in
  UNION ALL SELECT event, agent, 'disputed', unit || '#' || assertion FROM model_event_tie WHERE predicate = 'PARTICIPATED_IN' AND status = 'DISPUTED'
    AND (unit, assertion) NOT IN (SELECT unit, assertion FROM opponent);
CREATE VIEW attendance_side AS SELECT DISTINCT t.event, t.agent, w.agent AS side FROM model_event_tie t
  JOIN assertion a ON a.unit = t.unit AND a.id = t.assertion JOIN mention_agent w ON w.unit = a.unit AND w.mention = a.beside
  WHERE t.predicate = 'PARTICIPATED_IN';
CREATE VIEW one_side AS SELECT event, agent, MAX(side) AS side FROM attendance_side GROUP BY event, agent HAVING COUNT(*) = 1;
CREATE VIEW battle_roster AS WITH beside AS MATERIALIZED (SELECT * FROM attendance_side), sole AS MATERIALIZED (SELECT * FROM one_side),
    absent AS MATERIALIZED (SELECT * FROM roster_absence)
  SELECT event, agent,
    CASE WHEN SUM(kind = 'disputed') > 0 OR (event, agent) IN (SELECT event, agent FROM absent)
      OR (SELECT COUNT(*) FROM beside s WHERE s.event = r.event AND s.agent = r.agent) > 1 THEN 1 ELSE 0 END AS disputed,
    COALESCE((SELECT side FROM sole s WHERE s.event = r.event AND s.agent = r.agent),
      (SELECT DISTINCT side FROM sole s WHERE s.event = r.event AND s.side = r.agent)) AS side,
    (event, agent) IN (SELECT event, agent FROM battle_fate WHERE fate = 'KILLED_IN') AS killed
  FROM roster_source r GROUP BY event, agent
  HAVING (event, agent) NOT IN (SELECT event, agent FROM absent) OR SUM(kind IN ('claim', 'assertion', 'disputed')) > 0;
CREATE VIEW roster_quote AS SELECT s.event, s.agent, a.predicate = 'PARTICIPATED_IN' AS n, r.rowid AS ord, r.unit, r.statement FROM roster_source s
  JOIN assertion a ON a.unit || '#' || a.id = s.ref AND s.kind IN ('assertion', 'disputed') JOIN rests_on r ON r.unit = a.unit AND r.assertion = a.id;
CREATE VIEW event_fact AS SELECT a.rowid AS n, a.unit, a.id AS assertion, subject.event, substr(a.predicate, 7) AS fact, a.status, a.number, a.kind, object.place,
    (a.unit, a.id) IN (SELECT unit, assertion FROM set_aside) AS set_aside FROM assertion a
  JOIN identification subject ON subject.unit = a.unit AND subject.mention = a.subject AND subject.status <> 'REJECTED' AND subject.event IS NOT NULL
  LEFT JOIN identification object ON object.unit = a.unit AND object.mention = a.object AND object.status <> 'REJECTED'
  WHERE a.predicate GLOB 'event.*' AND a.status <> 'REJECTED';
CREATE VIEW event_fact_quote AS
  SELECT f.n, r.rowid AS ord, f.unit, r.statement FROM event_fact f JOIN rests_on r ON r.unit = f.unit AND r.assertion = f.assertion
  UNION ALL SELECT f.n, 1000000000 + s.rowid, f.unit, s.statement FROM event_fact f JOIN set_aside s ON s.unit = f.unit AND s.assertion = f.assertion;
CREATE VIEW undecided_fact AS SELECT event, fact, COUNT(DISTINCT CASE WHEN status <> 'DISPUTED' THEN COALESCE(number, kind, place) END) AS accepted
  FROM event_fact GROUP BY event, fact HAVING accepted <> 1;
CREATE VIEW mention_agent AS
  SELECT unit, mention, agent FROM identification WHERE status <> 'REJECTED' AND agent IS NOT NULL
  UNION ALL SELECT unit, mention, agent FROM standing_referent;
CREATE VIEW person_tie AS SELECT a.rowid AS n, a.unit, a.id AS assertion, a.predicate, subject.agent AS subject, object.agent AS object FROM assertion a
  JOIN mention_agent subject ON subject.unit = a.unit AND subject.mention = a.subject
  JOIN mention_agent object ON object.unit = a.unit AND object.mention = a.object
  WHERE a.predicate IN (${TIE_PREDICATES.map((p) => `'${p}'`).join(', ')}) AND a.status <> 'REJECTED';
CREATE VIEW assertion_quote AS
  SELECT unit, assertion, span FROM assertion_span
  UNION SELECT r.unit, r.assertion, ss.span FROM rests_on r JOIN statement_span ss ON ss.unit = r.unit AND ss.statement = r.statement;
CREATE VIEW unquoted AS
  SELECT 'battle_roster' AS shown, event || ' ' || agent AS row FROM battle_roster b WHERE NOT EXISTS (
    SELECT 1 FROM roster_source s WHERE s.event = b.event AND s.agent = b.agent AND (
      (s.kind = 'claim' AND EXISTS (SELECT 1 FROM claim_quote q WHERE q.claim = s.ref))
      OR (s.kind IN ('assertion', 'disputed') AND EXISTS (SELECT 1 FROM assertion_quote q WHERE q.unit || '#' || q.assertion = s.ref))
      OR s.kind = 'list'))
  UNION ALL SELECT 'person_tie', unit || '#' || assertion FROM person_tie t WHERE NOT EXISTS (
    SELECT 1 FROM person_tie same JOIN assertion_quote q ON q.unit = same.unit AND q.assertion = same.assertion
    WHERE same.predicate = t.predicate AND ((same.subject = t.subject AND same.object = t.object)
      OR (t.predicate <> 'CHILD_OF' AND same.subject = t.object AND same.object = t.subject)))
  UNION ALL SELECT 'story_person', event || ' ' || agent FROM story_person p GROUP BY event, agent
    HAVING SUM(source NOT LIKE 'claim:%' OR EXISTS (SELECT 1 FROM claim_quote q WHERE 'claim:' || q.claim = p.source)) = 0;
CREATE VIEW story_link AS
  SELECT 'event:' || event AS one, 'TOLD_IN' AS t, source AS other, source AS src, 'event:' || event AS at FROM story_source WHERE hadith = 1
  UNION ALL SELECT 'event:' || event, CASE speaks WHEN 1 THEN 'SPEAKS_IN' ELSE 'IN_EVENT' END, 'person:' || agent, source, 'event:' || event FROM story_person
  UNION ALL SELECT 'event:' || event, kind, 'ayah:' || ayah, source, 'event:' || event FROM story_ayah
  UNION ALL SELECT 'person:' || about, kind, 'ayah:' || ayah, source, 'event:' || event FROM story_ayah WHERE about IS NOT NULL;
CREATE VIEW link_end AS SELECT one AS end_id, t, other AS to_id, src, at FROM story_link
  UNION SELECT other, t, one, src, at FROM story_link;
`;

type Row = Record<string, SQLInputValue | undefined>;

function chainParts(chain: Chain): { spans: string[]; narrators: string[] } {
  const own = chain.elements.map((element) => ('kind' in element ? { spans: element.marker ?? [], narrators: [] } : { spans: element.mode, narrators: [element.narrator] }));
  const parts = [...own, { spans: chain.tahwil ?? [], narrators: [] }, ...(chain.branches ?? []).map(chainParts)];
  return { spans: parts.flatMap((part) => part.spans), narrators: parts.flatMap((part) => part.narrators) };
}

// see docs/person-identity.md
export interface Entities {
  readonly agents: Iterable<{ readonly slug: string; readonly nameFrom?: { readonly unit: string; readonly mention: string } }>;
  readonly events: Iterable<string>;
  readonly titles: Iterable<string>;
  readonly ayat: Iterable<string>;
  readonly storySources: Iterable<{ readonly event: string; readonly source: string; readonly hadith: boolean }>;
  readonly storyPeople: Iterable<{ readonly event: string; readonly agent: string; readonly source: string; readonly speaks: boolean }>;
  readonly storyAyat: Iterable<{ readonly event: string; readonly kind: 'RECITED' | 'REVEALED_ABOUT'; readonly ayah: string; readonly about?: string; readonly source: string }>;
  readonly places: Iterable<string>;
  readonly eventPlaces: Iterable<{ readonly event: string; readonly place: string }>;
  readonly eventPeople: Iterable<{ readonly event: string; readonly agent: string; readonly role: keyof typeof STATUSES_BY_RELATION | 'STORY'; readonly claims: readonly string[] }>;
  readonly namedIn: Iterable<{ readonly event: string; readonly agent: string; readonly source: string; readonly entry: string }>;
  readonly claims: Iterable<{ readonly key: string; readonly quotes: readonly { readonly source: string; readonly volume?: string; readonly page?: string; readonly quote: string }[] }>;
}

function rowsOf(folders: WorkFolder[], { agents, events, titles, ayat, storySources, storyPeople, storyAyat, places, eventPlaces, eventPeople, namedIn, claims }: Entities) {
  const rows: [table: string, row: Row][] = [];
  const add = (table: string, row: Row) => rows.push([table, row]);
  const named: Row[] = [];
  for (const { slug, nameFrom } of agents) {
    add('agent', { slug });
    if (nameFrom) named.push({ agent: slug, unit: nameFrom.unit, mention: nameFrom.mention });
  }
  for (const slug of events) add('event', { slug });
  for (const slug of titles) add('title', { slug });
  for (const key of ayat) add('ayah', { key });
  for (const { event, source, hadith } of storySources) add('story_source', { event, source, hadith: Number(hadith) });
  for (const { event, agent, source, speaks } of storyPeople) add('story_person', { event, agent, source, speaks: Number(speaks) });
  for (const { event, kind, ayah, about, source } of storyAyat) add('story_ayah', { event, kind, ayah, about, source });
  for (const slug of places) add('place', { slug });
  for (const { event, place } of eventPlaces) add('event_place', { event, place });
  for (const { key, quotes } of claims) {
    add('claim', { key });
    for (const { source, volume, page, quote } of quotes) add('claim_quote', { claim: key, source, volume, page, quote });
  }
  for (const { event, agent, role, claims: cited } of eventPeople) {
    add('event_person', { event, agent, role });
    for (const claim of cited) add('event_person_claim', { event, agent, role, claim });
  }
  for (const { event, agent, source, entry } of namedIn) add('named_in', { event, agent, source, entry });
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
      for (const mention of file.mentions) {
        const agent = file.identifications.some((identification) => identification.mention === mention.id) ? undefined : standingAgent(mention.exact);
        if (agent) add('standing_referent', { unit, mention: mention.id, agent });
      }
      for (const identification of file.identifications) {
        const { id, mention, agent, event, place, status } = identification;
        add('identification', { unit, id, mention, agent, event, place, status });
        for (const basis of identification.basis) {
          const ref = splitRef(basis.span);
          add('identification_basis', { unit, identification: id, span_unit: ref.unit ?? unit, span: ref.span, role: basis.role });
        }
      }
      for (const assertion of file.assertions) {
        const { id, subject, predicate, value, status } = assertion;
        add('assertion', { unit, id, subject, predicate, object: 'object' in value ? value.object : undefined, beside: 'object' in value ? value.with : undefined, number: 'parsed' in value ? value.parsed : undefined, kind: predicate === 'event.kind' && 'classified' in value ? value.classified : undefined, status });
        const spans = 'spans' in value ? [...value.spans, ...('decadeFrom' in value && value.decadeFrom ? [value.decadeFrom] : []), ...('yearFrom' in value && value.yearFrom ? [value.yearFrom] : [])] : [value.word?.span, value.said].filter((span) => span !== undefined);
        for (const span of spans) add('assertion_span', { unit, assertion: id, span });
        for (const statement of assertion.restsOn) add('rests_on', { unit, assertion: id, statement });
        for (const statement of assertion.rejectedBy ?? []) add('set_aside', { unit, assertion: id, statement });
        if ((predicate === 'REVEALED_ABOUT' || predicate === 'ABOUT_AYAH') && 'classified' in value) add('assertion_ayah', { unit, assertion: id, ayah: value.classified });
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

// see docs/data-pipelines.md
export function openDatabase(folders: WorkFolder[], entities: Entities): { db: DatabaseSync; problems: string[] } {
  const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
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
  for (const { shown, row } of db.prepare('SELECT shown, row FROM unquoted').all() as { shown: string; row: string }[]) problems.push(`${shown} ${row}: shown with no source text to open (docs/data-pipelines.md)`);
  for (const { event, fact, accepted } of db.prepare('SELECT * FROM undecided_fact').all() as { event: string; fact: string; accepted: number }[])
    problems.push(`event_fact ${event} ${fact}: ${accepted} accepted values; one is accepted and every other reading is DISPUTED`);
  const failed = db.prepare('PRAGMA foreign_key_check').all() as { table: string; rowid: number; parent: string; fkid: number }[];
  for (const { table, rowid, parent, fkid } of failed) {
    const key = (db.prepare(`PRAGMA foreign_key_list(${table})`).all() as { id: number; from: string }[]).filter((each) => each.id === fkid).map((each) => each.from);
    const row = db.prepare(`SELECT * FROM ${table} WHERE rowid = ?`).get(rowid) as Row;
    problems.push(`${described(table, row)}: no ${parent} row for ${named(row, key)}`);
  }
  return { db, problems };
}

export function checkDatabase(folders: WorkFolder[], entities: Entities): string[] {
  const { db, problems } = openDatabase(folders, entities);
  db.close();
  return problems;
}

export const knownFailuresFile = 'data/known-failures.json';

function without(lines: string[], taken: string[]) {
  const left = new Map<string, number>();
  for (const line of taken) left.set(line, (left.get(line) ?? 0) + 1);
  return lines.filter((line) => {
    const count = left.get(line) ?? 0;
    left.set(line, count - 1);
    return count <= 0;
  });
}

export function againstKnown(failing: string[], known: string[]) {
  return { fresh: without(failing, known), fixed: without(known, failing) };
}
