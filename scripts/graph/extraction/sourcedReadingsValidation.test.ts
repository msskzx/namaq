import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { eventPassages } from './entry';
import { projectExcerpts } from './sourcedReadings';
import { readingEvidence } from './sourcedReadingsEvidence';
import { inputSchema } from './sourcedReadingsSchema';

function project(input:unknown) {
  return projectExcerpts(readingEvidence(input));
}

const readings = inputSchema.parse(JSON.parse(readFileSync('data/graph/readings/sourced-readings.json', 'utf8')));

it('rejects existing people and local groups substituted for the named participants', () => {
  const command = structuredClone(readings);
  const row = command.siyar.readings.find(r => r.kind === 'ACTION' && r.event === 'uhud');
  if (row?.kind !== 'ACTION') throw Error('Missing Uhud action');
  const leader = row.actions.find(a => a.kind === 'COMMANDED');
  if (!leader || !('target' in leader)) throw Error('Missing commander');
  const person = leader.source.key;
  leader.source.key = 'abu-salamah';
  expect(() => project(command)).toThrow(/person wording/);
  leader.source.key = person;
  leader.target.key = 'ansar-party';
  expect(() => project(command)).toThrow(/Unbound event actor/);

  const unrelated = structuredClone(readings);
  const pair = unrelated.siyar.readings.find(r => r.anchor === '4/76-p2' && r.kind === 'PACT_BROTHER');
  if (!pair || !('source' in pair)) throw Error('Missing pairing');
  pair.source = [person, leader.source.wording, row.anchor];
  expect(() => project(unrelated)).toThrow(/Unrelated name anchor/);

  const kinship = structuredClone(readings);
  const tie = kinship.siyar.readings.find(r => r.kind === 'KIN_OF');
  if (!tie || !('source' in tie)) throw Error('Missing kinship');
  tie.source[0] = 'abu-salamah';
  expect(() => project(kinship)).toThrow(/person wording/);
});

it('recovers each Itqan quote and its context from both the saved excerpt and the original entry', () => {
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  const entries = headedEntries(book);
  const printed = project(readings).witnesses!.flatMap(({ payload }) =>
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
  const saved = project(extended).witnesses!.find(({ payload }) =>
    'reading' in payload && payload.reading.basis === name.basis)?.payload;
  if (!saved || !('reading' in saved) || !('spans' in saved)) throw Error('Missing saved excerpt');
  expect(saved.spans.map(s => s.passage.slice(s.start, s.end)).join('')).toBe(name.basis + name.context);
});

const basis = 'أَخْرَجَ ابْنُ جَرِيرٍ عَنِ الشَّعْبِيِّ قَالَ كَانَتْ بَدْرٌ لِرَجُلٍ مِنْ جُهَيْنَةَ يُسَمَّى بَدْرًا فَسُمِّيَتْ بِهِ';
const badr = {
  kind: 'NAME' as const, entry: 64, alternative: 'badr', basis, context: basis, place: 'badr', name: 'بَدْرٌ',
  holder: 'الشَّعْبِيِّ', transmitter: 'ابْنُ جَرِيرٍ',
};

it('rejects a place name borrowed from an earlier paragraph in the same Itqan entry', () => {
  const input = structuredClone(readings);
  input.itqan.readings = [{ ...badr, context: 'بَكَّةُ اسْمٌ لِمَكَّةَ', name: 'بَكَّةُ' }];
  expect(() => project(input)).toThrow(/Missing printed name/);
});

it.each(['2/111', '1/375'])('rejects a real year heading outside the chapter of «وفيها» at %s', page => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r);
  if (!row || !('heading' in row)) throw Error('Missing year reading');
  const heading = eventPassages([page]).paragraphs.find(p => p.text.includes('من الهجرة'))!;
  input.siyar.pins[heading.anchor] = heading.hash;
  row.heading = heading.anchor;
  expect(() => project(input)).toThrow(/chapter/);
});

it('rejects context at the opening paragraph of the next year', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => 'heading' in r && r.heading === '2/5-p2');
  if (!row?.context) throw Error('Missing year-six context');
  const next = eventPassages(['2/61']).paragraphs[0];
  input.siyar.pins[next.anchor] = next.hash;
  row.context.push(next.anchor);
  expect(() => project(input)).toThrow(/chapter/);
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
  const facts = project(input).entities.flatMap(e => e.facts);
  expect(facts).toContainEqual(expect.objectContaining({ predicate: 'EVENT_DATE', value: 10 }));
  for (const heading of ['2/5-p2', '2/20-p2']) {
    row.heading = heading;
    expect(() => project(input)).toThrow(/chapter/);
  }
});

it('keeps a response with the pairing it immediately follows', () => {
  const input = structuredClone(readings);
  const pairs = input.siyar.readings.filter(r => r.kind === 'PACT_BROTHER' && r.response);
  for (const pair of pairs) {
    if (!('response' in pair)) throw Error('Missing response');
    const other = pairs.find(r => r !== pair)!;
    if (!('response' in other)) throw Error('Missing other response');
    const response = pair.response;
    pair.response = other.response;
    expect(() => project(input)).toThrow(/Unrelated response/);
    pair.response = response;
  }
});

