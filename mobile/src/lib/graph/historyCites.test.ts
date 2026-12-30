import { citedPages } from '../../../../shared/siyarCites';
import { expect, it } from 'vitest';
import { citeSource, judgmentCaption, sourceEntries } from '../../../../shared/quiz/sources';
import { historyCites } from './historyCites';
import { mapPassages, resolvePassages } from './passages';

const statement = (id: string, raw: string) => ({
  statement: { id }, quotes: [{ raw, volume: 1, page: '2', work: { slug: 'siyar-alam-al-nubala' } }],
});
const first = statement('first', 'الخبر الأول');
const other = statement('other', 'خبر مستقل');
const withheld = statement('held', 'خبر متروك');
const verdict = statement('verdict', 'وهذا صحيح');
const weak = statement('weak', 'وهذا لا شيء');
const objection = statement('objection', 'وفيه نظر');
type Scope = { kind: 'attribution'; mention: string } | { kind: 'statements' | 'readings'; ids: string[] } | { kind: 'report' };
const claim = {
  id: 'claim', assertion: { status: 'DISPUTED' }, subject: { quote: first.quotes[0], basis: [] },
  citations: [], statements: [first, other], withheldStatements: [withheld],
  reportJudgments: [
    { report: 'a', effect: 'AFFIRM', target: { kind: 'statements', ids: ['first'] } as Scope, matched: ['first'], verdict, affected: [first] },
    { report: 'c', effect: 'WEAK', target: { kind: 'attribution', mention: 'speaker' } as Scope, matched: ['held'], verdict: weak, affected: [withheld] },
    { effect: 'SET_ASIDE', target: { kind: 'readings', ids: ['claim'] } as Scope, matched: ['first','other'], verdict: objection, affected: [first,other] },
  ],
};

function stored(input = claim) {
  const rows: { id: number; record: string }[] = [];
  const evidence = mapPassages(input, quote => {
    const id = rows.length + 1;
    rows.push({ id, record: JSON.stringify(quote) });
    return id;
  });
  return { rows, evidence };
}

it('stores verdicts and affected and withheld passages as recoverable references', () => {
  const { rows, evidence } = stored();
  expect(evidence.reportJudgments?.[0].verdict.quotes[0]).toBeTypeOf('number');
  expect(evidence.reportJudgments?.[0].affected[0].quotes[0]).toBeTypeOf('number');
  expect(evidence.withheldStatements?.[0].quotes[0]).toBeTypeOf('number');
  expect(resolvePassages(rows)({ evidence })).toEqual({ evidence: claim });
});

function read(input = claim) {
  const { rows, evidence } = stored(input);
  return historyCites({
    async getAllAsync<T>(sql: string, ids: string) {
      return (sql.includes('source_record') ? [{ id: claim.id, record: JSON.stringify({ evidence }) }]
        : rows.filter(row => JSON.parse(ids).includes(row.id))) as T[];
    },
    async getFirstAsync() { return null; },
  }, new Set([claim.id]), new Map());
}

it('cites judgments beside their own surviving support once and preserves the author’s objection after all reports', async () => {
  const sources = await read();
  expect(judgmentCaption(sources.refs([claim.id])[1])).toContain('حكم المؤلف على هذا الجزء من الرواية');
  expect(sources.refs([claim.id]).map(ref => ref.text)).toEqual(['الخبر الأول', 'وهذا صحيح', 'خبر مستقل', 'وفيه نظر']);
  expect(sources.disputed(claim.id)).toBe(true);
});

it('shows the objection only beside the disputed report and leaves independent support alone', async () => {
  const input = structuredClone(claim);
  input.reportJudgments = [{ ...input.reportJudgments[0], effect: 'SET_ASIDE', target: { kind: 'report' }, verdict: objection }];
  const sources = await read(input);
  const refs = sources.refs([input.id]);
  expect(refs.map(ref => ref.text)).toEqual(['الخبر الأول', 'وفيه نظر', 'خبر مستقل']);
  expect(refs[1].judgment?.support.map(item => item.text)).toEqual(['الخبر الأول']);
  expect(judgmentCaption(refs[1])).toContain('حكم المؤلف على الرواية');
  expect(sources.disputed(input.id)).toBe(true);
  input.statements = [first];
  const alone = (await read(input)).refs([input.id]);
  expect(alone.map(ref => ref.text)).toEqual(['الخبر الأول', 'وفيه نظر']);
  expect(citedPages(alone[1].cite)).toEqual({ volume: 1, pages: [2] });
  expect(judgmentCaption(alone[1])).toBe('حكم المؤلف على الرواية');
  input.statements.push(statement('last', 'تتمة الخبر الأول'));
  input.reportJudgments[0].matched.push('last');
  const complete = (await read(input)).refs([input.id]);
  expect(complete.map(ref => ref.text)).toEqual(['الخبر الأول', 'تتمة الخبر الأول', 'وفيه نظر']);
  expect(judgmentCaption(complete[2])).toBe('حكم المؤلف على الرواية');
});

it('keeps a report judgment visible and refuses challenged support', async () => {
  const input = structuredClone(claim);
  input.reportJudgments[0].target = { kind: 'report' };
  const sources = await read(input);
  expect(judgmentCaption(sources.refs([input.id])[1])).toContain('حكم المؤلف على الرواية');
  input.statements.push(withheld);
  await expect(read(input)).rejects.toThrow('Challenged support');
});

it('preserves each scope when one verdict covers different reports and drops only repeated scopes', async () => {
  const input = structuredClone(claim);
  const whole = { report: 'a', target: { kind: 'report' } as const, effect: 'AFFIRM', matched: ['first'], verdict, affected: [first] };
  const attribution = { ...whole, report: 'b', target: { kind: 'attribution', mention: 'speaker' } as const, matched: ['other'], affected: [other] };
  input.reportJudgments = [whole, whole, attribution];
  const sources = await read(input);
  expect(sources.refs([input.id]).filter(ref => ref.text === 'وهذا صحيح').map(judgmentCaption)).toEqual([
    expect.stringContaining('حكم المؤلف على الرواية'), expect.stringContaining('حكم المؤلف على نسبة القول'),
  ]);
});

it('identifies every judged passage even when an independent report separates them', async () => {
  const input = structuredClone(claim);
  const last = statement('last', 'تتمة الخبر الأول');
  input.statements.push(last);
  const judgment = input.reportJudgments[0];
  judgment.target = { kind: 'statements', ids: ['first', 'last'] };
  judgment.matched.push('last');
  judgment.affected.push(last);
  const refs = (await read(input)).refs([input.id]);
  expect(refs.filter(ref => ref.judgment?.scope === 'statements').map(ref => ref.judgment?.support.map(item => item.text)))
    .toEqual([['الخبر الأول', 'تتمة الخبر الأول']]);
});

it('identifies the judged page on the place card and in the sources when the words repeat elsewhere', async () => {
  const input = structuredClone(claim);
  input.statements[1].quotes[0].raw = input.statements[0].quotes[0].raw;
  input.statements[1].quotes[0].page = '4';
  const refs = (await read(input)).refs([input.id]);
  const [first, verdict, other] = refs;
  const caption = judgmentCaption(verdict);
  expect(caption).toContain(first.text);
  expect(caption).toContain(first.cite);
  expect(caption).not.toContain(other.cite);
  expect(sourceEntries(refs.map(citeSource))[0].quotes.map(q => q.text)).toContain(caption);
});
