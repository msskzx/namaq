import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { digest } from '../assembly/records';
import { eventPassages } from './entry';
import { sourcedReadings } from './sourcedReadings';
import { inputSchema } from './sourcedReadingsSchema';

const readings = inputSchema.parse(JSON.parse(readFileSync('data/graph/readings/sourced-readings.json', 'utf8')));

it('rejects existing people and local groups substituted for the named participants', () => {
  const command = structuredClone(readings);
  const row = command.siyar.readings.find(r => r.kind === 'ACTION' && r.event === 'uhud');
  if (row?.kind !== 'ACTION') throw Error('Missing Uhud action');
  const leader = row.actions.find(a => a.kind === 'COMMANDED');
  if (!leader || !('target' in leader)) throw Error('Missing commander');
  const person = leader.source.key;
  leader.source.key = 'abu-salamah';
  expect(() => sourcedReadings(command)).toThrow(/person wording/);
  leader.source.key = person;
  leader.target.key = 'ansar-party';
  expect(() => sourcedReadings(command)).toThrow(/Unbound event actor/);

  const unrelated = structuredClone(readings);
  const pair = unrelated.siyar.readings.find(r => r.anchor === '4/76-p2' && r.kind === 'PACT_BROTHER');
  if (!pair || !('source' in pair)) throw Error('Missing pairing');
  pair.source = [person, leader.source.wording, row.anchor];
  expect(() => sourcedReadings(unrelated)).toThrow(/Unrelated name anchor/);

  const kinship = structuredClone(readings);
  const tie = kinship.siyar.readings.find(r => r.kind === 'KIN_OF');
  if (!tie || !('source' in tie)) throw Error('Missing kinship');
  tie.source[0] = 'abu-salamah';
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

const basis = 'أَخْرَجَ ابْنُ جَرِيرٍ عَنِ الشَّعْبِيِّ قَالَ كَانَتْ بَدْرٌ لِرَجُلٍ مِنْ جُهَيْنَةَ يُسَمَّى بَدْرًا فَسُمِّيَتْ بِهِ';
const badr = {
  kind: 'NAME' as const, entry: 64, alternative: 'badr', basis, context: basis, place: 'badr', name: 'بَدْرٌ',
  holder: 'الشَّعْبِيِّ', transmitter: 'ابْنُ جَرِيرٍ',
};

it('rejects a place name borrowed from an earlier paragraph in the same Itqan entry', () => {
  const input = structuredClone(readings);
  input.itqan.readings = [{ ...badr, context: 'بَكَّةُ اسْمٌ لِمَكَّةَ', name: 'بَكَّةُ' }];
  expect(() => sourcedReadings(input)).toThrow(/Missing printed name/);
});

it('distinguishes the holder from an intermediate transmitter even when their names overlap', () => {
  const input = structuredClone(readings);
  const entry = 10;
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  input.itqan.pins[entry] = digest(headedEntries(book)[entry].text);
  const quote = 'وَأَخْرَجَ مُسْلِمٌ عَنِ ابْنِ عُمَرَ عَنْ عُمَرَ قَالَ وَافَقْتُ رَبِّي فِي ثَلَاثٍ فِي الحجاب وفي أساري بَدْرٍ وَفِي مَقَامِ إِبْرَاهِيمَ.';
  const name = { ...badr, entry, basis: quote, context: quote, name: 'بَدْرٍ', transmitter: 'مُسْلِمٌ', holder: 'عُمَرَ' };
  input.itqan.readings = [name];
  expect(() => sourcedReadings(input)).not.toThrow();
  for (const holder of ['ابْنِ عُمَرَ', 'عُمَر', 'ابْنِ عُمَرَ عَنْ عُمَرَ']) {
    name.holder = holder;
    expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
  }
});

it('requires al-Dahhak as holder when the Badr report omits its transmitter', () => {
  const input = structuredClone(readings);
  const quote = 'وَأَخْرَجَ عَنِ الضَّحَّاكِ قَالَ: بَدْرٌ مَا بَيْنَ مكة والمدينة.';
  const name = { ...badr, basis: quote, context: quote, holder: 'الضَّحَّاكِ', transmitter: undefined };
  input.itqan.readings = [name];
  expect(() => sourcedReadings(input)).not.toThrow();
  const cropped = quote.slice(quote.indexOf(name.name));
  for (const change of [{ holder: undefined }, { transmitter: name.holder },
    { basis: cropped, holder: undefined }, { basis: cropped, context: cropped, holder: undefined }]) {
    input.itqan.readings = [{ ...name, ...change }];
    expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
  }
});

it('keeps the holder and transmitter of a place name tied to its own Itqan quotation', () => {
  const input = structuredClone(readings);
  input.itqan.readings = [badr];
  const graph = sourcedReadings(input);
  const fact = graph.entities.flatMap(e => e.facts).find(f => f.predicate === 'NAME' && f.value === badr.name);
  expect(graph.witnesses!.find(w => w.id === fact?.evidence[0])?.payload).toMatchObject({ reading: badr });
  for (const change of [{ holder: undefined }, { transmitter: undefined },
    { holder: 'الْوَاقِدِيُّ' }, { transmitter: 'الْوَاقِدِيُّ' },
    { holder: badr.transmitter, transmitter: badr.holder }]) {
    input.itqan.readings = [{ ...badr, ...change }];
    expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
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

it('keeps each speaker with their own opinion in a shared paragraph', () => {
  const input = structuredClone(readings);
  const claims = input.siyar.readings.filter(r => r.anchor === '1/454-p6');
  for (const claim of claims) {
    const holder = claim.holder;
    claim.holder = claims.find(r => r !== claim)!.holder;
    expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
    expect(() => sourcedReadings({ ...input, siyar: { ...input.siyar, readings: [claim] } })).toThrow(/Unbound reading context/);
    claim.holder = holder;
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
    expect(() => sourcedReadings(input)).toThrow(/Unrelated response/);
    pair.response = response;
  }
});

it('checks the nearest speaker even when only the event wording was selected', () => {
  const claim = readings.siyar.readings.find(r => r.anchor === '1/454-p6' && r.holder === 'غير واحد')!;
  const isolated = { ...claim, basis: 'كانت بعد أحد، وبعد بئر معونة', holder: 'الزهري' };
  const input = { ...readings, siyar: { ...readings.siyar, readings: [isolated] } };
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  isolated.context = [...isolated.context ?? [], '2/246-p4'];
  isolated.holder = 'جابر';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  isolated.holder = 'غير واحد';
  expect(() => sourcedReadings(input)).not.toThrow();
});

it('distinguishes the transmitter from the holder and a denial from a doubt', () => {
  const input = structuredClone(readings);
  const stay = input.siyar.readings.find(r => r.anchor === '2/246-p3')!;
  const { route, holder } = stay;
  Object.assign(stay, { route: holder, holder: route });
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  Object.assign(stay, { route, holder });
  const claim = input.siyar.readings.find(r => r.anchor === '4/213-p5')!;
  if (!('response' in claim) || !claim.response) throw Error('Missing response');
  claim.response.stance = 'doubt';
  expect(() => sourcedReadings(input)).toThrow(/Unbound critic/);
});

it('does not substitute a participant or the author for a named source', () => {
  for (const [anchor, holder] of [['3/67-p4', 'عمرو بن العاص'], ['2/246-p3', 'الذهبي']]) {
    const claim = readings.siyar.readings.find(r => r.anchor === anchor)!;
    const siyar = { ...readings.siyar, readings: [{ ...claim, holder, route: undefined }] };
    expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound reading context/);
  }
});

it('requires one opinion per selection even if both statements are in the same paragraph', () => {
  const input = structuredClone(readings);
  const claim = input.siyar.readings.find(r => r.anchor === '1/454-p6' && r.holder === 'الزهري')!;
  claim.basis += ' وقال غير واحد: كانت بعد أحد، وبعد بئر معونة';
  claim.holder = 'غير واحد';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
});

it('reads punctuation with criticism and rejects an incomplete verdict', () => {
  const input = structuredClone(readings);
  const claim = input.siyar.readings.find(r => r.anchor === '4/76-p2')!;
  const other = input.siyar.readings.find(r => r.anchor === '4/213-p5')!;
  if (!('response' in claim) || !claim.response || !('response' in other) || !other.response) throw Error('Missing response');
  claim.response.wording += '.';
  other.response.wording += '،';
  expect(() => sourcedReadings(input)).not.toThrow();
  Object.assign(claim.response, { wording: 'كَذَا', holder: 'كذا', stance: 'denial' });
  expect(() => sourcedReadings(input)).toThrow(/Unbound critic/);
});

it('keeps the final holder of each Tabuk stay even when another account is in context', () => {
  const input = structuredClone(readings);
  const stay = input.siyar.readings.find(r => r.anchor === '2/246-p3')!;
  const other = input.siyar.readings.find(r => r.anchor === '2/246-p4')!;
  Object.assign(other, { route: 'يحيى بن أبي كثير', holder: 'محمد بن عبد الرحمن بن ثوبان' });
  input.siyar.readings = [other];
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  input.siyar.readings = [stay];
  delete stay.route;
  stay.holder = 'موسى بن عقبة';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  stay.context = [other.anchor];
  stay.holder = 'جابر';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
});

it('keeps the person named in an alliance out of the transmission route', () => {
  const input = structuredClone(readings);
  const claim = input.siyar.readings.find(r => r.anchor === '1/346-p3')!;
  claim.route = 'حمزة';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
});

it('rejects a transmission route borrowed from a different report without a holder', () => {
  for (const [anchor, context, route] of [
    ['2/246-p3', '2/246-p4', 'يحيى بن أبي كثير'],
    ['1/346-p3', '2/246-p4', 'جابر'],
    ['1/346-p3', '1/100-p2', 'ابن إسحاق'],
  ]) {
    const claim = readings.siyar.readings.find(r => r.anchor === anchor)!;
    const siyar = { ...readings.siyar, readings: [{ ...claim, route, holder: undefined, context: [context] }] };
    expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound reading context/);
  }
});

it('rejects truncated names in attributions', () => {
  const input = structuredClone(readings);
  const outcome = input.siyar.readings.find(r => r.kind === 'OUTCOME' && r.anchor === '3/67-p4')!;
  outcome.holder = 'عبد الله بن عمر';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  outcome.holder = 'عبد الله بن عمرو';
  const stay = input.siyar.readings.find(r => r.route === 'موسى بن عقبة' && r.kind === 'DURATION')!;
  stay.route = 'موسى بن عقب';
  expect(() => sourcedReadings(input)).toThrow(/Unbound reading context/);
  stay.route = 'موسى بن عقبة';
  const pair = input.siyar.readings.find(r => r.anchor === '4/213-p5')!;
  if (!('response' in pair) || !pair.response) throw Error('Missing response');
  pair.response.holder = 'الواقد';
  expect(() => sourcedReadings(input)).toThrow(/Unbound critic/);
  const original = pair.response.wording;
  pair.response.wording = original.slice(0, original.lastIndexOf('د') + 1);
  expect(() => sourcedReadings(input)).toThrow(/Unbound critic/);
  pair.response.wording = original;
  pair.response.holder = 'الذهبي';
  expect(() => sourcedReadings(input)).toThrow(/Unbound critic/);
  pair.response.holder = 'الواقدي';
  const halves = input.itqan.readings.find(r => r.transmitter)!;
  halves.transmitter = halves.transmitter!.slice(0, -3);
  expect(() => sourcedReadings(input)).toThrow(/Missing or ambiguous reading/);
});

it('rejects changed source text and a holder absent from the source', () => {
  const input = structuredClone(readings);
  input.siyar.pins['4/76-p2'] = '0'.repeat(64);
  expect(() => sourcedReadings(input)).toThrow(/invalid event passage/);
  input.siyar.pins = readings.siyar.pins;
  input.siyar.readings.find(r => r.anchor === '4/76-p2')!.holder = 'فلان';
  expect(() => sourcedReadings(input)).toThrow(/Unbound/);
});

it('rejects conflicting endpoints for one dispatch and an unrelated target for a dated event', () => {
  const input = structuredClone(readings);
  const dispatch = input.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === '2/14-p3');
  if (dispatch?.kind !== 'ACTION' || !('target' in dispatch.actions[0])) throw Error('Missing dispatch');
  const actors = input.siyar.eventActors[dispatch.event];
  actors['another-party'] = actors['ansar-party'];
  dispatch.actions[0].target.key = 'another-party';
  expect(() => sourcedReadings(input)).toThrow(/Conflicting occurrence/);
  const order = structuredClone(readings);
  const row = order.siyar.readings.find(r => 'later' in r && r.later === 'uhud');
  if (!row || !('later' in row)) throw Error('Missing event order');
  row.later = 'fihl';
  expect(() => sourcedReadings(order)).toThrow(/Unbound event target/);
});

it('keeps each half with its place and rejects a missing half', () => {
  const input = structuredClone(readings);
  const row = input.itqan.readings.find(r => r.kind === 'REVEALED_AT' && r.extent === 'halves');
  if (row?.kind !== 'REVEALED_AT') throw Error('Missing halves');
  const [first, second] = row.parts;
  const original = second[0];
  second[0] = 'local-badr';
  expect(() => sourcedReadings(input)).toThrow(/Unbound place/);
  [first[0], second[0]] = [original, first[0]];
  expect(() => sourcedReadings(input)).toThrow(/Unbound place/);
  row.parts = [second];
  expect(() => sourcedReadings(input)).toThrow(/parts/);
});

it('distinguishes the nurse from each child in the same list', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => r.kind === 'NURSED');
  if (row?.kind !== 'NURSED') throw Error('Missing nurse');
  [row.source, row.target] = [row.target, row.source];
  expect(() => sourcedReadings(input)).toThrow(/Unbound nursing roles/);
});