it('rejects conflicting endpoints for one dispatch and an unrelated target for a dated event', () => {
  const input = structuredClone(readings);
  const dispatch = input.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === '2/14-p3');
  if (dispatch?.kind !== 'ACTION' || !('target' in dispatch.actions[0])) throw Error('Missing dispatch');
  const actors = input.siyar.eventActors[dispatch.event];
  actors['another-party'] = actors['ansar-party'];
  dispatch.actions[0].target.key = 'another-party';
  expect(() => project(input)).toThrow(/Conflicting occurrence/);
  const order = structuredClone(readings);
  const row = order.siyar.readings.find(r => 'later' in r && r.later === 'uhud');
  if (!row || !('later' in row)) throw Error('Missing event order');
  row.later = 'fihl';
  expect(() => project(order)).toThrow(/Unbound event target/);
});

it('keeps separate witnesses when one sentence orders two earlier events', () => {
  const row = readings.siyar.readings.find(r => 'earlier' in r);
  if (!row || !('earlier' in row)) throw Error('Missing event order');
  const siyar = { ...readings.siyar, readings: row.earlier.map(event => ({ ...row, earlier: [event] })) };
  const graph = project({ ...readings, siyar });
  const witnesses = new Map(graph.witnesses!.map(w => [w.id, w.payload]));
  const edges = graph.relations.filter(e => e.kind === 'BEFORE');
  expect(new Set(edges.map(edge => edge.evidence[0])).size).toBe(row.earlier.length);
  for (const edge of edges) {
    expect(witnesses.get(edge.evidence[0])).toMatchObject({ reading: { earlier: [JSON.parse(edge.source)[1]] } });
  }
});

it.each([
  ['3/103-p1', 'بعث عمر سعدا', 'SENT', 'PERSON', 'عمر', 'سعدا'],
  ['1/172-p3', 'مشركي قريش، بعثوا النضر بن الحارث', 'SENT', 'GROUP', 'مشركي قريش', 'النضر بن الحارث'],
  ['2/6-p1', 'فترامت الخيول إلى رسول الله -صلى الله عليه وسلم-: المقداد، وعباد بن بشر، وأسيد بن ظهير، وعكاشة بن محصن وغيرهم. فأمَّر عليهم سعد بن زيد', 'COMMANDED', 'PERSON', 'سعد بن زيد', 'المقداد، وعباد بن بشر، وأسيد بن ظهير، وعكاشة بن محصن وغيرهم'],
])('projects both named endpoints in %s', (anchor, basis, kind, sourceKind, sender, recipient) => {
  const page = eventPassages([anchor.split('-')[0]]).paragraphs.find(p => p.anchor === anchor)!;
  const targetKind = kind === 'SENT' ? 'PERSON' : 'GROUP';
  const source = { kind: sourceKind, scope: 'event', key: 'sender', wording: sender };
  const target = { kind: targetKind, scope: 'event', key: 'recipient', wording: recipient };
  const event = 'local-mission';
  const attribution = anchor === '1/172-p3' ? { route: 'يونس', holder: 'ابن إسحاق' } : {};
  const row = { kind: 'ACTION', event, name: basis, anchor, basis, ...attribution,
    actions: [{ kind, occurrence: 'mission', source, target }] };
  const siyar = { pins: { [anchor]: page.hash }, personNames: {}, eventNames: { [event]: [basis] },
    eventActors: { [event]: { sender: { kind: sourceKind, names: [sender] }, recipient: { kind: targetKind, names: [recipient] } } },
    readings: [row] };
  const graph = project({ ...readings, siyar });
  expect(graph.relations.find(r => r.kind === kind)).toMatchObject({
    source: expect.stringContaining('sender'), target: expect.stringContaining('recipient'),
  });
});

it('keeps separate participation readings from the same account retrievable', () => {
  const row = readings.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === '1/398-p1');
  if (row?.kind !== 'ACTION') throw Error('Missing participants');
  const siyar = { ...readings.siyar, readings: row.actions.map(action => ({ ...row, actions: [action] })) };
  const graph = project({ ...readings, siyar });
  const edges = graph.relations.filter(r => r.kind === 'PARTICIPATED_IN');
  expect(new Set(edges.map(edge => edge.evidence[0])).size).toBe(row.actions.length);
});

it('keeps each result of a battle linked to its own wording in a shared passage', () => {
  const passage = readings.siyar.readings.find(r => r.kind === 'BEFORE' && r.event === 'ajnadayn');
  if (!passage || !('targetName' in passage)) throw Error('Missing Ajnadayn account');
  const { anchor, basis, holder, event, name } = passage;
  const results = ['فهزمهم الله', 'ففاءت فئة إلى فحل'];
  const siyar = { ...readings.siyar, readings: results.map(wording =>
    ({ anchor, basis, holder, event, name, kind: 'OUTCOME', wording })) };
  const graph = project({ ...readings, siyar });
  const witnesses = new Map(graph.witnesses!.map(w => [w.id, w.payload]));
  const facts = graph.entities.flatMap(e => e.facts).filter(f => f.predicate === 'OUTCOME');
  expect(facts.map(f => f.value).sort()).toEqual(results.sort());
  for (const fact of facts) expect(witnesses.get(fact.evidence[0])).toMatchObject({ reading: { wording: fact.value } });
});

it('rejects changed source passages and detached evidence before review', () => {
  const input = structuredClone(readings);
  input.siyar.pins['4/76-p2'] = '0'.repeat(64);
  expect(() => project(input)).toThrow(/invalid event passage/);
  input.siyar.pins = readings.siyar.pins;
  input.siyar.readings[0].basis = 'missing quotation';
  expect(() => project(input)).toThrow(/Missing or ambiguous reading/);
});
