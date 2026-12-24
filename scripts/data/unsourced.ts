import { readFileSync, writeFileSync } from 'node:fs';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { loadIdentities } from '../../src/lib/catalog/identity';
import { awaitingEvidence } from '../../src/lib/catalog/provenance';
import { legacyUnreviewed, type Catalog } from '../../src/lib/catalog/types';
import { loadModel } from '../../src/lib/model/load';
import { heldBack } from '../../src/lib/model/types';

// see docs/data-pipelines.md

export const UNSOURCED_FILE = 'data/unsourced-values.json';

export type Unsourced = Record<string, string[]>;

type Item = { readonly person?: string; readonly slug?: string };

export function stablePath(module: unknown, path: string) {
  let node = module as Record<string, unknown>;
  return path.replace(/([^.[\]]+)|\[(\d+)\]/g, (part, key: string | undefined, index: string | undefined) => {
    if (key !== undefined) {
      node = node?.[key] as Record<string, unknown>;
      return part;
    }
    const item = (node as unknown as Item[])[Number(index)];
    node = item as Record<string, unknown>;
    return `[${item?.person ?? item?.slug ?? index}]`;
  });
}

function catalogValues(catalog: Catalog, kind: 'battles' | 'events' | 'utterances') {
  const modules = new Map<string, unknown>(catalog[kind].map(module => [`${kind}/${module.slug}`, module]));
  return awaitingEvidence(catalog)
    .filter(value => value.subject.startsWith(`${kind}/`))
    .map(value => `${value.subject} ${stablePath(modules.get(value.subject), value.path)}`);
}

export async function unsourcedValues(): Promise<Unsourced> {
  const catalog = await loadCatalog();
  const units = loadModel('.').flatMap(folder => folder.units);
  const placed = new Set(units.flatMap(unit => unit.assertions.filter(assertion => assertion.predicate === 'event.place' && !heldBack(assertion)).flatMap(assertion =>
    unit.identifications.filter(identification => identification.mention === assertion.subject).map(identification => identification.event))));
  const families: Unsourced = {
    'catalog battle values': catalogValues(catalog, 'battles'),
    'catalog event values': catalogValues(catalog, 'events'),
    'catalog utterance values': catalogValues(catalog, 'utterances'),
    'battle with no place': catalog.battles.filter(battle => !battle.place && !placed.has(battle.slug)).map(battle => battle.slug),
    'model assertions marked LEGACY': units.flatMap(unit => unit.assertions.filter(assertion => assertion.status === 'LEGACY').map(assertion => `${unit.unit.id} ${assertion.id}`)),
    'person sex with no source': [...loadIdentities().values()].filter(person => person.sex?.claims === legacyUnreviewed).map(person => person.slug),
  };
  return Object.fromEntries(Object.entries(families).map(([family, ids]) => [family, [...ids].sort()]));
}

export const recordedValues = (): Unsourced => JSON.parse(readFileSync(UNSOURCED_FILE, 'utf8'));

export function changed(now: Unsourced, recorded: Unsourced) {
  const families = [...new Set([...Object.keys(now), ...Object.keys(recorded)])].sort();
  const missing = (from: Unsourced, against: Unsourced) =>
    families.flatMap(family => {
      const listed = new Set(against[family] ?? []);
      return (from[family] ?? []).filter(id => !listed.has(id)).map(id => `${family}: ${id}`);
    });
  return { added: missing(now, recorded), sourced: missing(recorded, now) };
}

async function main() {
  const now = await unsourcedValues();
  const { added, sourced } = changed(now, recordedValues());
  for (const line of added) console.error(`NEW ${line}: give the new value a source instead`);
  if (process.argv.includes('--shrink')) {
    if (added.length) { process.exitCode = 1; return; }
    writeFileSync(UNSOURCED_FILE, `${JSON.stringify(now, null, 1)}\n`);
    console.log(`${UNSOURCED_FILE}: ${sourced.length} value(s) taken off`);
    return;
  }
  for (const line of sourced) console.error(`SOURCED ${line} (run npm run graph:validate -- --only=unsourced --shrink)`);
  for (const [family, ids] of Object.entries(now)) console.log(`${String(ids.length).padStart(5)}  ${family}`);
  if (added.length || sourced.length) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('unsourced.ts')) void main();
