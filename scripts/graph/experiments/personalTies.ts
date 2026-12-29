import { z } from 'zod';
import { loadStorePage } from '../../../src/lib/history/sourceStore';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation, Some } from '../../../src/lib/knowledge/types';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { verifiedPassages } from '../extraction/eventReadings';
import { resolveMention, work } from '../extraction/people';

const pins: Record<string, string> = {
  '1/344-p3': '30a4b1ed4b6ddefe5013c950802277c5b569fe64e1eaf4b93581a96d4ef05847',
  '1/105-p3': 'd322c86b4b33ad13f992c5b81b5c022c2be71d58a25e8c9f7ef32ca232982d0d',
  '1/105-p4': 'e1cdf9fb6f131777fd3ed71a01fa6396ee298df532a869b984c7ffff04d1f206',
  '1/446-p8': 'a7a2bfdae0a2883cc652a0c9df0afedec9deed2b796a15023ee38b56f5f8f5f0',
  '1/100-p2': 'acec73aa2fc55a011da80f4086fd27c992aec5e5cd26e29096d64b9f3ccec578',
  '1/105-p2': 'd070d108ae1fc887a6d090b9c6e54063c9bed7ac6a2f14fd4af877cf43383785',
  '1/106-p1': 'df75cb752b7c30161d77f6ca2c7c023ef0f62e4958c59bc78f3827fb0ef8cf91',
  '1/106-p2': 'b8691785f3c2d871b869c4d57d1113c195cf372e1385f055c3f3d7fa92186549',
  '4/76-p1': 'fd663c232486bdd0948cab5127d831e17c5a7ad9cfe17f42bcc4f25846aa7fd0',
  '4/76-p2': 'ce64b873b7fc1f28b082949aaf192a10c7f48944957b89f9e575994cbc4180d5',
  '4/213-p5': 'ccd4dc0a94aa31155831986105af91484eaae24f69c4976f19b2144e3f0cc0d2',
  '4/213-p6': '7e9c5c101faa34400fb257275562128c5abc17ff4c9d26a46d74dda403173ce3',
  '2/93-p5': '9c68b437aff2d6d0a3a0ff2e1aa579d49ad1a090a87b8c886b8c68e09df48fb7',
  '4/172-p2': '3b7cd37b503decc7c47ccf9a796e4be5c2c462bb65f782b204cf5aa077b696a5',
  '1/346-p3': '0af3431e267c4a9d9b5bece01f1bd34f9a10a8366d981134cd9aaa2c53ef182e',
  '4/167-p3': '96a7f4742645a2ef8ee8296a96623297e7f9973299fadccd17ae060385b7438a',
  '1/112-p1': '44b8e10aa67a4516975237e980fc063d6b6955a1090a5bcfbe8d48da07cf6526',
  '1/446-p9': 'fc301157cad89eb86be481b9a10ef434546e35c03dcd3ba5a959849e401c9b41',
  '4/171-p19': 'b34ef41624af6a181e62222bb46b00185954aacf8a617f08b69d24f64c214156',
};

const text = z.string().min(1);
const reading = z.strictObject({
  kind: z.enum(['PACT_BROTHER', 'KIN_OF', 'PATERNAL_COUSIN', 'NURSED', 'MILK_SIBLING_OF',
    'ALLIED_WITH', 'MAWLA_OF', 'CALLED_TO_ISLAM']),
  from: text, to: text, anchor: text, basis: text, holder: text.optional(), cue: text.optional(),
  response: z.strictObject({ stance: z.enum(['doubt', 'denial']), holder: text, anchor: text, wording: text }).optional(),
  alternative: text.optional(), route: text.optional(),
});

type Person = [slug: string, wording: string, anchor?: string];
type Selection = Omit<z.infer<typeof reading>, 'from' | 'to'> & {
  from: Person; to: Person; context?: string[];
};

