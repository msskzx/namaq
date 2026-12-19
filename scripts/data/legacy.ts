import { readFileSync, writeFileSync } from 'node:fs';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { loadIdentities } from '../../src/lib/catalog/identity';
import { awaitingEvidence } from '../../src/lib/catalog/provenance';
import { legacyUnreviewed } from '../../src/lib/catalog/types';
import { loadModel } from '../../src/lib/model/load';
import { STORIES } from '../../shared/quran/prophets/stories';

// see docs/data-pipelines.md

export const LEGACY_FILE = 'data/legacy-counts.json';

export type LegacyCounts = Record<string, number>;

export async function legacyCounts(): Promise<LegacyCounts> {
  const owed = awaitingEvidence(await loadCatalog());
  const catalogOf = (kind: string) => owed.filter(value => value.subject.startsWith(`${kind}/`)).length;
  const assertions = loadModel('.').flatMap(folder => folder.units.flatMap(unit => unit.assertions));
  return {
    'catalog battle values': catalogOf('battles'),
    'catalog event values': catalogOf('events'),
    'catalog utterance values': catalogOf('utterances'),
    'model assertions marked LEGACY': assertions.filter(assertion => assertion.status === 'LEGACY').length,
    'person sex with no source': [...loadIdentities().values()].filter(person => person.sex?.claims === legacyUnreviewed).length,
    'prophet story events with no source': Object.values(STORIES).reduce((sum, story) => sum + story.events.length, 0),
  };
}

export const recordedCounts = (): LegacyCounts => JSON.parse(readFileSync(LEGACY_FILE, 'utf8'));

export function grown(now: LegacyCounts, recorded: LegacyCounts) {
  const names = [...new Set([...Object.keys(now), ...Object.keys(recorded)])].sort();
  return {
    grew: names.filter(name => (now[name] ?? 0) > (recorded[name] ?? 0)).map(name => `${name}: ${recorded[name] ?? 0} → ${now[name] ?? 0}`),
    shrank: names.filter(name => (now[name] ?? 0) < (recorded[name] ?? 0)).map(name => `${name}: ${recorded[name]} → ${now[name] ?? 0}`),
  };
}

async function main() {
  const now = await legacyCounts();
  const { grew, shrank } = grown(now, recordedCounts());
  for (const line of grew) console.error(`GREW ${line}: give the new value a source instead`);
  if (process.argv.includes('--shrink')) {
    if (grew.length) { process.exitCode = 1; return; }
    writeFileSync(LEGACY_FILE, `${JSON.stringify(now, null, 1)}\n`);
    console.log(`${LEGACY_FILE} lowered: ${shrank.join('; ') || 'no change'}`);
    return;
  }
  for (const line of shrank) console.error(`SHRANK ${line} (run npm run data:legacy -- --shrink)`);
  for (const [name, count] of Object.entries(now)) console.log(`${String(count).padStart(5)}  ${name}`);
  if (grew.length || shrank.length) process.exitCode = 1;
}

if (process.argv[1]?.endsWith('legacy.ts')) void main();
