import { loadIdentities, loadTitles } from '../../../src/lib/catalog/identity';
import archive from '../../../data/graph/decisions/history/origins.json';
import { mkdirSync, writeFileSync } from 'node:fs';
import { historicalOrigins, type ClaimRecord, type CitationRecord } from './historicalClaims';
import contexts from '../../../data/graph/readings/utterance-context.json';
import decisions from '../../../data/graph/decisions/history-passages.json';
import links from '../../../data/graph/readings/history-links.json';
import people from '../../../data/graph/readings/person-readings.json';
import { loadCatalog } from '../../../src/lib/catalog/loadCatalog';
import { catalogCitations } from '../../../src/lib/catalog/provenance';
import { catalogSelections } from '../../../src/lib/model/checkInputs';
import { predicateMetadata } from '../../../src/lib/glossary/generated';
import { loadGlossary } from '../../../src/lib/glossary/registry';
import { loadStorePage, pageAnchors } from '../../../src/lib/history/sourceStore';
import { keyOf, resolveEvidence, UnresolvedMention, type Evidence } from '../../../src/lib/knowledge/evidence';
import { loadModel } from '../../../src/lib/model/load';
import { unitLookup } from '../../../src/lib/model/review';
import { matchForm } from '../../../src/lib/model/span';
import { canonical, digest } from '../assembly/records';
import { holds, locate, readAnnotations, researchReading } from '../extraction/historyRecovery';
import { readSelection } from '../../../src/lib/history/siyarSelection';
import { utteranceLayer } from '../extraction/utterances';
import { excerptLocation } from './entityGaps';
import { reviewClaims } from './reconcile';

const eventFields = new Map([
  ['hijriYear','event.year'], ['engagement','event.kind'],
  ['muslimForceCount','event.force.muslims'], ['nonMuslimForceCount','event.force.others'],
  ['muslimDeathCount','event.killed.muslims'], ['nonMuslimDeathCount','event.killed.others'],
]);

function isContested(claim: ClaimRecord) {
  return claim.disputed === true || claim.confidence === 'DISPUTED';
}

function compareCitation(cite: CitationRecord, candidates: Evidence[]) {
  const hit = locate(cite);
  if (!hit?.exact) {
    const location = hit && matchForm(hit.paragraph).includes(matchForm(cite.excerptArabic))
      ? 'normalized paragraph' : excerptLocation(cite);
    return { cite, location, matches: [] };
  }
  const body = loadStorePage('.', hit.source, hit.volume, hit.page)!.body;
  let offset = 0;
  for (const [anchor, text] of pageAnchors(hit.volume, hit.page, body)) {
    offset = body.indexOf(text, offset);
    if (anchor === hit.anchor) break;
    offset += text.length;
  }
  const start = offset + hit.start;
  const end = start + cite.excerptArabic.length;
  if (body.slice(start, end) !== cite.excerptArabic) throw Error('Invalid source offset ' + hit.anchor);
  const matches = candidates.flatMap(e => e.statements.flatMap(({ statement, report, quotes }) => quotes.flatMap(q => {
    if (q.layer !== 'MAIN' || q.witness.slug !== hit.source || q.volume !== hit.volume ||
        q.page !== hit.page || q.pageHash !== hit.pageHash) return [];
    const [left, right] = JSON.parse(q.anchor).slice(1).map(Number);
    if (left >= end || right <= start) return [];
    const extent = left === start && right === end ? 'exact' : left <= start && right >= end ? 'contains' : 'overlap';
    return [{ assertion: e.id, statement: statement.id, report: report.id, span: q.id, start: left, end: right, extent }];
  })));
  return { cite, location: 'exact paragraph', pageHash: hit.pageHash, start, end, matches };
}

async function siyarEvidence() {
  const { folders } = await researchReading(loadModel('.'), readAnnotations());
  const lookup = unitLookup(folders);
  const work = folders.find(f => f.work.slug === 'siyar-alam-al-nubala')!;
  const unresolved: string[] = [];
  const evidence = work.units.flatMap(file => file.assertions.flatMap(a => {
    if (a.status === 'LEGACY' || a.status === 'REJECTED' || predicateMetadata[a.predicate].shape === 'reserved') return [];
    const unit = file.unit.id;
    try {
      return [resolveEvidence({unit, assertion: a.id, predicate: a.predicate}, lookup)];
    } catch (error) {
      if (!(error instanceof UnresolvedMention)) throw error;
      unresolved.push(keyOf('assertion', unit, a.id));
      return [];
    }
  }));
  return { evidence, unresolved };
}

