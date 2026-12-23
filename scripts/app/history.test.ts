import { expect, it } from 'vitest';
import { anchored, digits } from '../../mobile/src/lib/graph/historyCites';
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
      for (const source of sources) {
        const { key, anchor, quote, book, endPage } = source;
        keys.add(key);
        const [volume, page] = anchor.split('-')[0].split('/').map(Number);
        const body = loadStorePage('.', book, volume, String(page))!.body;
        const next = endPage ? loadStorePage('.', book, volume, String(endPage))!.body : '';
        if (endPage) {
          expect(endPage).toBe(page + 1);
          expect(anchored(source).cite).toContain(digits(page + '–' + endPage));
          expect(body).not.toContain(quote);
        }
        expect((body + ' ' + next).replace(/\s+/gu, ' ')).toContain(quote.replace(/\s+/gu, ' '));
      }
    }
  }
  expect(keys.size).toBeGreaterThan(0);
  expect(() => authoredSources(['missing'])).toThrow(/Missing history presentation source/);
});