it('requires the holder named by each Fatiha opinion and rejects a transmitter in that role', () => {
  const input = structuredClone(readings);
  for (const row of readings.itqan.readings.filter(r => r.holder)) {
    for (const change of [{ holder: undefined }, { holder: undefined, transmitter: row.holder },
      { transmitter: row.holder }, { holder: row.kind === 'MAKKI_MADANI' ? row.wording : row.basis }]) {
      input.itqan.readings = [{ ...row, ...change }];
      expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
    }
  }
});

it('keeps the transmitter after حكاه and leaves the holder unnamed', () => {
  const input = structuredClone(readings);
  const halves = input.itqan.readings.find(r => r.kind === 'REVEALED_AT' && r.extent === 'halves')!;
  for (const change of [{ holder: halves.transmitter, transmitter: undefined }, { holder: 'حكاه' },
    { transmitter: undefined }]) {
    input.itqan.readings = [{ ...halves, ...change }];
    expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
  }
});

it('rejects a Fatiha opinion cropped to omit the holder or transmitter', () => {
  const input = structuredClone(readings);
  for (const row of readings.itqan.readings) {
    if (!('surah' in row)) continue;
    const basis = row.transmitter ? row.basis.split(' حكاه')[0] :
      row.holder === 'الْأَكْثَرُونَ' ? 'عَلَى أَنَّهَا مَكِّيَّةٌ بَلْ وَرَدَ' :
      row.basis.slice(row.basis.indexOf(row.holder!) + row.holder!.length + 1);
    input.itqan.readings = [{ ...row, basis, holder: undefined, transmitter: undefined }];
    expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
  }
});

