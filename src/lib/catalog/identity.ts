import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { PersonIdentity, TitleEntity } from './types';

// see docs/person-identity.md
export const identityRoot = 'data/entities/people';
export const titleRoot = 'data/entities/titles';

function loadEntities<T extends { slug: string }>(root: string): Map<string, T> {
  const entities = new Map<string, T>();
  for (const file of readdirSync(root).filter((name) => name.endsWith('.json')).sort()) {
    const entity = JSON.parse(readFileSync(join(root, file), 'utf8')) as T;
    if (`${entity.slug}.json` !== file) throw new Error(`${root}/${file} holds "${entity.slug}"`);
    entities.set(entity.slug, entity);
  }
  return entities;
}

export const loadIdentities = (root = identityRoot) => loadEntities<PersonIdentity>(root);
export const loadTitles = (root = titleRoot) => loadEntities<TitleEntity>(root);
