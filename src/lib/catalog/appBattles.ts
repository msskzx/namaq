// The phone app's battles (owner, 2026-11-18): the app is offline, so scripts/battles/buildAppBattles.ts writes them to
// shared/data/battles/battles.json and the app only draws them.
import { readdirSync, readFileSync } from 'node:fs';
import type { AppBattle, AppCite, AppCited, AppMomentBattle, AppPersonLink, AppReading } from '@shared/battles/battle';
import { KIND_NAMES } from '@shared/battles/battle';
import { appPlaces } from './appPlaces';
import type { Catalog, CatalogBattle, CatalogEvent, Cited, Engagement } from './types';
import { legacyUnreviewed } from './types';
import { loadIdentities } from './identity';
import { badrPlaces } from './badr';
import { battleRosters, catalogFacts, type RosterEntry, withDatabase } from '../model/buildDatabase';
import { siyarQuoteCite } from './siyarPages';
import type { EventFacts } from '../model/eventFacts';

type Citation = { volume?: string; pageReference?: string; excerptArabic?: string; extractionUrl?: string; sourceSlug?: string; passageAnchor?: string;
  /** The edition's volume, from the account the batch read (batchClaims): see citationVolume. */
  editionVolume?: number };
type Account = { sourceSlug?: string; volumeNumber?: number; pages: { printedPage?: string; volumeNumber?: number }[] };
export type Claim = { key: string; assertion?: string; disputed?: boolean; citations?: Citation[] };

const BOOKS: Record<string, string> = { 'siyar-alam-al-nubala-risalah': 'سير أعلام النبلاء' };
const SIRA_VOLUME = /^السيرة (\d)$/;
/** A claim's rival readings: the claims a batch records beside it as `<key>-alt…` or `<key>-other…` (the quiz generator shares it). */
export const RIVAL = (key: string) => new RegExp(`^${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}-(alt|other)(-|$)`);
const digits = (text: string) => text.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

/**
 * The edition's own volume a Siyar quote is on (1-2 the Sira, 3 the caliphs, 4 on the Siyar's parts), as batchClaims
 * worked it out from the account the batch read; a citation read without its batch falls back to an «السيرة N» label.
 */
export function citationVolume(citation: Citation): number | undefined {
  const sira = SIRA_VOLUME.exec(citation.volume ?? '');
  return citation.editionVolume ?? (sira ? Number(sira[1]) : undefined);
}

/**
 * The edition's volume for a quote, from the account the batch read. The `volume` a batch wrote is sometimes Shamela's
 * part label, which skips the first three volumes («1» for volume 4: AGENTS.md, Content sources), sometimes the
 * edition's («5»), and once «السيرة 2» for Sawdah's vol-5 pages; so the account decides. Only inside the Sira account,
 * which runs over both Sira volumes and whose page lookup by printed number cannot tell them apart, does «السيرة N»
 * name which of the two.
 */
function editionVolume(citation: Citation, accounts: Account[]): number | undefined {
  const account = accounts.find(each => each.sourceSlug === citation.sourceSlug);
  const first = /\d+/.exec(citation.pageReference ?? '')?.[0];
  const fromAccount = account?.pages.find(page => page.printedPage === first)?.volumeNumber ?? account?.volumeNumber;
  const sira = SIRA_VOLUME.exec(citation.volume ?? '');
  return sira && (fromAccount === undefined || fromAccount <= 2) ? Number(sira[1]) : fromAccount;
}

/** «سير أعلام النبلاء، السيرة ١، ص ٣٢٥», «سير أعلام النبلاء، ج ٢، ص ٨٢» (volume 5 of the edition, the Siyar's second part) */
export function citeOf(citation: Citation): string {
  const book = BOOKS[citation.sourceSlug ?? ''] ?? citation.sourceSlug ?? '';
  const edition = citation.sourceSlug === 'siyar-alam-al-nubala-risalah' ? citationVolume(citation) : undefined;
  const volume = edition !== undefined
    ? (edition <= 2 ? `السيرة ${edition}` : edition === 3 ? 'سيرة الخلفاء الراشدين' : `ج ${edition - 3}`)
    : citation.volume ? (SIRA_VOLUME.test(citation.volume) ? citation.volume : `ج ${citation.volume}`) : '';
  return digits([book, volume, citation.pageReference ? `ص ${citation.pageReference}` : ''].filter(Boolean).join('، '));
}

