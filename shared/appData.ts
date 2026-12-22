import { markStartup } from './startupTiming';

const loaded = new Map<unknown, unknown>();
const unused = new Map<unknown, string>();

export function provideAppData(asset: unknown, value: unknown, name = '') {
  loaded.set(asset, value);
  if (name) unused.set(asset, name);
}

export function dataOf<T>(imported: T): T {
  const name = unused.get(imported);
  if (name !== undefined) {
    unused.delete(imported);
    markStartup(`first use of ${name}`);
  }
  if (loaded.has(imported)) return loaded.get(imported) as T;
  if (typeof imported === 'number' || typeof imported === 'string' || (typeof imported === 'object' && imported !== null && 'uri' in imported))
    throw new Error('a data file was read before mobile/src/lib/appData.ts loaded it');
  return imported;
}