export async function historyLedger() {
  const { evidence, unresolved } = await siyarEvidence();
  const catalog = await loadCatalog();
  const entities = {
    PERSON: loadIdentities(), TITLE: loadTitles(),
    BATTLE: new Set(catalog.battles.map(b => b.slug)),
    EVENT: new Set(catalog.events.map(e => e.slug)),
  };
  for (const { dir, people } of archive.origins) {
    if (!people.length || people.some(slug => !entities.PERSON.has(slug))) throw Error('Missing account identity ' + dir);
  }
  const uses = new Map<string, string[]>();
  for (const { subject, path, claims } of catalogCitations(catalog)) {
    for (const key of claims) {
      const location = path ? subject + '.' + path : subject;
      uses.set(key, [...(uses.get(key) ?? []), location]);
    }
  }
  const selected = new Map(catalogSelections(catalog).map(row => [row.key, row]));
  const byId = new Map(evidence.map(e => [e.id, e]));
  const context = new Map(contexts.map(c => [c.key, c]));
  if (context.size !== contexts.length) throw Error('Duplicate utterance context');
  const pending = new Map(decisions.map(d => [d.key, d]));
  if (pending.size !== decisions.length) throw Error('Duplicate history decision');
  const glossary = loadGlossary();
  const utterances = utteranceLayer().witnesses!;
  const seen = new Set<string>();
  const batches = historicalOrigins().map(({ dir, approval, claims }) => {
    const records = reviewClaims(glossary, (predicate, from, to) => evidence.filter(e => {
      if (predicate !== e.assertion.predicate) return false;
      const value = e.assertion.value;
      const target = predicate === 'title' && 'classified' in value ? keyOf('TITLE', value.classified) : e.object?.key;
      return (from === e.subject.key && to === target) ||
        (['MARRIED','SIBLING_OF'].includes(predicate) && to === e.subject.key && from === target);
    }).map(e => e.id), claims);
    const rows = records.map(({claim, field, matches, from, to}) => {
      if (seen.has(claim.key) || !claim.citations.length) throw Error('Duplicate or uncited claim ' + claim.key);
      seen.add(claim.key);
      const missingIdentities: string[] = [];
      if (!entities[claim.subjectKind].has(claim.subjectSlug)) missingIdentities.push(claim.subjectKind + '/' + claim.subjectSlug);
      if (claim.relatedSubjectKind && claim.relatedSubjectSlug && !entities[claim.relatedSubjectKind].has(claim.relatedSubjectSlug)) {
        missingIdentities.push(claim.relatedSubjectKind + '/' + claim.relatedSubjectSlug);
      }
      const subject = keyOf(claim.subjectKind === 'BATTLE' ? 'EVENT' : claim.subjectKind, claim.subjectSlug);
      const predicates = claim.field === 'ayat' ? ['ABOUT_AYAH','REVEALED_ABOUT'] : [eventFields.get(claim.field ?? '') ?? field];
      const properties = field ? evidence.filter(e => e.subject.key === subject && predicates.includes(e.assertion.predicate)) : [];
      const candidates = [...new Set([...matches.map(id => byId.get(id)!), ...properties])];
      const { citations: original, ...record } = claim;
      const citations = original.map(c => compareCitation(c, candidates));
      const readings = {
        events: links.filter(l => l.predicate === claim.relationshipType && keyOf('PERSON',l.person) === from && keyOf('EVENT',l.event) === to),
        people: people.filter(p => p.legacyClaim === claim.key).map(p => p.anchor),
        utterances: utterances.filter(({payload}) => 'excerpts' in payload &&
          payload.excerpts.flat().some(part => part.claim === claim.key)).map(w => w.id),
      };
      const contested = isContested(claim);
      const reason = holds.get(claim.key) ?? (contested ? 'Compare attributed accounts' :
        citations.some(c => c.location !== 'exact paragraph') ? 'Check the cited edition, location and wording' :
        candidates.length ? 'Compare the value, qualifications and supporting statements' :
        Object.values(readings).some(r => r.length) ? 'Check the separate reading and its source' : 'Check identity and modeling');
      const selection = context.get(claim.key);
      const hash = digest(canonical(claim));
      const consumers = uses.get(claim.key) ?? [];
      const support = selected.get(claim.key);
      if (consumers.length && support?.claimHash !== hash) throw Error('Recheck catalog evidence ' + claim.key);
      uses.delete(claim.key);
      if (selection) {
        if (claim.field !== 'utterance' || selection.claimHash !== hash || selection.passages.length !== citations.length ||
            pending.has(claim.key)) throw Error('Recheck utterance ' + claim.key);
        for (const [i, part] of selection.passages.entries()) {
          const { text } = readSelection(part, claim.key);
          const cite = original[i];
          if (cite.sourceSlug !== 'siyar-alam-al-nubala-risalah' || cite.pageReference !== part.range ||
              !cite.passageAnchor?.startsWith(part.volume + '/') ||
              text.replace(/\s+/gu, ' ') !== cite.excerptArabic.trim().replace(/\s+/gu, ' ')) {
            throw Error('Unmatched utterance citation ' + claim.key);
          }
        }
        context.delete(claim.key);
      }
      const decision = pending.get(claim.key);
      const retained = decision?.assertions.map(id => {
        const e = byId.get(keyOf('assertion', decision.unit, id));
        if (!e || e.subject.key !== subject && e.object?.key !== subject) throw Error('Wrong subject ' + claim.key);
        return e;
      }) ?? [];
      if (decision) {
        if (contested || holds.has(claim.key) || !retained.length || !decision.reason ||
            !['duplicate','corrected'].includes(decision.disposition) ||
            digest(canonical({claim, evidence: retained})) !== decision.hash) throw Error('Recheck ' + claim.key);
        if (decision.disposition === 'duplicate' && citations.some(c =>
          !c.matches.some(m => m.extent === 'exact' && retained.some(e => e.id === m.assertion)))) {
          throw Error('Missing statement ' + claim.key);
        }
        pending.delete(claim.key);
      }
      const migrated = selection && readings.utterances.length && !contested;
      return { ...record, hash, contested, missingIdentities, disposition: decision?.disposition ?? (migrated ? 'migrated' : 'held'),
        consumers, context: selection?.passages ?? support?.passages,
        reason: decision?.reason ?? (migrated ? 'Retain the full passages alongside the selected words.' :
          selection ? 'Source located. Check why no catalog selection uses this claim.' : reason), retained: retained.map(e => ({ assertion: e.id,
          statements: e.statements.map(s => ({ report: s.report.id, statement: s.statement.id, spans: s.quotes.map(q => q.id) })) })),
        candidates: candidates.map(e => e.id), readings, citations };
    });
    return { dir, approval, rows };
  });
  if (uses.size) throw Error('Missing catalog claims ' + [...uses.keys()].join(', '));
  if (context.size) throw Error('Missing utterances ' + [...context.keys()].join(', '));
  if (pending.size) throw Error('Missing claims ' + [...pending.keys()].join(', '));
  return { batches, unresolved };
}

if (process.argv[1]?.endsWith('/historyLedger.ts')) void historyLedger().then(ledger => {
  mkdirSync('.cache/graph', { recursive: true });
  writeFileSync('.cache/graph/history-ledger.json', JSON.stringify(ledger, null, 2) + '\n');
  const rows = ledger.batches.flatMap(b => b.rows);
  console.log({ batches: ledger.batches.length, claims: rows.length, citations: rows.flatMap(r => r.citations).length,
    catalogClaims: rows.filter(r => r.consumers.length).length, catalogValues: new Set(rows.flatMap(r => r.consumers)).size,
    missingIdentities: rows.flatMap(r => r.missingIdentities),
    unapprovedOrigins: ledger.batches.filter(b => !b.approval.approved).map(({ dir, rows, approval }) => ({
      dir, reason: approval.reason, values: new Set(rows.flatMap(row => row.consumers)).size,
    })),
    held: rows.filter(r => r.disposition === 'held').length, contested: rows.filter(r => r.contested).length, unresolved: ledger.unresolved.length });
});
