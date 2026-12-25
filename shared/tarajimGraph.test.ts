import { describe, expect, it } from 'vitest';
import { inAppOrder, type AppPerson } from './tarajim';
import { allPeople } from './peopleDirectory';
const peopleJson = allPeople();
import { pool } from './quiz/poolReader';
import { tieItem } from './feedItems';
import { bondGroups, chainBetween, chainSentence, FAMILY_KINDS, genitive, joinAll, joining, linkedPairs, peopleGraph, TIE_KINDS, stepClause, tieGroups, tieName, tieOf, tieWord, type JoinStep } from './tarajimGraph';

const people = peopleJson as AppPerson[];
const graph = peopleGraph(people);

describe('peopleGraph', () => {
  it('holds each stated tie both ways, read backwards from the other entry', () => {
    const zubayr = tieGroups(graph, 'az-zubayr-ibn-al-awwam');
    expect(zubayr.find((g) => g.kind === 'parent')!.ties.map((t) => t.to)).toContain('safiyyah-bint-abd-al-muttalib');
    expect(tieGroups(graph, 'safiyyah-bint-abd-al-muttalib').find((g) => g.kind === 'child')!.ties.map((t) => t.to)).toContain('az-zubayr-ibn-al-awwam');
  });
});

describe('المؤاخاة and الرضاعة', () => {
  const bonds = (slug: string, kind: string) => bondGroups(graph, slug).find((group) => group.kind === kind)?.ties ?? [];

  it('show on both pages, and a doubted pairing keeps the words of al-Dhahabi that doubt it under his own name', () => {
    expect(bonds('abdur-rahman-ibn-awf', 'pact').map((tie) => tie.to)).toEqual(['saad-ibn-al-rabi', 'uthman-ibn-affan']);
    expect(bonds('saad-ibn-al-rabi', 'pact').map((tie) => tie.to)).toEqual(['abdur-rahman-ibn-awf']);
    const [doubted] = bonds('uthman-ibn-affan', 'pact');
    expect(doubted.link).toMatchObject({ disputed: true, by: ['أنس'], answer: { by: ['الذهبي'] } });
    expect(doubted.link.answer!.text).toContain('لِيْنٌ');
    expect(bonds('prophet-muhammad', 'milk').map((tie) => tie.to)).toContain('hamzah-ibn-abd-al-muttalib');
  });

  it('are not steps of a chain that tells how two people are related', () => {
    const chain = chainBetween(graph, 'abdur-rahman-ibn-awf', 'saad-ibn-al-rabi') ?? [];
    expect(chain).not.toHaveLength(1);
  });
});

describe('chainBetween', () => {
  it('finds the nearest chain, through people who are not converted too, and says it in one sentence', () => {
    const chain = chainBetween(graph, 'az-zubayr-ibn-al-awwam', 'aisha-bint-abi-bakr')!;
    expect(chain[0].from).toBe('az-zubayr-ibn-al-awwam');
    expect(chain.at(-1)!.to).toBe('aisha-bint-abi-bakr');
    const sentence = chainSentence(graph, chain);
    expect(sentence.startsWith('عائشة')).toBe(true);
    expect(sentence.endsWith('الزبير بن العوام')).toBe(true);
  });

  it('prefers family to companionship', () => {
    expect(chainBetween(graph, 'az-zubayr-ibn-al-awwam', 'prophet-muhammad')!.map((s) => s.kind)).toEqual(['cousin']);
  });

  it('says so when no chain is stated', () => {
    const lone = { ...people[0], slug: 'lone', parents: [], children: [], spouses: [], siblings: [], cousins: [], pacts: [], milkSiblings: [], companionOf: [] } as AppPerson;
    expect(chainBetween(peopleGraph([...people, lone]), 'lone', 'prophet-muhammad')).toBeUndefined();
  });
});

describe('joining', () => {
  it('merges the chains from the first person to each other one, each person once', () => {
    const { nodes, steps } = joining(graph, ['az-zubayr-ibn-al-awwam', 'aisha-bint-abi-bakr', 'safiyyah-bint-abd-al-muttalib']);
    expect(new Set(nodes).size).toBe(nodes.length);
    expect(nodes).toEqual(expect.arrayContaining(['az-zubayr-ibn-al-awwam', 'aisha-bint-abi-bakr', 'safiyyah-bint-abd-al-muttalib']));
    expect(steps.length).toBeGreaterThan(0);
  });
});

