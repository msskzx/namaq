import { z } from 'zod';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation } from '../../../src/lib/knowledge/types';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { verifiedPassages } from '../extraction/eventReadings';
import { eventPairSource } from './timeReadings';

const pins: Record<string, string> = {
  '2/118-p5': 'f072c3b2505999fc14af4f24126b827f55fadc6d6d155d7934f08616142bc277',
  '2/119-p1': '4612b5092c8bb2b53ec45dd6af6af2bc721a9bf77208c018e7eea87deab06d00',
  '2/119-p2': 'f9fcafb42c61ce6bf044a0e33591df57cd66458c78eeb9e4c0551722553f075a',
  '3/63-p2': 'b86e18c9d86127c14693f4893e4a50e5cd1bed2cb2c5943bc8b2fe16b35a32be',
  '3/67-p4': '1bd6730db9d124f86fe13be155c5c1d61a1ee8f2e32eb97b0ae9eb8d925f3b70',
  '2/14-p3': 'e1a2e44501bf47c516021b51e3e33c206a3637ee0734bd43aec3cab895a71c87',
  '2/16-p2': '3aa2796879329579f476a9051bb98cbff5259b194c2666d5c9830486ddb1cc1f',
  '2/5-p3': '540386516688899f6662f83f7e89420812f9eea9912734e9af76d7f874037de5',
  '2/12-p2': '58d0447f236d1dcec412e11cc1b504f6ddddee33e1c0c74ac7d1b47802bf51ba',
  '2/12-p3': '16ae97566e1a37bcb16a97746d248914fe634a2c3e872aea3a23c86e4aee3ef0',
};

type Reading = {
  event: string; name: string; anchor: string; context?: string[]; basis: string; holder?: string; route?: string;
} & (
  | { kind: 'CAUSE' | 'OUTCOME'; wording: string }
  | { kind: 'CAUSED' | 'BEFORE'; to: string; target: string }
  | { kind: 'description' | 'purpose' }
);

const readings: Reading[] = [
  {
    event: 'local-order-to-collect-quran', name: 'أمر أبو بكر بكتابة القرآن زيد بن ثابت', anchor: '3/63-p2',
    basis: 'لما استحر القتل بقراء القرآن يوم اليمامة أمر أبو بكر بكتابة القرآن زيد بن ثابت',
    kind: 'CAUSE', wording: 'استحر القتل بقراء القرآن يوم اليمامة',
  },
  {
    event: 'fihl', name: 'فحل', anchor: '3/67-p4', holder: 'عبد الله بن عمرو',
    basis: 'فسار إليهم عمرو في الجيش فنفاهم عن فحل', kind: 'OUTCOME', wording: 'فنفاهم عن فحل',
  },
  {
    event: 'ajnadayn', name: 'أجنادين', anchor: '3/67-p4', holder: 'عبد الله بن عمرو',
    basis: 'شهدنا أجنادين ونحن يومئذ عشرون ألفا، وعلينا عمرو بن العاص، فهزمهم الله، ففاءت فئة إلى فحل في خلافة عمر، فسار إليهم عمرو في الجيش فنفاهم عن فحل',
    kind: 'BEFORE', to: 'fihl', target: 'فحل',
  },
  {
    event: 'local-envoy-killing-and-response', name: 'فأمر به فضربت عنقه … وبلغ رسول الله صلى الله عليه وسلم الخبر، فاشتد عليه، وندب الناس فأسرعوا',
    anchor: '2/119-p2', context: ['2/118-p5', '2/119-p1'], holder: 'عمر بن الحكم',
    route: 'قال محمد بن سعد: أخبرنا محمد بن عمر، قال: حدثني ربيعة بن عثمان',
    basis: 'وبلغ رسول الله صلى الله عليه وسلم الخبر، فاشتد عليه، وندب الناس فأسرعوا. وكان ذلك سبب خروجهم إلى غزوة مؤتة',
    kind: 'CAUSED', to: 'local-departure-for-mutah', target: 'خروجهم إلى غزوة مؤتة',
  },
  {
    event: 'the-killing-of-abu-rafi', name: 'مقتل أبي رافع', anchor: '2/14-p3', context: ['2/12-p2'],
    holder: 'البراء', route: 'إسرائيل، عن أبي إسحاق', kind: 'description',
    basis: 'وكان أبو رافع يؤذي رسول الله -صلى الله عليه وسلم- ويعين عليه',
  },
  {
    event: 'the-killing-of-abu-rafi', name: 'مقتل أبي رافع', anchor: '2/16-p2', context: ['2/12-p2', '2/12-p3'],
    holder: 'عروة', route: 'ابن لهيعة: حدثنا أبو الأسود', kind: 'description',
    basis: 'كان سلام بن أبي الحُقيق قد أجلب في غطفان ومن حوله من مشركي العرب يدعوهم إلى قتال رسول الله -صلى الله عليه وسلم- ويجعل لهم الجعل العظيم',
  },
  {
    event: 'local-banu-lihyan', name: 'بني لحيان', anchor: '2/5-p3', holder: 'ابن إسحاق', route: 'البكائي',
    kind: 'purpose', basis: 'وأظهر أنه يريد الشام ليصيب من القوم غرة',
  },
];