it('keeps the majority classification separate from Mujahid’s later opinion', () => {
  const input = structuredClone(readings);
  const [majority, mujahid] = input.itqan.readings.filter(row => row.kind === 'MAKKI_MADANI');
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  const text = headedEntries(book)[majority.entry].text;
  majority.basis = text.slice(text.indexOf(majority.basis), text.indexOf(mujahid.basis) + mujahid.basis.length);
  majority.wording = mujahid.wording;
  expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
});

it('keeps unattributed Bakkah definitions anonymous', () => {
  const input = structuredClone(readings);
  const name = input.itqan.readings.find(r => r.kind === 'NAME' && r.context === r.basis)!;
  for (const role of ['holder', 'transmitter']) {
    input.itqan.readings = [{ ...name, [role]: name.basis }];
    expect(() => sourcedReadings(input)).toThrow(/Unbound attribution/);
  }
});

it('rejects an attribution in place of a Makki or Madani classification', () => {
  const input = structuredClone(readings);
  const row = input.itqan.readings.find(r => r.kind === 'MAKKI_MADANI');
  if (row?.kind !== 'MAKKI_MADANI') throw Error('Missing classification');
  row.wording = row.holder!;
  expect(() => sourcedReadings(input)).toThrow(/Invalid classification/);
});

