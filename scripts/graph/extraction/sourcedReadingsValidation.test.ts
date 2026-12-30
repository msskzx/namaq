import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { eventPassages } from './entry';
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

it.each(['2/111', '1/375'])('rejects a real year heading outside the chapter of «وفيها» at %s', page => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r);
  if (!row || !('heading' in row)) throw Error('Missing year reading');
  const heading = eventPassages([page]).paragraphs.find(p => p.text.includes('من الهجرة'))!;
  input.siyar.pins[heading.anchor] = heading.hash;
  row.heading = heading.anchor;
  expect(() => sourcedReadings(input)).toThrow(/chapter/);
});

it('rejects context at the opening paragraph of the next year', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r && r.heading === '2/5-p2');
  if (!row?.context) throw Error('Missing year-six context');
  const next = eventPassages(['2/61']).paragraphs[0];
  input.siyar.pins[next.anchor] = next.hash;
  row.context.push(next.anchor);
  expect(() => sourcedReadings(input)).toThrow(/chapter/);
});

it('reads year ten directly from the printed heading and rejects an earlier chapter or a narrative date', () => {
  const input = structuredClone(readings);
  const { paragraphs } = eventPassages(['2/5', '2/20', '2/269', '2/288']);
  for (const p of paragraphs) input.siyar.pins[p.anchor] = p.hash;
  const event = 'local-death-of-buran';
  const name = 'بوران بنت كسرى';
  const anchor = '2/288-p5';
  const basis = paragraphs.find(p => p.anchor === anchor)!.text;
  input.siyar.eventNames[event] = [name];
  const row = {
    kind: 'EVENT_DATE' as const, event, name, anchor, basis, heading: '2/269-p1', calendar: 'AH' as const,
    context: [anchor], attribution: 'قاله أبو عبيدة',
  };
  input.siyar.readings = [row];
  const facts = sourcedReadings(input).entities.flatMap(e => e.facts);
  expect(facts).toContainEqual(expect.objectContaining({ predicate: 'EVENT_DATE', value: 10 }));
  row.attribution = 'قاله أبو عبيد';
  expect(() => sourcedReadings(input)).toThrow(/date context/);
  row.attribution = 'قاله أبو عبيدة';
  for (const heading of ['2/5-p2', '2/20-p2']) {
    row.heading = heading;
    expect(() => sourcedReadings(input)).toThrow(/chapter/);
  }
});

it('does not attribute an expedition to an unrelated report in the same year', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r);
  if (!row || !('heading' in row)) throw Error('Missing year reading');
  const other = eventPassages(['2/5']).paragraphs.find(p => p.anchor === '2/5-p3')!;
  input.siyar.pins[other.anchor] = other.hash;
  row.holder = 'ابن إسحاق';
  row.context = [other.anchor];
  row.attribution = 'قال البكائي، عن ابن إسحاق';
  expect(() => sourcedReadings(input)).toThrow(/date context/);
});

it('ends a list attribution when the narrative resumes even within the same year', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r);
  if (!row || !('heading' in row)) throw Error('Missing year reading');
  const later = eventPassages(['2/59']).paragraphs.find(p => p.anchor === '2/59-p7')!;
  input.siyar.pins[later.anchor] = later.hash;
  row.event = 'local-hisham-death';
  row.name = 'قتل هشام بن صبابة';
  input.siyar.eventNames[row.event] = [row.name];
  row.anchor = later.anchor;
  row.basis = later.text;
  expect(() => sourcedReadings(input)).toThrow(/date context/);
});

it('keeps an expedition distinct from actors named in adjacent entries under the same heading', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r);
  if (!row || !('heading' in row)) throw Error('Missing year reading');
  const previous = eventPassages(['2/20']).paragraphs.find(p => p.anchor === '2/20-p4')!;
  input.siyar.pins[previous.anchor] = previous.hash;
  const original = structuredClone(row);
  Object.assign(row, { context: [previous.anchor], attribution: 'سرية أبي عبيدة', holder: 'أبي عبيدة' });
  expect(() => sourcedReadings(input)).toThrow(/date context/);
  Object.assign(row, original, { name: 'عُكاشة بن محصن', event: 'local-other' });
  input.siyar.eventNames[row.event] = [row.name];
  expect(() => sourcedReadings(input)).toThrow(/date context/);
});
