import { SOURCES } from '@shared/sources';
import type { EventFacts } from '../model/eventFacts';
import { orderingProblems } from './ordering';
import {
  legacyUnreviewed,
  STATUSES_BY_RELATION,
  type Catalog,
  type CatalogDateParts,
  type Provenance,
  ENGAGEMENTS,
  UTTERANCE_KINDS,
} from './types';

export interface CatalogIssue {
  readonly path: string;
  readonly message: string;
}

/** Slugs a catalog module may point at. */
export interface KnownSlugs {
  /** Every person with a record in data/entities/people (docs/person-identity.md). */
  readonly people: ReadonlySet<string>;
  /** Claim keys from every approved batch. */
  readonly claims: ReadonlySet<string>;
  readonly spans?: ReadonlySet<string>;
  readonly claimSources?: ReadonlyMap<string, readonly string[]>;
  readonly facts?: EventFacts;
}

const FACT_OF: Record<string, string> = {
  hijriYear: 'EVENT_DATE:year',
  engagement: 'TYPE:expedition',
};

/** A fact the model states stands there alone, and each summary of a rival names readings the model holds. */
function checkStated(item: Catalog['battles'][number] | Catalog['events'][number], at: string, facts: EventFacts, issues: CatalogIssue[]) {
  const held = facts.get(item.slug);
  const own = [...Object.keys(item.fields ?? {}).map((field) => FACT_OF[field]), ...('place' in item && item.place ? ['HAPPENED_AT'] : [])];
  own.filter((fact) => fact && held?.has(fact)).forEach((fact) => issues.push({ path: at, message: `the model already states its ${fact}` }));
  const rivals = new Set([...(held?.values() ?? [])].flatMap((fact) => fact.rivals.map((rival) => rival.ref)));
  (item.readings ?? []).flatMap((reading) => reading.of).filter((ref) => !rivals.has(ref)).forEach((ref) => issues.push({ path: at, message: `no rival reading ${ref} in the model` }));
}

/**
 * There is no year zero: -1 is the year before the hijra, which the sira writes
 * قبل الهجرة بسنة. See src/lib/hijriYear.ts, which is where the convention
 * turns into what a reader sees.
 */
function checkHijriYear(cited: { value: number } | undefined, path: string, issues: CatalogIssue[]) {
  if (cited && cited.value === 0) issues.push({ path, message: 'there is no hijri year zero' });
}

function checkDateParts(parts: CatalogDateParts | undefined, known: KnownSlugs, at: string, issues: CatalogIssue[]) {
  if (!parts) return;
  const { hijriMonth, hijriDay } = parts;
  if (hijriMonth) {
    checkProvenance(hijriMonth.claims, known, `${at}.hijriMonth`, issues);
    if (!Number.isInteger(hijriMonth.value) || hijriMonth.value < 1 || hijriMonth.value > 12)
      issues.push({ path: `${at}.hijriMonth`, message: 'a hijri month is 1 to 12' });
  }
  if (hijriDay) {
    checkProvenance(hijriDay.claims, known, `${at}.hijriDay`, issues);
    if (!Number.isInteger(hijriDay.value) || hijriDay.value < 1 || hijriDay.value > 30)
      issues.push({ path: `${at}.hijriDay`, message: 'a hijri day is 1 to 30' });
    if (!hijriMonth) issues.push({ path: `${at}.hijriDay`, message: 'a day needs a month' });
  }
}

function checkProvenance(claims: Provenance, known: KnownSlugs, path: string, issues: CatalogIssue[]) {
  if (claims === legacyUnreviewed) return;
  if (claims.length === 0) issues.push({ path, message: 'no claim behind this value' });
  claims
    .filter((key) => !known.claims.has(key))
    .forEach((key) => issues.push({ path, message: `no batch declares claim ${key}` }));
}

