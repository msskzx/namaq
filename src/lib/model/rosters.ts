import { readFileSync } from 'node:fs';
import type { Catalog } from '../catalog/types';
import { entitiesOf } from './checkInputs';
import { againstKnown, knownFailuresFile, openDatabase } from './database';
import { loadModel } from './load';

// see docs/data-pipelines.md
export function battleRosters(catalog: Catalog): Map<string, Set<string>> {
  const { db, problems } = openDatabase(loadModel('.'), entitiesOf(catalog));
  const { fresh } = againstKnown(problems, JSON.parse(readFileSync(knownFailuresFile, 'utf8')) as string[]);
  if (fresh.length) throw new Error(`the build database refuses rows (npm run data:check):\n${fresh.join('\n')}`);
  const rosters = new Map<string, Set<string>>();
  for (const { event, agent } of db.prepare('SELECT event, agent FROM battle_roster').all() as { event: string; agent: string }[])
    (rosters.get(event) ?? rosters.set(event, new Set()).get(event)!).add(agent);
  db.close();
  return rosters;
}
