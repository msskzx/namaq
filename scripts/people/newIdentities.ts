import { existsSync, writeFileSync } from 'node:fs';
import { bareName } from '@shared/tarajimLine';
import { identityRoot, loadIdentities } from '../../src/lib/catalog/identity';
import { nasabOf } from '../../src/lib/model/appPeople';
import { loadModel } from '../../src/lib/model/load';
import { profilesFromModel } from '../../src/lib/model/profile';

// see docs/person-identity.md
const strip = (text: string) => text.replace(/[ً-ْٰـ]/g, '');
const identities = loadIdentities();
const names = [...identities.values()].map((identity) => bareName(strip(identity.name)));
const made: string[] = [];
for (const [slug, entries] of profilesFromModel(loadModel('.'), '.')) {
  const full = entries.find((entry) => entry.predicate === 'name.full');
  if (!full?.text || identities.has(slug) || existsSync(`${identityRoot}/${slug}.json`)) continue;
  const joiner = entries.find((entry) => entry.predicate === 'sex')?.classified === 'FEMALE' ? ' بنت ' : ' بن ';
  const nasab = nasabOf(full.text);
  const two = strip(nasab.slice(0, 2).join(joiner));
  const name = names.includes(bareName(two)) ? strip(nasab.slice(0, 3).join(joiner)) : two;
  if (!name) throw new Error(`${slug}: no name read from «${full.text}»; write ${identityRoot}/${slug}.json by hand`);
  writeFileSync(`${identityRoot}/${slug}.json`, `${JSON.stringify({ slug, name }, null, 2)}\n`);
  names.push(bareName(name));
  made.push(`${slug}: ${name}`);
}
console.log(made.length ? made.join('\n') : 'every entry has an identity record');
