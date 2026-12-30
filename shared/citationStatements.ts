type Statement = { statement: { id: string } };
type Judgment<T> = {
  effect: 'AFFIRM' | 'WEAK' | 'REJECT' | 'DOUBT';
  report: string;
  target: { kind: 'report' } | { kind: 'statements'; ids: readonly string[] } | { kind: 'attribution'; mention: string };
  matched: readonly string[];
  verdict: T;
};

export const judgmentScope = {
  report: 'حكم المؤلف على الرواية',
  statements: 'حكم المؤلف على هذا الجزء من الرواية',
  attribution: 'حكم المؤلف على نسبة القول',
  counter: 'وجه الخلاف',
  legacy: 'حكم المؤلف',
};

export function citationStatements<T extends Statement>(evidence: {
  id: string;
  statements: readonly T[];
  counterEvidence?: readonly T[];
  judgments?: readonly T[];
  reportJudgments?: readonly Judgment<T>[];
}) {
  const { statements, judgments = [], reportJudgments = [] } = evidence;
  const scoped = new Set(reportJudgments.map(j => j.verdict.statement.id));
  const shown = new Set<string>();
  const rows: { statement: T; scope?: keyof typeof judgmentScope; support?: T[] }[] = [];
  function append(statement: T, judgment?: Judgment<T> | 'legacy') {
    const scopedJudgment = judgment === 'legacy' ? undefined : judgment;
    const target = scopedJudgment?.target;
    const detail = target?.kind === 'statements' ? [...target.ids].sort() : target?.kind === 'attribution' ? target.mention : undefined;
    const key = JSON.stringify([statement.statement.id, scopedJudgment?.report, target?.kind, detail]);
    if (shown.has(key)) return;
    shown.add(key);
    const support = scopedJudgment && statements.filter(each => scopedJudgment.matched.includes(each.statement.id));
    rows.push({ statement, scope: judgment === 'legacy' ? 'legacy' : target?.kind, support });
  }
  for (const each of statements) {
    append(each);
    for (const judgment of reportJudgments) {
      if (!judgment.matched.includes(each.statement.id)) continue;
      if (judgment.effect !== 'AFFIRM') throw Error('Challenged support in published evidence ' + evidence.id);
      append(judgment.verdict, judgment);
    }
  }
  for (const each of judgments) if (!scoped.has(each.statement.id)) append(each, 'legacy');
  for (const statement of evidence.counterEvidence ?? []) rows.push({ statement, scope: 'counter' });
  return rows;
}
