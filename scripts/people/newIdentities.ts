import { existsSync, writeFileSync } from 'node:fs';
import { bareName } from '@shared/tarajimLine';
import { identityRoot, loadIdentities } from '../../src/lib/catalog/identity';
import { nasabOf } from '../../src/lib/model/appPeople';
import { loadModel } from '../../src/lib/model/load';
import { nameFromMention } from '../../src/lib/model/name';
import { isFullName } from '../../shared/biographyEvidence';
import { profilesFromModel } from '../../src/lib/model/profile';

// see docs/person-identity.md
const strip = (text: string) => text.replace(/[ً-ْٰـ]/g, '');
const identities = loadIdentities();
const names = [...identities.values()].map((identity) => bareName(strip(identity.name)));
const folders = loadModel('.');
const made: string[] = [];
const write = (slug: string, record: object, line: string) => {
  writeFileSync(`${identityRoot}/${slug}.json`, `${JSON.stringify({ slug, ...record }, null, 2)}\n`);
  made.push(`${slug}: ${line}`);
};

for (const [slug, entries] of profilesFromModel(folders, '.')) {
  const full = entries.find(isFullName);
  if (!full?.text || identities.has(slug) || existsSync(`${identityRoot}/${slug}.json`)) continue;
  const joiner = entries.find((entry) => entry.predicate === 'SEX')?.classified === 'FEMALE' ? ' بنت ' : ' بن ';
  const nasab = nasabOf(full.text);
  const two = strip(nasab.slice(0, 2).join(joiner));
  const name = names.includes(bareName(two)) ? strip(nasab.slice(0, 3).join(joiner)) : two;
  if (!name) throw new Error(`${slug}: no name read from «${full.text}»; write ${identityRoot}/${slug}.json by hand`);
  names.push(bareName(name));
  write(slug, { name }, name);
}

const named = new Map<string, { unit: string; mention: string; name: string; words: number }>();
for (const folder of folders) for (const file of folder.units) for (const identification of file.identifications) {
  const slug = identification.agent;
  if (!slug || identification.status === 'REJECTED' || identities.has(slug) || existsSync(`${identityRoot}/${slug}.json`)) continue;
  const mention = file.mentions.find((m) => m.id === identification.mention)!;
  const name = nameFromMention(mention.exact, slug);
  const words = name.split(/\s+/u).length;
  if (!named.has(slug) || words > named.get(slug)!.words) named.set(slug, { unit: file.unit.id, mention: mention.id, name, words });
}
for (const [slug, { unit, mention, name }] of named) write(slug, { name, nameFrom: { unit, mention } }, name);
console.log(made.length ? made.join('\n') : 'every person the book names has an identity record');
