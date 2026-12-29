import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { roundTrip } from './roundTrip';
import { chronologyFor } from './timeReadings';
import { consequenceReadings, consequencesFor } from './consequenceReadings';

const event = (slug: string) => keyOf('EVENT', slug);

it('retains the precise reason for the collection order without assigning causality to the whole battle', async () => {
  const graph = await roundTrip(consequenceReadings());
  const order = event('local-order-to-collect-quran');
  expect(consequencesFor(graph, order)).toMatchObject({
    facts: [{
      fact: { predicate: 'CAUSE', value: 'استحر القتل بقراء القرآن يوم اليمامة' },
      source: { paragraphs: [{ anchor: '3/63-p2' }], name: 'أمر أبو بكر بكتابة القرآن زيد بن ثابت' },
    }],
    links: [],
  });
  expect(graph.relations.some(r => r.from === order || r.to === order)).toBe(false);
});

it('reads the outcome at Fihl separately from the sequence and rejects a change from BEFORE to CAUSED', async () => {
  const graph = await roundTrip(consequenceReadings());
  const fihl = event('fihl');
  const ajnadayn = event('ajnadayn');
  expect(consequencesFor(graph, fihl)).toMatchObject({
    facts: [{ fact: { predicate: 'OUTCOME', value: 'فنفاهم عن فحل' },
      source: { reading: { holder: 'عبد الله بن عمرو', anchor: '3/67-p4' } } }],
    links: [],
  });
  expect(chronologyFor(graph, fihl)).toMatchObject([{ direction: 'بعد', other: ajnadayn }]);
  const [order] = chronologyFor(graph, ajnadayn);
  expect(order.direction).toBe('قبل');
  order.edge.kind = 'CAUSED';
  expect(() => consequencesFor(graph, fihl)).toThrow('Mismatched causal link');
});

it('reads the explicit cause of departure for Mutah from both ends with its full report context', async () => {
  const graph = await roundTrip(consequenceReadings());
  const from = event('local-envoy-killing-and-response');
  const to = event('local-departure-for-mutah');
  const result = consequencesFor(graph, from);
  expect(result).toEqual(consequencesFor(graph, to));
  expect(result).toMatchObject({ facts: [], links: [{
    edge: { kind: 'CAUSED', from, to },
    source: {
      name: expect.stringContaining('فأمر به فضربت عنقه'),
      reading: { holder: 'عمر بن الحكم' },
      paragraphs: [{ anchor: '2/118-p5' }, { anchor: '2/119-p1' },
        { passage: expect.stringContaining('وكان ذلك سبب خروجهم إلى غزوة مؤتة') }],
    },
  }] });
  const [link] = result.links;
  const missing = { ...graph, entities: graph.entities.filter(e => e.id !== to) };
  expect(() => consequencesFor(missing, from)).toThrow('Mismatched causal link');
  link.edge.kind = 'BEFORE';
  expect(() => chronologyFor(graph, from)).toThrow('Mismatched chronology evidence');
  link.edge.kind = 'CAUSED';
  [link.edge.from, link.edge.to] = [to, from];
  expect(() => consequencesFor(graph, to)).toThrow('Mismatched causal link');
});

it('keeps descriptions and intended aims available for review without claiming cause or success', async () => {
  const graph = await roundTrip(consequenceReadings());
  for (const [slug, anchors] of [
    ['the-killing-of-abu-rafi', ['2/14-p3', '2/16-p2']],
    ['local-banu-lihyan', ['2/5-p3']],
  ] as const) {
    const id = event(slug);
    const entity = graph.entities.find(e => e.id === id)!;
    expect(entity.attestations.map(ref => graph.witnesses!.find(w => w.id === ref)!.payload))
      .toMatchObject(anchors.map(anchor => ({ reading: { anchor } })));
    expect(consequencesFor(graph, id)).toEqual({ facts: [], links: [] });
  }
});

it('rejects an outcome whose wording was replaced after extraction', async () => {
  const graph = await roundTrip(consequenceReadings());
  const fihl = event('fihl');
  const [outcome] = consequencesFor(graph, fihl).facts;
  outcome.fact.value = 'فهزمهم الله';
  expect(() => consequencesFor(graph, fihl)).toThrow('Mismatched consequence fact');
});