export function batchClaims(root = 'data/history/batches'): Map<string, Claim> {
  return new Map(readdirSync(root).flatMap(dir => {
    const { accounts = [], claims } = JSON.parse(readFileSync(`${root}/${dir}/batch.json`, 'utf8')) as { accounts?: Account[]; claims: Claim[] };
    return claims.map(claim => [claim.key, { ...claim, ...(claim.citations && { citations: claim.citations.map(cite => ({ ...cite, editionVolume: editionVolume(cite, accounts) })) }) }] as const);
  }));
}

/**
 * A value shows only with the quotes it stands on (owner, 2026-11-18: everything gets its reference); one whose evidence
 * is still owed waits until it is cited. Its rival readings are the claims a batch records beside it as `<key>-alt…` or
 * `<key>-other…`. Shared by the battles, the stories and a person's life (appLife.ts).
 */
export function citing(claims: Map<string, Claim>) {
  const refs = (keys: Cited<unknown>['claims']): AppCite[] =>
    keys === legacyUnreviewed
      ? []
      : keys.flatMap(key => (claims.get(key)?.citations ?? []).filter(c => c.excerptArabic).map(c => ({ text: c.excerptArabic!, cite: siyarQuoteCite(citeOf(c), c.excerptArabic!), url: c.extractionUrl })));
  const rivals = (keys: Cited<unknown>['claims']): AppReading[] =>
    keys === legacyUnreviewed
      ? []
      : keys.flatMap(key => [...claims.values()].filter(other => RIVAL(key).test(other.key)))
          .map(other => ({ text: other.assertion ?? '', refs: refs([other.key]) }))
          .filter(reading => reading.text && reading.refs.length);
  const cited = <T, U = T>(value: Cited<T> | undefined, as: (v: T) => U = v => v as unknown as U): AppCited<U> | undefined => {
    const quotes = value ? refs(value.claims) : [];
    if (!value || !quotes.length) return undefined;
    const others = rivals(value.claims);
    return { value: as(value.value), refs: quotes, ...(others.length ? { others } : {}) };
  };
  return { refs, cited };
}

/** What the model holds on a battle or event, as the app shows it; its rivals carry our summary, or else the book's words. */
export function statedFacts(facts: EventFacts) {
  return <T extends number | string>(item: Pick<CatalogBattle | CatalogEvent, 'slug' | 'readings'>, name: string): AppCited<T> | undefined => {
    const fact = facts.get(item.slug)?.get(name);
    if (!fact) return undefined;
    const summaries = item.readings ?? [];
    const others = [
      ...summaries.flatMap(({ text, of }) => {
        const said = fact.rivals.filter(rival => of.includes(rival.ref));
        return said.length ? [{ text, refs: of.flatMap(ref => said.find(rival => rival.ref === ref)?.refs ?? []) }] : [];
      }),
      ...fact.rivals.filter(rival => !summaries.some(({ of }) => of.includes(rival.ref))).map(({ refs }) => ({ text: refs.map(ref => ref.text).join(' '), refs: [...refs] })),
    ];
    return { value: fact.value as T, refs: [...fact.refs], ...(others.length ? { others } : {}) };
  };
}

