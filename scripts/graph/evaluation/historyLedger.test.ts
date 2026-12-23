import { readdirSync } from 'node:fs';
import historyPassages from '../../../data/graph/readings/history-passages.json';
import { expect, it } from 'vitest';
import { loadBatch } from '../../../src/lib/history/loadBatch';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { authoredSources } from '../../app/history';
import { historyLedger } from './historyLedger';

it('retains every original claim and citation, including both ways of recording disagreement', async () => {
  const root = 'data/history/batches/';
  const { batches } = await historyLedger();
  expect(batches.map(b => b.dir)).toEqual(readdirSync(root).sort());
  const selections = new Set(Object.keys(historyPassages));
  const extents = new Set<string>();
  for (const { dir, rows } of batches) {
    const { batch } = loadBatch(root + dir);
    expect(rows.map(r => r.key)).toEqual(batch.claims.map(c => c.key));
    for (const [index, row] of rows.entries()) {
      const claim = batch.claims[index];
      expect(row).toMatchObject({ ...claim, citations: claim.citations.map(cite => ({ cite })) });
      if (selections.delete(claim.key)) {
        expect(authoredSources([claim.key]).map(({ anchor, endPage, book, url }) => {
          const page = anchor.split('-')[0].split('/')[1];
          return [book, anchor, endPage ? page + '-' + endPage : page, url];
        }), claim.key).toEqual(claim.citations.map(c => [c.sourceSlug, c.passageAnchor, c.pageReference, c.extractionUrl]));
      }
      expect(row.contested).toBe(Boolean(claim.disputed || claim.confidence === 'DISPUTED'));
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
  expect([...selections]).toEqual([]);
  expect(extents).toEqual(new Set(['exact', 'contains', 'overlap']));
});
