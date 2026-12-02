import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { loadIdentities, withIdentity } from './identity';
import type { Catalog, CatalogBattle, CatalogEvent, CatalogOrdering, CatalogPersonFile, CatalogPlace, CatalogUtterance } from './types';

export const catalogRoot = 'data/catalog';

/** Sorted, so repeated runs visit the same files in the same order. */
function moduleFiles(dir: string) {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  }
  return entries.filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts')).sort();
}

async function loadKind<T>(root: string, kind: string): Promise<T[]> {
  const dir = join(root, kind);
  const loaded: T[] = [];
  for (const file of moduleFiles(dir)) {
    const imported = (await import(resolve(dir, file))) as { default: T };
    loaded.push(imported.default);
  }
  return loaded;
}

/** `root` is resolved against the working directory, so run these commands from the repo root. */
export async function loadCatalog(root = catalogRoot, identities = loadIdentities()): Promise<Catalog> {
  const [files, battles, events, utterances, orderings, places] = await Promise.all([
    loadKind<CatalogPersonFile>(root, 'people'),
    loadKind<CatalogBattle>(root, 'battles'),
    loadKind<CatalogEvent>(root, 'events'),
    loadKind<CatalogUtterance>(root, 'utterances'),
    loadKind<CatalogOrdering>(root, 'orderings'),
    loadKind<CatalogPlace>(root, 'places'),
  ]);
  const people = files.map((file) => withIdentity(file, identities));
  return { people, battles, events, utterances, orderings, places };
}

/** The slugs an identification may name as an event. */
export async function eventSlugs(root = catalogRoot) {
  const [battles, events] = await Promise.all([
    loadKind<CatalogBattle>(root, 'battles'),
    loadKind<CatalogEvent>(root, 'events'),
  ]);
  return new Set([...battles, ...events].map((item) => item.slug));
}