it('keeps Bakkah tied to the place named in each reading', () => {
  const input = structuredClone(readings);
  const row = input.itqan.readings.find(r => r.kind === 'NAME' && r.place === 'local-mosque');
  if (row?.kind !== 'NAME') throw Error('Missing mosque');
  for (const place of ['local-house', 'makkah']) {
    row.place = place;
    expect(() => sourcedReadings(input)).toThrow(/Unbound place/);
  }
});

it.each([
  ['1/397-p5', 'عبد الله'],
  ['1/397-p5', 'جبير'],
  ['1/397-p5', 'خمسين'],
  ['2/14-p3', 'عبد الله'],
])('requires the complete printed commander at %s instead of %s', (anchor, wording) => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === anchor);
  if (row?.kind !== 'ACTION') throw Error('Missing action');
  const command = row.actions.find(a => a.kind === 'COMMANDED');
  if (!command) throw Error('Missing command');
  input.siyar.eventActors[row.event].fragment = { kind: 'PERSON', names: [wording] };
  command.source = { scope: 'event', key: 'fragment', kind: 'PERSON', wording };
  expect(() => sourcedReadings(input)).toThrow(/Unbound command/);
  if (wording === 'عبد الله') {
    row.basis = row.basis.slice(0, row.basis.indexOf(wording) + wording.length);
    expect(() => sourcedReadings(input)).toThrow(/Unbound command/);
  }
});

