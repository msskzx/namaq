import { writeFileSync } from 'node:fs';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { diffAgainstCatalog, type CatalogLike } from '../../src/lib/model/diff';
import { loadModel } from '../../src/lib/model/load';
import { profilesFromModel } from '../../src/lib/model/profile';
import { tiesDiff, type TieLine } from '../../src/lib/model/tiesDiff';

const TIE_FIELDS = new Set(['parents', 'spouses', 'cousins', 'companionOf', 'CHILD_OF', 'MARRIED', 'SIBLING_OF', 'PATERNAL_COUSIN', 'COMPANION_OF']);

const args = process.argv.slice(2);
const all = args.includes('--all');
const outAt = args.indexOf('--out');
const out = outAt < 0 ? undefined : args[outAt + 1];
const slug = args.find((arg, i) => !arg.startsWith('--') && (outAt < 0 || i !== outAt + 1));
if ((!slug && !all) || (slug && all) || (outAt >= 0 && (!all || !out || out.startsWith('--')))) {
  console.error('Usage: tsx scripts/model/diff.ts <person-slug>');
  console.error('   or: tsx scripts/model/diff.ts --all [--out <file.md>]');
  process.exit(1);
}

const involves = (line: TieLine, who: string) => line.pair.split(/[>~]/).includes(who);
const tieText = (line: TieLine) =>
  `${line.status.padEnd(12)} tie ${line.family}${line.type ? ` (${line.type})` : ''} ${line.pair}${line.status === 'catalog-only' ? (line.legacy ? ' [no source]' : ` [${line.claims!.join(', ')}]`) : ''}`;

async function main() {
  if (slug && !/^[a-z0-9-]+$/.test(slug)) {
    console.error(`"${slug}" is not a person slug`);
    process.exit(1);
  }
  const catalog = await loadCatalog();
  const profiles = profilesFromModel(loadModel('.'), '.');
  const ties = tiesDiff(profiles, catalog.people);
  const people = slug ? catalog.people.filter((person) => person.slug === slug) : catalog.people;
  if (slug && people.length === 0) {
    console.error(`no catalog entry for "${slug}"`);
    process.exit(1);
  }

  const fieldLines = people.flatMap((person) =>
    diffAgainstCatalog(profiles.get(person.slug) ?? [], person as CatalogLike)
      .filter((line) => !TIE_FIELDS.has(line.field) && !line.field.startsWith('relation '))
      .map((line) => ({ slug: person.slug, ...line })),
  );

  if (slug) {
    if (!profiles.get(slug)?.length) console.log('The model has no entries for this person yet.');
    for (const { field, status, catalog: old, model } of fieldLines) {
      console.log(`${status.padEnd(12)} ${field}`);
      if (old) console.log(`    catalog: ${old}`);
      if (model) console.log(`    model:   ${model}`);
    }
    for (const line of ties.filter((each) => involves(each, slug))) console.log(tieText(line));
    return;
  }

  const count = <T,>(list: T[], key: (item: T) => string) => {
    const counts = new Map<string, number>();
    for (const item of list) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
    return [...counts.entries()].sort(([a], [b]) => a.localeCompare(b));
  };
  const tieStatus = (line: TieLine) => (line.status === 'catalog-only' ? (line.legacy ? 'catalog-only, no source' : 'catalog-only, cited') : line.status);
  const report = [
    '# Catalog against the model, every person',
    '',
    'Built by `npm run model:diff -- --all`. Ties are read from both ends (docs/person-ties.md).',
    '',
    '## Fields',
    '',
    '| field | status | count |',
    '| --- | --- | --- |',
    ...count(fieldLines, (line) => `${line.field}|${line.status}`).map(([key, n]) => `| ${key.replace('|', ' | ')} | ${n} |`),
    '',
    '## Ties',
    '',
    '| family | status | count |',
    '| --- | --- | --- |',
    ...count(ties, (line) => `${line.family}|${tieStatus(line)}`).map(([key, n]) => `| ${key.replace('|', ' | ')} | ${n} |`),
    '',
    '## Cited ties only the catalog holds',
    '',
    ...ties.filter((line) => line.status === 'catalog-only' && !line.legacy).map((line) => `- ${line.family}${line.type ? ` ${line.type}` : ''} ${line.pair}: ${line.claims!.join(', ')}`),
    '',
    '## Fields that differ or only the catalog holds',
    '',
    ...fieldLines.filter((line) => line.status === 'different' || line.status === 'catalog-only').map((line) => `- ${line.slug} ${line.field} (${line.status}): catalog «${line.catalog ?? ''}»${line.model ? `, model «${line.model}»` : ''}`),
    '',
  ].join('\n');
  if (out) writeFileSync(out, report);
  else console.log(report);
}

main();
