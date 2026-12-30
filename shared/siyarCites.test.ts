import { expect, it } from 'vitest';
import { isnadOf } from './siyarCites';

it('uses the printed isnad instead of the verdict in the surrounding frame', () => {
  const statement = { quotes: [], report: { frame: ['verdict'], isnadSpan: 'chain' } };
  const citations = [
    { selector: { id: 'chain' }, raw: 'عن عائشة، عن عمر', anchor: '["page",0,16]' },
    { selector: { id: 'verdict' }, raw: 'صححه الترمذي', anchor: '["page",25,37]' },
  ];
  expect(isnadOf(statement, citations)).toBe(citations[0].raw);
});