it('distinguishes the sender from the commander in the same account', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === '2/14-p3');
  if (row?.kind !== 'ACTION') throw Error('Missing dispatch');
  input.siyar.readings = [row];
  const sent = row.actions.find(a => a.kind === 'SENT');
  const command = row.actions.find(a => a.kind === 'COMMANDED');
  if (!sent || !command || !('target' in command)) throw Error('Missing command');
  const leader = command.source;
  command.source = sent.source;
  expect(() => sourcedReadings(input)).toThrow(/Unbound command/);
  command.source = command.target;
  command.target = leader;
  expect(() => sourcedReadings(input)).toThrow(/Unbound command/);
  row.actions = [{ ...sent, source: leader }];
  expect(() => sourcedReadings(input)).toThrow(/Unbound dispatch/);
});

it('binds an implicit dispatch to the earlier subject rather than a person mentioned in passing', () => {
  const input = structuredClone(readings);
  const row = input.siyar.readings.find(r => r.kind === 'ACTION' && r.event === 'local-banu-lihyan');
  if (row?.kind !== 'ACTION') throw Error('Missing dispatch');
  input.siyar.readings = [row];
  const sender = row.actions[0].source.wording;
  input.siyar.eventActors[row.event].party = { kind: 'GROUP', names: [sender] };
  row.actions[0].source = { scope: 'event', key: 'party', kind: 'GROUP', wording: sender };
  expect(() => sourcedReadings(input)).toThrow(/Unbound dispatch/);
  const wording = 'خبيب بن عدي';
  input.siyar.eventActors[row.event].khubayb = { kind: 'PERSON', names: [wording] };
  row.actions[0].source = { scope: 'event', key: 'khubayb', kind: 'PERSON', wording };
  expect(() => sourcedReadings(input)).toThrow(/Unbound dispatch/);
});

