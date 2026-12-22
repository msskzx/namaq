// A person's «حياته» for the phone app (shared/events/life.ts): only what is cited, both the person's place in it and its year.
import type { AppLife, AppLifeEntry } from '@shared/events/life';
import { battleRosters, catalogFacts, withDatabase } from '../model/buildDatabase';
import { batchClaims, citing, statedFacts, type Claim } from './appBattles';
import { reportCite, storyYears } from './appStories';
import { STORY_WHEN } from './storyWhen';
import type { Catalog, CatalogEvent } from './types';

/** A story's person with no claim stands on its reports: the first moment that names them, quoted. */
const reportRefs = (event: CatalogEvent, person: string) =>
  (event.reports ?? []).flatMap(report => report.moments.filter(moment => moment.people.includes(person)).map(moment => ({ text: moment.text, cite: reportCite(report.source), url: report.source.url }))).slice(0, 1);

const rank = (entry: AppLifeEntry) => (entry.year ? entry.year.value : entry.before ? 0 : Infinity);

export function appLife(catalog: Catalog, facts = catalogFacts(catalog), claims: Map<string, Claim> = batchClaims(), rosters = withDatabase(catalog, battleRosters)): AppLife {
  const { refs, cited } = citing(claims);
  const yearsOf = storyYears(catalog, facts, claims);
  const stated = statedFacts(facts);
  const life: AppLife = {};
  const add = (person: string, entry: AppLifeEntry) => {
    if (!entry.refs.length) return;
    (life[person] ??= []).push(entry);
  };
  for (const event of catalog.events) {
    const kind = event.reports?.length ? 'story' : 'event';
    const when = kind === 'story' ? yearsOf(event.slug, STORY_WHEN[event.slug]) : undefined;
    const page = when?.pages.length === 1 ? when.pages[0] : undefined;
    const year = stated<number>(event, 'year') ?? cited(event.fields.hijriYear) ?? (typeof page === 'number' ? { value: page, refs: when!.refs } : undefined);
    const before = !year && page === 'before';
    // An event with no cited year stays off the timeline (owner, 2026-11-18); a story shows undated.
    if (kind === 'event' && !year) continue;
    for (const person of event.people) {
      add(person.person, { kind, slug: event.slug, name: event.name, ...(year ? { year } : {}), ...(before ? { before } : {}), refs: person.claims ? refs(person.claims) : reportRefs(event, person.person) });
    }
  }
  for (const battle of catalog.battles) {
    const year = stated<number>(battle, 'year') ?? cited(battle.fields?.hijriYear);
    if (!year) continue;
    for (const [person, { killed, disputed, refs: quotes }] of rosters.get(battle.slug) ?? []) {
      add(person, { kind: 'battle', slug: battle.slug, name: battle.name, year, role: killed ? 'استشهد فيها' : 'شهدها', ...(disputed && { disputed: true as const }), refs: [...quotes] });
    }
  }
  for (const entries of Object.values(life)) {
    entries.sort((a, b) => rank(a) - rank(b));
  }
  return life;
}