/** Reports every problem in one pass; an empty result means the catalog is projectable. */
export function validateCatalog(catalog: Catalog, known: KnownSlugs): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  const person = (slug: string) => known.people.has(slug);

  catalog.battles.forEach((battle) => {
    const at = `battles/${battle.slug}`;
    // No unknown-slug check, unlike people. The catalog creates a
    // Battle row when none exists, the way it already creates Events, so a slug
    // the seed does not know is a new record rather than a typo. What catches a
    // typo is the projector's dry run, which prints every create before writing.
    if (battle.fields?.engagement && !ENGAGEMENTS.includes(battle.fields.engagement.value)) {
      issues.push({ path: `${at}.engagement`, message: `unknown engagement ${battle.fields.engagement.value}` });
    }
    if (battle.fields?.engagement) checkProvenance(battle.fields.engagement.claims, known, `${at}.engagement`, issues);
    checkHijriYear(battle.fields?.hijriYear, `${at}.hijriYear`, issues);
    checkDateParts(battle.dateParts, known, at, issues);
    battle.participants.forEach((entry) => {
      const where = `${at}.${entry.person}`;
      checkProvenance(entry.claims, known, where, issues);
      if (entry.summary) checkProvenance(entry.summary.claims, known, `${where}.summary`, issues);
      // A row claiming both attendance and absence is what this model exists to
      // prevent, and Postgres cannot reject it: status is an array.
      const relation = entry.relation ?? 'PARTICIPATED_IN';
      const allowed = STATUSES_BY_RELATION[relation];
      (entry.status ?? [])
        .filter((status) => !allowed.includes(status))
        .forEach((status) => issues.push({ path: where, message: `${relation} cannot carry status ${status}` }));
    });
  });

  catalog.events.forEach((event) => {
    const at = `events/${event.slug}`;
    Object.entries(event.fields).forEach(([field, cited]) => {
      if (cited) checkProvenance(cited.claims, known, `${at}.${field}`, issues);
    });
    checkHijriYear(event.fields.hijriYear, `${at}.hijriYear`, issues);
    checkDateParts(event.dateParts, known, at, issues);
    event.people.forEach((entry) => {
      if (entry.claims) checkProvenance(entry.claims, known, `${at}.${entry.person}`, issues);
      // A story's person may stand on its reports instead, so long as one of its moments names them.
      else if (!event.reports?.some((report) => report.moments.some((moment) => moment.people.includes(entry.person))))
        issues.push({ path: `${at}.${entry.person}`, message: 'no claim behind this value, and no report names them' });
    });
  });

  (catalog.orderings ?? []).forEach((ordering) => {
    const at = `orderings/${ordering.earlier}-before-${ordering.later}`;
    if (ordering.claims === legacyUnreviewed) return;
    if (ordering.claims.length === 0) issues.push({ path: at, message: 'no claim behind this ordering' });
    ordering.claims.forEach((ref) => {
      const found = ref.includes('#') ? known.spans?.has(ref) : known.claims.has(ref);
      if (!found) issues.push({ path: at, message: ref.includes('#') ? `no model span ${ref}` : `no batch declares claim ${ref}` });
    });
  });
  const { facts } = known;
  if (facts) {
    catalog.battles.forEach((battle) => checkStated(battle, `battles/${battle.slug}`, facts, issues));
    catalog.events.forEach((event) => checkStated(event, `events/${event.slug}`, facts, issues));
  }
  const years = new Map([...(facts ?? [])].flatMap(([slug, held]) => {
    const year = held.get('EVENT_DATE:year');
    return year ? [[slug, { value: Number(year.value), sources: year.sources }] as const] : [];
  }));
  issues.push(...orderingProblems(catalog, known.claimSources, years).errors);

  const events = new Set(catalog.events.map((event) => event.slug));
  const battles = new Set(catalog.battles.map((battle) => battle.slug));

  // Every place names the book that places it, and a pin names the GeoNames records it is from (owner, 2026-11-23).
  const books = new Set(SOURCES.filter((source) => source.group === 'books').map((source) => source.id));
  (catalog.places ?? []).forEach((place) => {
    const at = `places/${place.slug}`;
    if (place.books.length === 0) issues.push({ path: at, message: 'no book places it' });
    if (place.at && !place.geonames?.length) issues.push({ path: at, message: 'no GeoNames record for its pin' });
    if (!place.at && place.geonames) issues.push({ path: at, message: 'GeoNames records but no pin' });
    place.books.forEach((book) => {
      if (!books.has(book.source)) issues.push({ path: at, message: `unknown book ${book.source}: list it in shared/sources.ts` });
      if (!book.text) issues.push({ path: at, message: `${book.source} p. ${book.page}: no words quoted` });
    });
  });

  catalog.utterances.forEach((utterance) => {
    const at = `utterances/${utterance.slug}`;
    checkProvenance(utterance.textArabic.claims, known, `${at}.textArabic`, issues);
    Object.entries(utterance.fields).forEach(([field, cited]) => {
      if (cited) checkProvenance(cited.claims, known, `${at}.${field}`, issues);
    });

    if (!UTTERANCE_KINDS.includes(utterance.utteranceKind)) {
      issues.push({ path: at, message: `unknown utterance kind ${utterance.utteranceKind}` });
    }

    // A speaker the app has no subject for goes in speakerName, which is text
    // and not a link, so that a poet the sira names once stays out of the graph.
    if (utterance.speaker && !person(utterance.speaker)) {
      issues.push({ path: at, message: `unknown person ${utterance.speaker}` });
    }
    if (utterance.subject && !person(utterance.subject)) {
      issues.push({ path: at, message: `unknown person ${utterance.subject}` });
    }
    if (!utterance.speaker && !utterance.fields.speakerName) {
      issues.push({ path: at, message: 'no speaker: name a subject or record the name as text' });
    }
    if (utterance.speaker && utterance.fields.speakerName) {
      issues.push({ path: at, message: 'two speakers: a subject and a name' });
    }

    if (utterance.event && !events.has(utterance.event)) {
      issues.push({ path: at, message: `unknown event ${utterance.event}` });
    }
    if (utterance.battle && !battles.has(utterance.battle)) {
      issues.push({ path: at, message: `unknown battle ${utterance.battle}` });
    }
  });

  return issues;
}
