import { expect, it } from 'vitest';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import { loadStorePage } from '../../src/lib/history/sourceStore';
import { authoredSources } from './history';

it('resolves every cited battle category and contextual year to the printed Siyar text in source order', async () => {
  const { battles, events } = await loadCatalog();
  const keys = new Set<string>();
  for (const item of [...battles, ...events]) {
    const fields = [item.fields?.hijriYear, item.kind === 'BATTLE' && item.fields?.engagement];
    for (const field of fields) {
      if (!field || !Array.isArray(field.claims)) continue;
      const sources = authoredSources(field.claims);
      expect([...new Set(sources.map(s => s.key))]).toEqual(field.claims);
      for (const { key, anchor, quote, book } of sources) {
        keys.add(key);
        const [volume, page] = anchor.split('-')[0].split('/').map(Number);
        const body = loadStorePage('.', book, volume, String(page))!.body;
        const next = loadStorePage('.', book, volume, String(page + 1))?.body ?? '';
        expect((body + ' ' + next).replace(/\s+/gu, ' ')).toContain(quote.replace(/\s+/gu, ' '));
      }
    }
  }
  expect(keys.size).toBeGreaterThan(0);
  expect(() => authoredSources(['missing'])).toThrow(/Missing history presentation source/);
});
