type Citation = { id: string; raw: string; volume: number; page: string; layer: string };

export type BiographyEvidence<C extends Citation = Citation> = {
  id: string;
  unit: { id: string; type: string; numbers: { printed?: string } };
  subject: { key: string; mention: { role: string } };
  assertion: { predicate: string; role?: string; status: string; value: object };
  statements: { quotes: C[] }[];
  citations: C[];
};

export function isFullName(entry: { predicate: string; role?: string }) {
  return entry.predicate === 'NAME' && entry.role === 'full';
}

export function biographyEvidence<C extends Citation>(id: string, record?: BiographyEvidence<C>) {
  if (!record || record.unit.type !== 'tarjama' || record.subject.key !== id || !isFullName(record.assertion)) return;
  const { unit, subject, assertion, statements, id: ref } = record;
  const quotes = statements.flatMap(s => s.quotes).filter(q => q.layer === 'MAIN');
  const spans = 'spans' in assertion.value && assertion.value.spans;
  if (!quotes.length || !Array.isArray(spans) || !spans.length) return;
  const passages = spans.map(span => {
    const key = JSON.stringify(['span', unit.id, span]);
    const passage = record.citations.find(q => q.id === key && q.layer === 'MAIN');
    if (!passage) throw Error('missing biography name passage ' + ref);
    return passage;
  });
  const own = subject.mention.role === 'SUBJECT' && !!assertion.status && assertion.status !== 'DISPUTED';
  return { ref, unit: unit.id, number: unit.numbers.printed, quotes, passages, own };
}