export function appBattles(catalog: Catalog, facts = catalogFacts(catalog), claims = batchClaims(), identities = loadIdentities(), badr = badrPlaces([...identities.values()]), rosters = withDatabase(catalog, battleRosters)): AppBattle[] {
  const link = (slug: string): AppPersonLink => ({ slug, name: identities.get(slug)?.name ?? slug });
  const named = (slug: string, disputed = false): AppPersonLink => ({ ...link(slug), ...(badr[slug] ? { bukhari: badr[slug] } : {}), ...(disputed && { disputed: true as const }) });
  const { cited, refs } = citing(claims);
  const stated = statedFacts(facts);
  const places = appPlaces(catalog);
  const sided = (people: { link: AppPersonLink; side?: string }[]): Pick<AppBattle, 'present' | 'sides'> => {
    const sides = [...new Set(people.flatMap(person => (person.side ? [person.side] : [])))].sort((a, b) => link(a).name.localeCompare(link(b).name, 'ar'));
    const on = (side: string) => people.filter(person => person.side === side).map(person => person.link);
    return { present: people.filter(person => !person.side).map(person => person.link), ...(sides.length && { sides: sides.map(side => ({ beside: link(side), present: on(side) })) }) };
  };
  return catalog.battles
    .map(battle => {
      const fields = battle.fields ?? {};
      const at = stated<string>(battle, 'place') ?? (battle.place && { value: battle.place.value, refs: refs(battle.place.claims) });
      const pinned = at && places[at.value];
      const tie = at?.refs ?? [];
      const year = stated<number>(battle, 'year') ?? cited(fields.hijriYear);
      const kind = stated<Engagement>(battle, 'kind') ?? (fields.engagement && { value: fields.engagement.value, refs: refs(fields.engagement.claims) });
      const place = pinned ? { ...pinned, refs: [...tie, ...pinned.refs], tied: tie.length > 0 } : undefined;
      const roster = rosters.get(battle.slug) ?? new Map<string, RosterEntry>();
      const muslims = battle.participants.filter(p => p.isMuslim && (p.relation ?? 'PARTICIPATED_IN') === 'PARTICIPATED_IN');
      const martyred = new Set(muslims.filter(p => p.claims !== legacyUnreviewed && p.status?.includes('MARTYRED')).map(p => p.person));
      const inFile = new Set(battle.participants.filter(p => (p.relation ?? 'PARTICIPATED_IN') === 'PARTICIPATED_IN').map(p => p.person));
      const fromModel = [...roster.keys()].filter(person => !inFile.has(person)).sort((a, b) => link(a).name.localeCompare(link(b).name, 'ar'));
      const present = [...muslims.map(p => p.person).filter(person => roster.has(person)), ...fromModel].filter(person => !martyred.has(person));
      return {
        slug: battle.slug,
        name: battle.name,
        order: year?.value ?? fields.hijriYear?.value ?? 99,
        // غزوة, سرية or معركة is our grouping of the catalog's rows, so it shows with or without a quote.
        kind: kind && { ...kind, value: KIND_NAMES[kind.value] },
        year,
        place,
        counts: {
          muslims: stated<number>(battle, 'force.muslims'),
          others: stated<number>(battle, 'force.others'),
          muslimsKilled: stated<number>(battle, 'killed.muslims'),
          othersKilled: stated<number>(battle, 'killed.others'),
        },
        moments: (battle.moments ?? []).map(moment => ({
          title: moment.title,
          ...(moment.isnad ? { isnad: moment.isnad } : {}),
          quote: moment.quote,
          grading: moment.grading,
          cite: citeOf({ sourceSlug: moment.source.slug, volume: moment.source.volumeLabel, pageReference: moment.source.endPage ? `${moment.source.page}–${moment.source.endPage}` : String(moment.source.page) }),
          url: moment.source.url,
          people: moment.people.map(link),
        })),
        martyrs: [...martyred].map(person => named(person)),
        ...sided(present.map(person => ({ link: named(person, roster.get(person)?.disputed), side: roster.get(person)?.side }))),
      };
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'ar'))
    .map(({ order: _order, ...battle }) => battle); // eslint-disable-line @typescript-eslint/no-unused-vars -- only for the order
}

/** What the home feed's moment card needs, so home does not load every battle (shared/data/battles/moments.json). */
export const appMoments = (battles: readonly AppBattle[]): AppMomentBattle[] =>
  battles.filter(battle => battle.moments.length).map(({ slug, name, kind, year, moments }) => ({ slug, name, kind, year, moments }));