describe('linkedPairs', () => {
  it('gives converted people joined through someone else, each pair once with its chain', () => {
    const graph = peopleGraph(peopleJson as AppPerson[]);
    const pairs = linkedPairs(graph);
    expect(pairs.length).toBeGreaterThan(0);
    for (const pair of pairs) {
      expect(graph.nodes.get(pair.a)!.inApp && graph.nodes.get(pair.b)!.inApp).toBe(true);
      expect(pair.a < pair.b).toBe(true);
      expect(pair.steps[0].from).toBe(pair.a);
      expect(pair.steps[pair.steps.length - 1].to).toBe(pair.b);
    }
    expect(pairs.every((pair) => pair.steps.length > 1 && pair.steps.length <= 3)).toBe(true);
    expect(pairs.some((pair) => pair.steps.some((step) => step.kind === 'companion' || step.kind === 'accompanied'))).toBe(false);
  });

  it('finds each chain as chainBetween does for that pair alone', () => {
    const graph = peopleGraph(inAppOrder(peopleJson as AppPerson[]));
    for (const pair of linkedPairs(graph)) expect(pair.steps).toEqual(chainBetween(graph, pair.a, pair.b));
  });

  it('offers exactly the pairs connected by the selected ties', () => {
    expect(pool('ties')).toEqual(linkedPairs(peopleGraph(inAppOrder(peopleJson as AppPerson[]))).map((pair) => tieItem(pair.a, pair.b)));
  });
});

describe('genitive', () => {
  it('puts a leading kunya or «ذو» in the genitive after the word that governs it, and leaves other names', () => {
    expect(genitive('أبو العاص بن الربيع')).toBe('أبي العاص بن الربيع');
    expect(genitive('أبا سفيان')).toBe('أبي سفيان');
    expect(genitive('ذو اليدين')).toBe('ذي اليدين');
    expect(genitive('أبان بن سعيد')).toBe('أبان بن سعيد');
    expect(genitive('الزبير بن العوام')).toBe('الزبير بن العوام');
  });
});