const nurse: Person = ['local-thuwaybah', 'ثويبة'];
const selections: Selection[] = [
  {
    kind: 'PACT_BROTHER', anchor: '4/76-p2', context: ['4/76-p1'],
    from: ['abdur-rahman-ibn-awf', 'عَبْدَ الرَّحْمَنِ بنَ عَوْفٍ'], to: ['local-uthman', 'عُثْمَانَ'],
    basis: 'آخَى بَيْنَهُ وَبَيْنَ عُثْمَانَ', holder: 'أنس',
    response: { stance: 'doubt', holder: 'الذهبي', anchor: '4/76-p2', wording: 'كَذَا هَذَا' },
  },
  {
    kind: 'PACT_BROTHER', anchor: '4/213-p5',
    from: ['jaafar-ibn-abi-talib', 'جَعْفَرِ بنِ أَبِي طَالِبٍ'], to: ['muadh-ibn-jabal', 'مُعَاذِ بنِ جَبَلٍ'],
    basis: 'آخَى رَسُوْلُ اللهِ', holder: 'ابن إسحاق',
    response: { stance: 'denial', holder: 'الواقدي', anchor: '4/213-p6', wording: 'فَأَنْكَرَ هَذَا الوَاقِدِيُّ' },
  },
  {
    kind: 'KIN_OF', anchor: '1/100-p2', alternative: 'waraqah-kinship',
    from: ['waraqah-ibn-nawfal', 'ورقة بن نوفل'], to: ['khadijah-bint-khuwaylid', 'خديجة'],
    basis: 'لعمها ورقة بن نوفل', holder: 'ابن إسحاق',
  },
  {
    kind: 'PATERNAL_COUSIN', anchor: '1/106-p2', context: ['1/105-p2', '1/105-p3', '1/105-p4'], alternative: 'waraqah-kinship',
    from: ['waraqah-ibn-nawfal', 'ورقة بن نوفل'], to: ['khadijah-bint-khuwaylid', 'نفس خديجة', '1/106-p1'],
    basis: 'وهو ابن عمها', route: 'ابن إسحاق عن وهب بن كيسان في خبر عبيد بن عمير',
  },
  ...([
    ['prophet-muhammad', 'النبي صلى الله عليه وسلم قبل حليمة'],
    ['hamzah-ibn-abd-al-muttalib', 'حمزة بن عبد المطلب'],
    ['abu-salamah', 'أبا سلمة بن عبد الأسد'],
  ] satisfies Person[]).map(to => ({
    kind: 'NURSED' as const, anchor: '2/93-p5', from: nurse, to,
    basis: 'أرضعت النبي صلى الله عليه وسلم قبل حليمة أياما، وأرضعت أيضا حمزة بن عبد المطلب، وأبا سلمة بن عبد الأسد',
  })),
  {
    kind: 'MILK_SIBLING_OF', anchor: '4/172-p2', holder: 'الذهبي',
    from: ['hamzah-ibn-abd-al-muttalib', 'حَمْزَةُ بنُ عَبْدِ المُطَّلِبِ', '4/171-p19'],
    to: ['prophet-muhammad', 'رَسُوْلِ اللهِ'], basis: 'وَأَخُوْهُ مِنَ (١) الرَّضَاعَةِ',
  },
  {
    kind: 'MAWLA_OF', anchor: '4/167-p3',
    from: ['salim-mawla-abi-hudhayfah', 'سَالِمٌ'], to: ['abu-hudhayfah', 'أَبِي حُذَيْفَةَ'], basis: 'مَوْلَى',
  },
  {
    kind: 'CALLED_TO_ISLAM', anchor: '1/112-p1', holder: 'ابن إسحاق',
    from: ['abu-bakr-as-siddiq', 'أبو بكر'], to: ['abdur-rahman-ibn-awf', 'عبد الرحمن بن عوف'],
    basis: 'فأسلم بدعائه: عثمان، والزبير، وعبد الرحمن بن عوف',
  },
  ...(['1/346-p3', '1/446-p9']).map((anchor): Selection => ({
    kind: 'ALLIED_WITH', anchor, route: 'موسى بن عقبة',
    ...(anchor === '1/346-p3' ? { context: ['1/344-p3'] } : { context: ['1/446-p8'], cue: 'ويقال' }),
    from: ['local-marthad', 'مرثد بن أبي مرثد الغنوي'], to: ['hamzah-ibn-abd-al-muttalib', 'حليف حمزة'],
    basis: 'حليف حمزة',
  })),
];

