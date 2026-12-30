type Attestation<T> = { quote: T; basis: T[] };
type Statement<T> = { quotes: T[] };
type Claim<T> = {
  id: string;
  subject: Attestation<T>;
  object?: Attestation<T>;
  statements: Statement<T>[];
  counterEvidence?: Statement<T>[];
  judgments?: Statement<T>[];
  withheldStatements?: Statement<T>[];
  reportJudgments?: { verdict: Statement<T>; affected: Statement<T>[] }[];
  citations: T[];
};

export function mapPassages<T, U>(claim: Claim<T>, convert: (value: T) => U) {
  const attestation = (a: Attestation<T>) => ({ ...a, quote: convert(a.quote), basis: a.basis.map(convert) });
  const statement = (s: Statement<T>) => ({ ...s, quotes: s.quotes.map(convert) });
  return {
    ...claim,
    subject: attestation(claim.subject),
    ...claim.object && { object: attestation(claim.object) },
    statements: claim.statements.map(statement),
    ...claim.counterEvidence && { counterEvidence: claim.counterEvidence.map(statement) },
    ...claim.judgments && { judgments: claim.judgments.map(statement) },
    ...claim.withheldStatements && { withheldStatements: claim.withheldStatements.map(statement) },
    ...claim.reportJudgments && { reportJudgments: claim.reportJudgments.map(judgment => ({
      ...judgment, verdict: statement(judgment.verdict), affected: judgment.affected.map(statement),
    })) },
    citations: claim.citations.map(convert),
  };
}

export type PassageRow = { id: number; record: string };

export function resolvePassages(rows: PassageRow[]) {
  const passages = new Map(rows.map(row => [row.id, JSON.parse(row.record)]));
  return <T>(data: { evidence?: Claim<number> }): T => {
    if (data.evidence) {
      const evidence = mapPassages(data.evidence, id => {
        if (!passages.has(id)) throw Error('Missing evidence passage ' + id);
        return passages.get(id);
      });
      return { ...data, evidence } as T;
    }
    return data as T;
  };
}