describe('joinAll', () => {
  const family = { kinds: FAMILY_KINDS, hop: true };
  const tiedPair = (steps: JoinStep[], a: string, b: string) => steps.some((s) => (s.from === a && s.to === b) || (s.from === b && s.to === a));

  it('draws the ties between any two people added, not only those to the first (owner, 2026-12-04)', () => {
    const { steps, apart } = joinAll(graph, ['asma-bint-al-numan-al-kindiyyah', 'aisha-bint-abi-bakr', 'asma-bint-abi-bakr'], family);
    expect(tiedPair(steps, 'aisha-bint-abi-bakr', 'asma-bint-abi-bakr')).toBe(true);
    expect(apart).toEqual(['asma-bint-al-numan-al-kindiyyah']);
  });

  it('gives the same drawing, arrows and words included, whatever order the people were added in', () => {
    const drawn = (order: string[]) => joinAll(graph, order, family).steps.map((s) => `${s.from}>${s.to}:${s.kind}`).sort();
    const sets = [
      ['abu-bakr-as-siddiq', 'aisha-bint-abi-bakr', 'asma-bint-abi-bakr', 'az-zubayr-ibn-al-awwam', 'abdullah-ibn-az-zubayr'],
      ['qutaylah-bint-qais-al-kindiyyah', 'rabiah-ibn-al-harith', 'thawban-al-nabawi', 'abd-al-muttalib-ibn-rabiah', 'asma-bint-umays', 'fatimah-bint-asad', 'sahl-ibn-saad'],
    ];
    for (const people of sets) {
      const turns = people.map((_, i) => [...people.slice(i), ...people.slice(0, i)]);
      for (const order of [...turns, ...turns.map((t) => [...t].reverse())]) expect(drawn(order)).toEqual(drawn(people));
    }
  });

  it('shows a tie through one other person for two people not tied directly, and none for a pair already tied', () => {
    const { steps, nodes } = joinAll(graph, ['abu-bakr-as-siddiq', 'ali-ibn-abi-talib'], family);
    expect(nodes).toContain('asma-bint-umays');
    expect(steps.every((s) => s.kind === 'spouse')).toBe(true);
    const opening = joinAll(graph, ['prophet-muhammad', 'aisha-bint-abi-bakr', 'hafsa-bint-umar', 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'], family);
    expect(opening.nodes).toHaveLength(5);
  });

  it('joins groups that stay apart by the nearest chain, and leaves companionship out unless it is asked for', () => {
    const caliphs = joinAll(graph, ['abu-bakr-as-siddiq', 'umar-ibn-al-khattab', 'uthman-ibn-affan', 'ali-ibn-abi-talib'], family);
    expect(caliphs.apart).toEqual([]);
    expect(caliphs.steps.every((s) => FAMILY_KINDS.includes(s.kind))).toBe(true);
    expect(joinAll(graph, ['abu-bakr-as-siddiq', 'saad-ibn-abi-waqqas'], family).apart).toEqual(['abu-bakr-as-siddiq', 'saad-ibn-abi-waqqas']);
    expect(joinAll(graph, ['abu-bakr-as-siddiq', 'saad-ibn-abi-waqqas'], { kinds: TIE_KINDS, hop: true }).apart).toEqual([]);
  });

  it('draws the wife\'s father as «خَتَن» of her husband when she is not added, from the two sourced facts (owner, 2026-12-04, Lisan al-Arab)', () => {
    const withKhatan = { kinds: [...FAMILY_KINDS, 'inlaw' as const], hop: true };
    const pair = joinAll(graph, ['prophet-muhammad', 'abu-bakr-as-siddiq'], withKhatan);
    expect(pair.steps.map((s) => s.kind)).toEqual(['inlaw']);
    expect(pair.nodes).not.toContain('aisha-bint-abi-bakr');
    const fact = (from: string, to: string, kind: string) => graph.ties.get(from)!.find((t) => t.to === to && t.kind === kind)!.link;
    expect([pair.steps[0].link, pair.steps[0].via]).toEqual([fact('prophet-muhammad', 'aisha-bint-abi-bakr', 'spouse'), fact('aisha-bint-abi-bakr', 'abu-bakr-as-siddiq', 'parent')]);
    const daughterToo = joinAll(graph, ['prophet-muhammad', 'abu-bakr-as-siddiq', 'aisha-bint-abi-bakr'], withKhatan);
    expect(daughterToo.steps.some((s) => s.kind === 'inlaw')).toBe(false);
    expect(joinAll(graph, ['prophet-muhammad', 'abu-bakr-as-siddiq'], family).steps.some((s) => s.kind === 'inlaw')).toBe(false);
  });

  it('draws each tie once, read from either side', () => {
    const { steps } = joinAll(graph, ['prophet-muhammad', 'abu-bakr-as-siddiq'], { kinds: TIE_KINDS, hop: true });
    expect(steps.filter((s) => s.kind === 'companion' || s.kind === 'accompanied')).toHaveLength(1);
  });
});

describe('a tie to someone the book does not say is a man or a woman', () => {
  it('is named by a word for either, never as a son or a brother', () => {
    const kaysah = graph.nodes.get('kaysah-bint-abi-bakrah')!;
    expect(kaysah.sex).toBeUndefined();
    expect(tieWord('child', kaysah.sex, 'MALE')).toBe('ولده');
    expect(tieWord('sibling', undefined, 'FEMALE')).toBe('من إخوتها');
    expect(tieOf('child', kaysah.sex)).toBe('ولدُ');
    const step = joinAll(graph, ['abu-bakrah-al-thaqafi', kaysah.slug], { kinds: FAMILY_KINDS, hop: false }).steps[0];
    expect(tieName(graph, step).word).toBe('ولد');
  });

  it('is a brother or a sister once the book says so («قريبة أخت الصديق»)', () => {
    const qaribah = graph.nodes.get('qaribah-bint-abi-quhafah')!;
    expect(tieWord('sibling', qaribah.sex, 'MALE')).toBe('أخته');
  });
});

describe('which way a tie is named (owner, 2026-12-05)', () => {
  const opening = ['prophet-muhammad', 'aisha-bint-abi-bakr', 'hafsa-bint-umar', 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'];
  const { steps } = joinAll(graph, opening, { kinds: FAMILY_KINDS, hop: false });
  const named = steps.map((step) => ({ step, ...tieName(graph, step) }));

  it('names every tie to the Prophet ﷺ toward him: Hafsa «زوجة» of the Prophet ﷺ', () => {
    const his = named.filter(({ step }) => step.from === 'prophet-muhammad' || step.to === 'prophet-muhammad');
    expect(his.length).toBeGreaterThan(0);
    for (const tie of his) expect(tie.of).toBe('prophet-muhammad');
    expect(named.find((tie) => tie.who === 'hafsa-bint-umar' && tie.of === 'prophet-muhammad')?.word).toBe('زوجة');
  });

  it('names a father and his daughter the same way in one drawing, from the child', () => {
    const lineage = named.filter(({ step }) => step.kind === 'parent' || step.kind === 'child');
    expect(lineage.map(({ who, word }) => `${who}:${word}`).sort()).toEqual(['aisha-bint-abi-bakr:بنت', 'hafsa-bint-umar:بنت']);
  });

  it('says the same in the text: «حفصة … زوجةُ محمد»', () => {
    const step = steps.find((one) => [one.from, one.to].sort().join('|') === ['hafsa-bint-umar', 'prophet-muhammad'].sort().join('|'))!;
    expect(stepClause(graph, step)).toMatch(/^حفصة.* زوجةُ /u);
  });
});