it('recovers the beginning of a chain when the selection starts midway through it', () => {
  const row = readings.siyar.readings.find(r => r.anchor === '2/14-p3' && r.kind === 'ACTION')!;
  for (const cue of ['عن أبي إسحاق', 'عن البراء']) {
    const basis = row.basis.slice(row.basis.indexOf(cue));
    const siyar = { ...readings.siyar, readings: [{ ...row, basis, route: undefined }] };
    expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound reading context/);
  }
});

it('requires the complete transmission route and holder for each narrated account', () => {
  const accounts = readings.siyar.readings.filter(r => r.route && r.holder);
  expect(accounts.length).toBeGreaterThan(0);
  for (const row of accounts) {
    const routes = row.route!.split(/، عن |: حدثنا /u);
    const changes = [{ holder: undefined }, { route: undefined }, { holder: undefined, route: undefined }];
    for (const change of [...changes, ...routes.filter(route => route !== row.route).map(route => ({ route }))]) {
      const siyar = { ...readings.siyar, readings: [{ ...row, ...change }] };
      expect(() => sourcedReadings({ ...readings, siyar }), row.anchor + ' ' + row.kind).toThrow(/Unbound reading context/);
    }
  }
});

it('keeps the full dispatched party separate from the destination in either word order', () => {
  for (const anchor of ['2/14-p2', '2/14-p3', '2/5-p3']) {
    const input = structuredClone(readings);
    const row = input.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === anchor);
    if (row?.kind !== 'ACTION') throw Error('Missing dispatch');
    input.siyar.readings = [row];
    const sent = row.actions.find(a => a.kind === 'SENT');
    if (!sent || !('target' in sent)) throw Error('Missing party');
    const phrases = [sent.target.wording.split(' ')[0], sent.target.wording.split(' ').at(-1)!];
    if (row.basis.includes('إلى أبي رافع')) phrases.push('أبي رافع');
    if (row.basis.includes('يعني ابن عتيك')) phrases.push('عبد الله -يعني ابن عتيك');
    for (const wording of phrases) {
      const kind = wording === 'أبي رافع' ? 'PERSON' : 'GROUP';
      input.siyar.eventActors[row.event].replacement = { kind, names: [wording] };
      sent.target = { scope: 'event', key: 'replacement', kind, wording };
      expect(() => sourcedReadings(input), anchor + ' ' + wording).toThrow(/Unbound dispatch/);
    }
  }
});

it('requires the preceding chain even if the reading omits both context and attribution', () => {
  for (const anchor of ['4/76-p2', '1/346-p3', '1/106-p2']) {
    const row = readings.siyar.readings.find(r => r.anchor === anchor)!;
    const context = anchor === '1/106-p2' ? ['1/106-p1'] : undefined;
    const siyar = { ...readings.siyar, readings: [{ ...row, context, holder: undefined, route: undefined }] };
    expect(() => sourcedReadings({ ...readings, siyar }), anchor).toThrow(/Unbound reading context/);
  }
});

it.each([
  ['MAWLA_OF', 'PACT_BROTHER'],
  ['DURATION', 'CAUSE'],
  ['DURATION', 'OUTCOME'],
  ['DURATION', 'EVENT_DATE'],
  ['BEFORE', 'CAUSED'],
  ['CAUSED', 'BEFORE'],
  ['CAUSE', 'DURATION'],
  ['CAUSE', 'EVENT_DATE'],
  ['OUTCOME', 'EVENT_DATE'],
  ['EVENT_DATE', 'OUTCOME'],
])('rejects relabeling %s as %s without changing the passage', (kind, replacement) => {
  const row = readings.siyar.readings.find(r => r.kind === kind && (kind !== 'BEFORE' || 'targetName' in r))!;
  const siyar = { ...readings.siyar, readings: [{ ...row, kind: replacement }] };
  expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound predicate/);
});

