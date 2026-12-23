import { historicalOrigins } from './historicalClaims';
import historyPassages from '../../../data/graph/readings/history-passages.json';
import { expect, it, vi } from 'vitest';
import * as catalogModule from '../../../src/lib/catalog/loadCatalog';
import contexts from '../../../data/graph/readings/utterance-context.json';
import { catalogCitations } from '../../../src/lib/catalog/provenance';
import { claimQuotes } from '../../../src/lib/model/checkInputs';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { authoredSources } from '../../app/history';
import { historyLedger } from './historyLedger';

function pages(reference: string) {
  return reference.split(',').flatMap(range => {
    const [first, last = first] = range.split(/[-–]/).map(Number);
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
  });
}

it('retains every original claim and citation, including both ways of recording disagreement', async () => {
  const origins = historicalOrigins();
  const { batches } = await historyLedger();
  expect(batches.map(b => b.dir)).toEqual(origins.map(o => o.dir));
  const catalog = await catalogModule.loadCatalog();
  const cited = new Set(catalogCitations(catalog).flatMap(value => value.claims));
  const quotes = new Map(claimQuotes(catalog).map(row => [row.key, row.quotes]));
  expect(new Set(quotes.keys())).toEqual(cited);
  const words = (text: string) => text.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  const archived = new Set(origins.flatMap(o => o.claims.map(c => c.key)));
  const selections = new Set(Object.keys(historyPassages).filter(key => archived.has(key)));
  const extents = new Set<string>();
  for (const { dir, rows } of batches) {
    const batch = origins.find(o => o.dir === dir)!;
    expect(rows.map(r => r.key)).toEqual(batch.claims.map(c => c.key));
    for (const [index, row] of rows.entries()) {
      const claim = batch.claims[index];
      expect(row).toMatchObject({ ...claim, citations: claim.citations.map(cite => ({ cite })) });
      if (cited.delete(claim.key)) {
        expect(row.consumers.length).toBeGreaterThan(0);
        expect(row.context).toHaveLength(quotes.get(claim.key)!.length);
        const sources = quotes.get(claim.key)!;
        for (const cite of claim.citations) {
          const parts = cite.excerptArabic.split(' … ');
          const citedPages = pages(cite.pageReference!);
          const covered = new Set<number>();
          for (const part of parts) {
            const source = sources.shift()!;
            expect(source.source).toBe(cite.sourceSlug);
            expect(cite.passageAnchor?.split('/')[0]).toBe(source.volume);
            const selectedPages = pages(source.page);
            expect(selectedPages.some(page => citedPages.includes(page)), claim.key).toBe(true);
            for (const page of selectedPages) covered.add(page);
            expect(words(source.quote), claim.key).toContain(words(part));
          }
          for (const page of citedPages) expect(covered.has(page), claim.key).toBe(true);
        }
        expect(sources).toEqual([]);
      }
      if (selections.delete(claim.key)) {
        expect(authoredSources([claim.key]).map(({ anchor, endPage, book, url }) => {
          const page = anchor.split('-')[0].split('/')[1];
          return [book, anchor, endPage ? page + '-' + endPage : page, url];
        }), claim.key).toEqual(claim.citations.map(c => [c.sourceSlug, c.passageAnchor, c.pageReference, c.extractionUrl]));
      }
      expect(row.contested).toBe(Boolean(claim.disputed || claim.confidence === 'DISPUTED'));
      if (row.missingIdentities.length) expect(['held', 'corrected']).toContain(row.disposition);
      if (row.contested) expect(row.disposition).toBe('held');
      if (row.disposition === 'migrated') {
        expect(row.context).toHaveLength(claim.citations.length);
        expect(row.readings.utterances.length).toBeGreaterThan(0);
      } else if (row.disposition !== 'held') {
        expect(row.retained.length).toBeGreaterThan(0);
        for (const e of row.retained) expect(e.statements.flatMap(s => s.spans).length).toBeGreaterThan(0);
      }
      for (const c of row.citations) {
        if (c.start === undefined) {
          expect(c.matches).toEqual([]);
          continue;
        }
        const [volume, page] = c.cite.passageAnchor!.split('-')[0].split('/');
        const body = loadStorePage('.', c.cite.sourceSlug, Number(volume), page)!.body;
        expect(body.slice(c.start, c.end)).toBe(c.cite.excerptArabic);
        for (const match of c.matches) {
          expect(row.candidates).toContain(match.assertion);
          const passage = body.slice(match.start, match.end);
          if (match.extent === 'exact') expect(passage).toBe(c.cite.excerptArabic);
          else if (match.extent === 'contains') expect(passage).toContain(c.cite.excerptArabic);
          else expect(Math.max(match.start, c.start)).toBeLessThan(Math.min(match.end, c.end!));
          extents.add(match.extent);
        }
      }
    }
  }
  expect(batches.flatMap(b => b.rows.flatMap(row => row.consumers)).sort()).toEqual(
    catalogCitations(catalog).flatMap(({ subject, path, claims }) =>
      claims.filter(key => archived.has(key)).map(() => [subject, path].filter(Boolean).join('.'))).sort(),
  );
  expect([...cited].filter(key => archived.has(key))).toEqual([]);
  expect([...selections]).toEqual([]);
  expect(extents).toEqual(new Set(['exact', 'contains', 'overlap']));
});

it('checks new catalog evidence without adding it to the historical comparison', async () => {
  const catalog = await catalogModule.loadCatalog();
  const key = 'example/new-selection';
  const ordering = { ...catalog.orderings![0], claims: [key] as const };
  const loader = vi.spyOn(catalogModule, 'loadCatalog').mockResolvedValue({ ...catalog, orderings: [ordering] });
  contexts.push({ ...contexts[0], key });
  try {
    const { batches } = await historyLedger();
    expect(batches.some(b => b.rows.some(r => r.key === key))).toBe(false);
  } finally {
    contexts.pop();
    loader.mockRestore();
  }
});
