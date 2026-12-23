import { readFileSync } from 'node:fs';
import archive from '../../../data/graph/decisions/history/origins.json';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { canonical, digest } from '../assembly/records';

export interface CitationRecord {
  sourceSlug: string;
  passageAnchor?: string;
  endPassageAnchor?: string;
  volume?: string;
  pageReference?: string;
  extractionUrl: string;
  excerptArabic: string;
  accessedAt: string;
}

type Kind = 'PERSON' | 'TITLE' | 'BATTLE' | 'EVENT';

export interface ClaimRecord {
  key: string;
  subjectKind: Kind;
  subjectSlug: string;
  field?: string;
  assertion: string;
  relationshipType?: string;
  relatedSubjectKind?: Kind;
  relatedSubjectSlug?: string;
  confidence?: string;
  reviewStatus?: string;
  reviewerNote?: string;
  disputed?: boolean;
  citations: CitationRecord[];
}

type Reference = Omit<CitationRecord, 'excerptArabic'> &
  ({ query: string } | { pageHash: string; start: number; end: number });
type Entry = Omit<ClaimRecord, 'citations'> & { citations: Reference[] };

function citation(reference: Reference): CitationRecord {
  if ('query' in reference) {
    const { query, ...source } = reference;
    return { ...source, excerptArabic: query };
  }
  const { pageHash, start, end, ...source } = reference;
  const anchor = /^(\d+)\/(\d+)-p\d+$/.exec(source.passageAnchor ?? '');
  const page = anchor && loadStorePage('.', source.sourceSlug, Number(anchor[1]), anchor[2]);
  if (!page || digest(page.body) !== pageHash || !Number.isInteger(start) || !Number.isInteger(end) ||
      start < 0 || end <= start || end > page.body.length) {
    throw Error('Recheck historical passage ' + source.passageAnchor);
  }
  return { ...source, excerptArabic: page.body.slice(start, end) };
}

export function historicalOrigins() {
  const rows = readFileSync('data/graph/decisions/history/claims.jsonl', 'utf8').trim().split('\n');
  let index = 0;
  const originals = archive.origins.map(({ dir, approval, count }) => {
    const claims = rows.slice(index, index + count).map(line => {
      const { citations, ...claim }: Entry = JSON.parse(line);
      return { ...claim, citations: citations.map(citation) };
    });
    index += count;
    return { dir, approval, claims };
  });
  if (index !== rows.length || digest(canonical({archive, originals})) !== '675fbdf78dd358e48b765c16af9b6cc5c03ac35e3ea79596a388ef379aa0a3bf') {
    throw Error('Historical claims differ from ' + archive.commit);
  }
  return originals;
}

export function historicalClaims() {
  return historicalOrigins().flatMap(origin => origin.claims);
}
