import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { phoneDbOutputs } from '../phone/buildPhoneDb';
import { revision } from '../../src/lib/knowledge/closure';
import { keyOf, resolveEvidence, UnresolvedMention } from '../../src/lib/knowledge/evidence';
import { loadModel } from '../../src/lib/model/load';
import { unitLookup } from '../../src/lib/model/review';
import type { WorkFolder } from '../../src/lib/model/types';
import { appBattlesOutputs } from '../battles/buildAppBattles';
import { appPeopleOutputs } from '../model/buildAppPeople';
import { PHONE_DB } from '../phone/phoneDatabase';
import { openPackage, type Graph } from './assembly/package';
import { jsonWriter } from './writers/json';

export function graphInputs(folders: WorkFolder[], graph: Graph) {
  const lookup = unitLookup(folders);
  const records = new Map(graph.evidence.map(row => [row.evidence.id, row]));
  const projected = new Set([
    ...graph.entities.flatMap(e => e.facts.flatMap(f => f.evidence)),
    ...graph.relations.flatMap(r => r.evidence),
  ]);
  const retained: { id: string; reason: string }[] = [];
  const units = folders.map(folder => ({ ...folder, units: folder.units.map(file => ({
    ...file,
    assertions: file.assertions.map(assertion => {
      const unit = file.unit.id;
      const id = keyOf('assertion', unit, assertion.id);
      const row = records.get(id);
      if (assertion.status === 'LEGACY' || assertion.status === 'REJECTED') {
        retained.push({ id, reason: assertion.status });
        return assertion;
      }
      try {
        const current = resolveEvidence({ unit, assertion: assertion.id, predicate: assertion.predicate }, lookup);
        if (!row || !projected.has(id)) throw Error('Missing graph fact or relation ' + id);
        if (revision(current) !== row.hash || revision(row.evidence) !== row.hash) throw Error('Stale graph evidence ' + id);
        records.delete(id);
        return row.evidence.assertion;
      } catch (error) {
        if (row || !(error instanceof UnresolvedMention)) throw error;
        retained.push({ id, reason: error.reason });
        return assertion;
      }
    }),
  })) }));
  return { units, retained, researchOnly: [...records.keys()] };
}

async function buildApp() {
  const { graph, build } = openPackage('.cache/graph/research/pages', jsonWriter, 'research');
  const { units, retained, researchOnly } = graphInputs(loadModel('.'), graph);
  const outputs = { ...await appPeopleOutputs(units), ...await appBattlesOutputs(units) };
  const stage = PHONE_DB + '.' + randomUUID();
  try {
    Object.assign(outputs, await phoneDbOutputs(stage, units, outputs));
    const changed = Object.keys(outputs).filter(path => readFileSync(path, 'utf8') !== outputs[path]);
    const report = { build, retained, researchOnly, files: Object.keys(outputs), changed };
    mkdirSync('.cache/graph/app', { recursive: true });
    writeFileSync('.cache/graph/app/report.json', JSON.stringify(report, null, 2) + '\n');
    if (changed.length) throw Error('Phone output differs in ' + changed.join(', '));
    for (const [path, content] of Object.entries(outputs)) {
      const temp = stage + '.json';
      writeFileSync(temp, content);
      renameSync(temp, path);
    }
    renameSync(stage, PHONE_DB);
    console.log({ build, retained: retained.length, researchOnly: researchOnly.length, files: report.files.length });
  } finally {
    rmSync(stage, { force: true });
    rmSync(stage + '.json', { force: true });
  }
}

if (process.argv[1]?.endsWith('/app.ts')) void buildApp();