export function consequenceReadings(): Graph {
  const entities = new Map<string, Entity>();
  const relations: Relation[] = [];
  const witnesses: NonNullable<Graph['witnesses']> = [];
  for (const row of readings) {
    const anchors = [...(row.context ?? []), row.anchor];
    const source = verifiedPassages(anchors.map(anchor => ({ anchor, hash: pins[anchor] })));
    const quote = source.paragraphs.at(-1)!.passage;
    const start = quote.indexOf(row.basis);
    if (start < 0 || start !== quote.lastIndexOf(row.basis) ||
        [...row.name.split(' … '), row.holder, row.route].some(word => word && !source.paragraphs.some(p => p.passage.includes(word)))) {
      throw Error('Unbound consequence reading ' + row.anchor);
    }
    const event = keyOf('EVENT', row.event);
    const id = keyOf('EVENT_READING', event, row.anchor, String(start));
    const ref = keyOf('canonical', id);
    const payload = { id, event, name: row.name, basis: row.basis, ...source, reading: row };
    witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
    function attest(id: string): Entity {
      const prior = entities.get(id);
      if (prior) {
        prior.attestations = [...prior.attestations, ref];
        return prior;
      }
      const entity: Entity = { id, kind: 'EVENT', attestations: [ref], facts: [] };
      entities.set(id, entity);
      return entity;
    }
    const subject = attest(event);
    if ('wording' in row) {
      if (!row.basis.includes(row.wording)) throw Error('Missing consequence wording');
      subject.facts.push({ id: keyOf('fact', event, row.kind, ref), predicate: row.kind, value: row.wording, evidence: [ref] });
    } else if ('to' in row) {
      const to = keyOf('EVENT', row.to);
      if (to === event || !row.basis.includes(row.target)) throw Error('Unbound event pair');
      attest(to);
      relations.push({ id: keyOf('edge', id, event, to), kind: row.kind, from: event, to, evidence: [ref], qualifiers: [] });
    }
  }
  return ordered({ schema: 1, projection: 'consequences', target: 'research',
    entities: [...entities.values()], relations, witnesses, evidence: [] });
}

const assertion = z.discriminatedUnion('kind', [
  z.object({ kind: z.enum(['CAUSE', 'OUTCOME']), event: z.string(), wording: z.string() }),
  z.object({ kind: z.literal('CAUSED'), event: z.string(), to: z.string() }),
]);

export function consequencesFor(graph: Graph, event: string) {
  const sources = new Map(graph.witnesses?.map(w => [w.id, w]));
  const entity = graph.entities.find(e => e.kind === 'EVENT' && e.id === event);
  function source(ref: string) {
    const witness = sources.get(ref);
    if (!witness || !entity?.attestations.includes(ref) || digest(canonical(witness.payload)) !== witness.hash ||
        !('reading' in witness.payload) || !('event' in witness.payload)) throw Error('Missing consequence evidence');
    return witness.payload;
  }
  const facts = (entity?.facts ?? []).filter(f => f.predicate === 'CAUSE' || f.predicate === 'OUTCOME').map(fact => {
    const ref = fact.evidence[0];
    const payload = source(ref);
    const row = assertion.safeParse(payload.reading).data;
    if (!row || !('wording' in row) || payload.event !== event || keyOf('EVENT', row.event) !== event || row.kind !== fact.predicate ||
        row.wording !== fact.value || fact.evidence.length !== 1 || fact.id !== keyOf('fact', event, row.kind, ref)) {
      throw Error('Mismatched consequence fact');
    }
    return { fact, source: payload };
  });
  const links = graph.relations.filter(r => r.kind === 'CAUSED' && (r.from === event || r.to === event)).map(edge => {
    const payload = eventPairSource(graph, edge);
    if (!payload) throw Error('Mismatched causal link');
    const row = assertion.safeParse(payload.reading).data;
    if (row?.kind !== 'CAUSED' || edge.evidence.length !== 1 || payload.event !== edge.from ||
        keyOf('EVENT', row.event) !== edge.from || keyOf('EVENT', row.to) !== edge.to || edge.id !== keyOf('edge', payload.id, edge.from, edge.to)) {
      throw Error('Mismatched causal link');
    }
    return { edge, source: payload };
  });
  return { facts, links };
}