export function personalTies(): Graph {
  const entities = new Map<string, Entity>();
  const relations = new Map<string, Relation>();
  const witnesses: NonNullable<Graph['witnesses']> = [];
  const { paragraphs } = verifiedPassages(Object.entries(pins).map(([anchor, hash]) => ({ anchor, hash })));
  function passage(anchor: string, phrase: string) {
    const found = paragraphs.find(p => p.anchor === anchor);
    if (!found?.passage.includes(phrase)) throw Error('Missing tie evidence ' + anchor);
    return found;
  }
  for (const { from, to, context = [], ...claim } of selections) {
    const { kind, anchor, basis, response } = claim;
    const address = ([slug]: Person) => slug.startsWith('local-') ? keyOf('PERSON', 'local', work, slug) : keyOf('PERSON', slug);
    const tie = reading.parse({ ...claim, from: address(from), to: address(to) });
    const id = keyOf('edge', kind, tie.from, tie.to);
    const ref = keyOf('canonical', keyOf('tie', id, anchor));
    const [slug, exact, origin = anchor] = from;
    const [volume, page] = origin.split('-')[0].split('/');
    const source = loadStorePage('.', work, Number(volume), page);
    if (!source) throw Error('Missing source page ' + origin);
    const mention = resolveMention({ status: 'proposed', person: slug, anchor: origin, exact,
      basis, paragraphHash: pins[origin] }, passage(origin, exact).passage, digest(source.body), 'personal-ties-pilot');
    if (mention?.status !== 'proposed') throw Error('Unresolved tie mention ' + origin);
    const target = passage(to[2] ?? anchor, to[1]);
    const payload = { ...mention, id: keyOf('tie', id, anchor), mentionId: mention.id, tie, target: { ...target, wording: to[1] }, claim: passage(anchor, basis),
      background: context.map(key => passage(key, '')), ...(response && { reply: passage(response.anchor, response.wording) }) };
    witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
    for (const person of [tie.from, tie.to]) {
      const prior = entities.get(person);
      const attestations: Some<string> = prior ? [...prior.attestations, ref] : [ref];
      entities.set(person, { id: person, kind: 'PERSON', attestations, facts: [] });
    }
    const prior = relations.get(id);
    relations.set(id, { id, kind, from: tie.from, to: tie.to,
      evidence: prior ? [...prior.evidence, ref] : [ref], qualifiers: [] });
  }
  return ordered({ schema: 1, projection: 'personal-ties', target: 'research',
    entities: [...entities.values()], relations: [...relations.values()], witnesses, evidence: [] });
}

export function tiesFor(graph: Graph, person: string) {
  const sources = new Map(graph.witnesses?.map(w => [w.id, w]));
  return graph.relations.filter(edge => edge.from === person || edge.to === person).map(edge => {
    const accounts = edge.evidence.map(ref => {
      const witness = sources.get(ref);
      if (!witness || !('tie' in witness.payload) || digest(canonical(witness.payload)) !== witness.hash) {
        throw Error('Missing tie evidence ' + ref);
      }
      const tie = reading.parse(witness.payload.tie);
      if (tie.from !== edge.from || tie.to !== edge.to || tie.kind !== edge.kind) throw Error('Mismatched tie evidence');
      return tie;
    });
    return { edge, accounts, disputed: accounts.some(a => a.response || a.alternative) };
  });
}
