import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { sourcedReadings } from './sourcedReadings';
import { inputSchema } from './sourcedReadingsSchema';

const readings = inputSchema.parse(JSON.parse(readFileSync('data/graph/readings/sourced-readings.json', 'utf8')));

it('rejects existing people and local groups substituted for the named participants', () => {
  const command = structuredClone(readings);
  const row = command.siyar.readings.find(r => r.kind === 'ACTION' && r.event === 'uhud');
  if (row?.kind !== 'ACTION') throw Error('Missing Uhud action');
  const leader = row.actions.find(a => a.kind === 'COMMANDED');
  if (!leader || !('to' in leader)) throw Error('Missing commander');
  const person = leader.from.key;
  leader.from.key = 'abu-salamah';
  expect(() => sourcedReadings(command)).toThrow(/person wording/);
  leader.from.key = person;
  leader.to.key = 'ansar-party';
  expect(() => sourcedReadings(command)).toThrow(/Unbound event actor/);

  const unrelated = structuredClone(readings);
  const pair = unrelated.siyar.readings.find(r => r.anchor === '4/76-p2' && r.kind === 'PACT_BROTHER');
  if (!pair || !('from' in pair)) throw Error('Missing pairing');
  pair.from = [person, leader.from.wording, row.anchor];
  expect(() => sourcedReadings(unrelated)).toThrow(/Unrelated name anchor/);

  const kinship = structuredClone(readings);
  const tie = kinship.siyar.readings.find(r => r.kind === 'KIN_OF');
  if (!tie || !('from' in tie)) throw Error('Missing kinship');
  tie.from[0] = 'abu-salamah';
  expect(() => sourcedReadings(kinship)).toThrow(/person wording/);
});

it('recovers each Itqan quote and its context from both the saved excerpt and the original entry', () => {
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  const entries = headedEntries(book);
  const printed = sourcedReadings(readings).witnesses!.flatMap(({ payload }) =>
    'reading' in payload && 'spans' in payload && payload.source === 'itqan' ? [payload] : []);
  expect(printed.length).toBeGreaterThan(0);
  for (const { reading, spans } of printed) {
    if (!('entry' in reading)) throw Error('Missing Itqan entry');
    const passage = entries[reading.entry].text;
    const excerpts = spans.map(({ passage: text, start, end, entryStart }) => {
      if (entryStart === undefined) throw Error('Missing entry offset');
      const excerpt = text.slice(start, end);
      expect(excerpt).not.toBe('');
      expect(passage.slice(entryStart + start, entryStart + end)).toBe(excerpt);
      return excerpt;
    });
    const context = reading.kind === 'NAME' && reading.context !== reading.basis ? reading.context : '';
    expect(excerpts.join('')).toBe(reading.basis + context);
  }
});

it('retains context that starts at the quote and continues beyond it', () => {
  const extended = structuredClone(readings);
  const name = extended.itqan.readings.find(r => r.kind === 'NAME' && r.context === r.basis);
  if (!name || name.kind !== 'NAME') throw Error('Missing name excerpt');
  name.context += ' فَقِيلَ';
  const saved = sourcedReadings(extended).witnesses!.find(({ payload }) =>
    'reading' in payload && payload.reading.basis === name.basis)?.payload;
  if (!saved || !('reading' in saved) || !('spans' in saved)) throw Error('Missing saved excerpt');
  expect(saved.spans.map(s => s.passage.slice(s.start, s.end)).join('')).toBe(name.basis + name.context);
});

it('keeps the holder and transmitter of a place name tied to its own Itqan quotation', () => {
  const input = structuredClone(readings);
  const basis = 'أَخْرَجَ ابْنُ جَرِيرٍ عَنِ الشَّعْبِيِّ قَالَ كَانَتْ بَدْرٌ لِرَجُلٍ مِنْ جُهَيْنَةَ يُسَمَّى بَدْرًا فَسُمِّيَتْ بِهِ';
  const name = {
    kind: 'NAME' as const, entry: 64, alternative: 'badr', basis, context: basis, place: 'badr', name: 'بَدْرٌ',
    holder: 'الشَّعْبِيِّ', transmitter: 'ابْنُ جَرِيرٍ',
  };
  input.itqan.readings = [name];
  const graph = sourcedReadings(input);
  const fact = graph.entities.flatMap(e => e.facts).find(f => f.predicate === 'NAME' && f.value === name.name);
  expect(graph.witnesses!.find(w => w.id === fact?.evidence[0])?.payload).toMatchObject({ reading: name });
  for (const role of ['holder', 'transmitter'] as const) {
    input.itqan.readings = [{ ...name, [role]: 'الْوَاقِدِيُّ' }];
    expect(() => sourcedReadings(input)).toThrow(/Missing or ambiguous reading/);
  }
});
