type Statement = { statement: { id: string } };
type Judgment<T> = {
  effect: 'AFFIRM' | 'WEAK' | 'REJECT' | 'DOUBT' | 'SET_ASIDE';
  report?: string;
  target: { kind: 'report' } | { kind: 'statements' | 'readings'; ids: readonly string[] } | { kind: 'attribution'; mention: string };
  matched: readonly string[];
  verdict: T;
};

export const judgmentScope = {
  report: 'حكم المؤلف على الرواية',
  statements: 'حكم المؤلف على هذا الجزء من الرواية',
  attribution: 'حكم المؤلف على نسبة القول',
  counter: 'وجه الخلاف',
  readings: 'حكم المؤلف',
};

export function citationStatements<T extends Statement>(evidence: {
  id: string;
  statements: readonly T[];
  counterEvidence?: readonly T[];
  reportJudgments?: readonly Judgment<T>[];
}) {
  const { statements, reportJudgments = [] } = evidence;
  const shown = new Set<string>();
  const rows: { statement: T; scope?: keyof typeof judgmentScope; support?: T[] }[] = [];
  const wholeAccount = new Set(reportJudgments.filter(judgment =>
    judgment.effect === 'SET_ASIDE' && judgment.target.kind === 'report' && statements.length &&
    statements.every(each => judgment.matched.includes(each.statement.id))));
  function append(statement: T, judgment?: Judgment<T>) {
    const target = judgment?.target;
    const detail = target?.kind === 'statements' ? [...target.ids].sort() : target?.kind === 'attribution' ? target.mention : undefined;
    const key = JSON.stringify([statement.statement.id, judgment?.report, target?.kind, detail]);
    if (shown.has(key)) return;
    shown.add(key);
    const support = judgment && judgment.target.kind !== 'readings' ? statements.filter(each => judgment.matched.includes(each.statement.id)) : undefined;
    rows.push({ statement, scope: target?.kind, support: judgment && wholeAccount.has(judgment) ? [] : support });
  }
  for (const each of statements) {
    append(each);
    for (const judgment of reportJudgments) {
      if (judgment.target.kind === 'readings' || !judgment.matched.includes(each.statement.id)) continue;
      if (judgment.effect !== 'AFFIRM' && judgment.effect !== 'SET_ASIDE') throw Error('Challenged support in published evidence ' + evidence.id);
      if (!wholeAccount.has(judgment)) append(judgment.verdict, judgment);
    }
  }
  for (const judgment of reportJudgments) if (judgment.target.kind === 'readings' || wholeAccount.has(judgment)) append(judgment.verdict, judgment);
  for (const statement of evidence.counterEvidence ?? []) rows.push({ statement, scope: 'counter' });
  return rows;
}
