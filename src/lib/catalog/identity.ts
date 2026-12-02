import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { CatalogPerson, CatalogPersonFile, PersonIdentity } from './types';

// see docs/person-identity.md
export const identityRoot = 'data/agents/people';

export function loadIdentities(root = identityRoot): Map<string, PersonIdentity> {
  const identities = new Map<string, PersonIdentity>();
  for (const file of readdirSync(root).filter((name) => name.endsWith('.json')).sort()) {
    const identity = JSON.parse(readFileSync(join(root, file), 'utf8')) as PersonIdentity;
    if (`${identity.slug}.json` !== file) throw new Error(`${root}/${file} holds "${identity.slug}"`);
    identities.set(identity.slug, identity);
  }
  return identities;
}

export function withIdentity(file: CatalogPersonFile, identities: ReadonlyMap<string, PersonIdentity>): CatalogPerson {
  const identity = identities.get(file.slug);
  if (!identity) throw new Error(`${file.slug} has no identity record in ${identityRoot}`);
  if (!identity.sex) throw new Error(`${identityRoot}/${file.slug}.json gives no sex, and the catalog needs one`);
  const { name, nameTransliterated, sex } = identity;
  return { ...file, name, ...(nameTransliterated ? { nameTransliterated } : {}), fields: { ...file.fields, sex } };
}
