import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Catalog, CatalogBattle, CatalogEvent, CatalogOrdering, CatalogPlace, CatalogUtterance } from './types';

const KIND_DIR = {
  battles: 'data/entities/battles',
  events: 'data/entities/events',
  places: 'data/entities/places',
  utterances: 'data/catalog/utterances',
  orderings: 'data/catalog/orderings',
} as const;

export const CATALOG_DIRS = Object.values(KIND_DIR);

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

async function loadKind<T>(root: string, kind: keyof typeof KIND_DIR): Promise<T[]> {
  const dir = join(root, KIND_DIR[kind]);
  const loaded: T[] = [];
  for (const file of moduleFiles(dir)) {
    const imported = (await import(resolve(dir, file))) as { default: T };
    loaded.push(imported.default);
  }
  return loaded;
}

export const eventFiles = (root = '.') => moduleFiles(join(root, KIND_DIR.events)).map((file) => join(root, KIND_DIR.events, file));

/** `root` is the repo root, resolved against the working directory. */
export async function loadCatalog(root = '.'): Promise<Catalog> {
  const [battles, events, utterances, orderings, places] = await Promise.all([
    loadKind<CatalogBattle>(root, 'battles'),
    loadKind<CatalogEvent>(root, 'events'),
    loadKind<CatalogUtterance>(root, 'utterances'),
    loadKind<CatalogOrdering>(root, 'orderings'),
    loadKind<CatalogPlace>(root, 'places'),
  ]);
  return { battles, events, utterances, orderings, places };
}

/** The slugs an identification may name as an event. */
export async function eventSlugs(root = '.') {
  const [battles, events] = await Promise.all([
    loadKind<CatalogBattle>(root, 'battles'),
    loadKind<CatalogEvent>(root, 'events'),
  ]);
  return new Set([...battles, ...events].map((item) => item.slug));
}

/** The slugs an identification may name as a place. */
export async function placeSlugs(root = '.') {
  return new Set((await loadKind<CatalogPlace>(root, 'places')).map((item) => item.slug));
}