it('keeps separate witnesses when one sentence orders two earlier events', () => {
  const row = readings.siyar.readings.find(r => 'earlier' in r);
  if (!row || !('earlier' in row)) throw Error('Missing event order');
  const siyar = { ...readings.siyar, readings: row.earlier.map(event => ({ ...row, earlier: [event] })) };
  const graph = sourcedReadings({ ...readings, siyar });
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
])('binds both printed roles in %s', (anchor, basis, kind, sourceKind, sender, recipient) => {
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
  const graph = sourcedReadings({ ...readings, siyar });
  expect(graph.relations.find(r => r.kind === kind)).toMatchObject({
    source: expect.stringContaining('sender'), target: expect.stringContaining('recipient'),
  });
  row.actions = [{ kind, occurrence: 'mission', source: target, target: source }];
  expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound dispatch|Unbound command/);
});

it('keeps separate participation readings from the same account retrievable', () => {
  const row = readings.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === '1/398-p1');
  if (row?.kind !== 'ACTION') throw Error('Missing participants');
  const siyar = { ...readings.siyar, readings: row.actions.map(action => ({ ...row, actions: [action] })) };
  const graph = sourcedReadings({ ...readings, siyar });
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
  const graph = sourcedReadings({ ...readings, siyar });
  const witnesses = new Map(graph.witnesses!.map(w => [w.id, w.payload]));
  const facts = graph.entities.flatMap(e => e.facts).filter(f => f.predicate === 'OUTCOME');
  expect(facts.map(f => f.value).sort()).toEqual(results.sort());
  for (const fact of facts) expect(witnesses.get(fact.evidence[0])).toMatchObject({ reading: { wording: fact.value } });
});

it('binds the direction of the order to the named event following the preposition', () => {
  const row = readings.siyar.readings.find(r => 'later' in r && r.later === 'uhud');
  if (!row || !('later' in row)) throw Error('Missing chronology');
  const { later, ...reading } = row;
  const siyar = { ...readings.siyar, readings: [{ ...reading, earlier: [later] }] };
  expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound predicate/);
});

it.each([
  ['1/33-p4', 'خمس وعشرين سنة'],
  ['1/65-p2', 'خمس عشرة سنة'],
])('keeps the date offset in %s out of the duration of construction', (anchor, wording) => {
  const row = readings.siyar.readings.find(r => r.anchor === anchor);
  if (!row || !('event' in row)) throw Error('Missing construction account');
  const { event, name, basis, holder } = row;
  const siyar = { ...readings.siyar, readings: [{ event, name, anchor, basis, holder, route: row.route, kind: 'DURATION', wording }] };
  expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound predicate/);
});

it('does not split the party sent into a sender and a recipient', () => {
  const row = readings.siyar.readings.find(r => r.kind === 'ACTION' && r.anchor === '2/5-p3');
  if (row?.kind !== 'ACTION') throw Error('Missing dispatch');
  const actors = { riders: { kind: 'GROUP', names: ['فارسين'] }, party: { kind: 'GROUP', names: ['من أصحابه'] } };
  const action = { kind: 'SENT', occurrence: 'dispatch',
    source: { kind: 'GROUP', scope: 'event', key: 'riders', wording: 'فارسين' },
    target: { kind: 'GROUP', scope: 'event', key: 'party', wording: 'من أصحابه' } };
  const siyar = { ...readings.siyar, eventActors: { [row.event]: actors }, readings: [{ ...row, actions: [action] }] };
  expect(() => sourcedReadings({ ...readings, siyar })).toThrow(/Unbound dispatch/);
});
