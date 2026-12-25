import { PROPHET_AGENT } from './hadith';
import type { AppPerson, CousinSide, PersonLink } from './tarajim';

export type TieKind = 'parent' | 'child' | 'spouse' | 'sibling' | 'cousin' | 'companion' | 'accompanied';
export type StepKind = TieKind | 'inlaw';
export type BondKind = 'pact' | 'milk';
export type ShownKind = TieKind | BondKind;

export const TIE_KINDS: readonly TieKind[] = ['parent', 'spouse', 'child', 'sibling', 'cousin', 'companion', 'accompanied'];

export const isTieKind = (kind: ShownKind): kind is TieKind => (TIE_KINDS as readonly ShownKind[]).includes(kind);

const COST: Record<StepKind, number> = { parent: 1, child: 1, spouse: 1, sibling: 1, cousin: 2, companion: 3, accompanied: 3, inlaw: 2 };

const REVERSE: Record<TieKind, TieKind> = { parent: 'child', child: 'parent', spouse: 'spouse', sibling: 'sibling', cousin: 'cousin', companion: 'accompanied', accompanied: 'companion' };

const FIELD: Partial<Record<TieKind, keyof Pick<AppPerson, 'parents' | 'children' | 'spouses' | 'siblings' | 'cousins' | 'companionOf'>>> = {
  parent: 'parents', child: 'children', spouse: 'spouses', sibling: 'siblings', cousin: 'cousins', accompanied: 'companionOf',
};

export interface GraphNode {
  slug: string;
  name: string;
  sex?: 'MALE' | 'FEMALE';
  inApp: boolean;
}

export interface Tie<Kind = TieKind> {
  to: string;
  kind: Kind;
  link: PersonLink;
  reversed?: true;
  kin?: CousinSide;
}

const OTHER_SIDE: Record<CousinSide, CousinSide> = { amm: 'amm', amma: 'khal', khal: 'amma' };

export interface PeopleGraph {
  nodes: Map<string, GraphNode>;
  ties: Map<string, Tie[]>;
  bonds: Map<string, Tie<BondKind>[]>;
}

export function peopleGraph(people: readonly AppPerson[]): PeopleGraph {
  const nodes = new Map<string, GraphNode>();
  const ties = new Map<string, Tie[]>();
  const bonds = new Map<string, Tie<BondKind>[]>();
  for (const person of people) nodes.set(person.slug, { slug: person.slug, name: person.name, sex: person.sex, inApp: true });
  const add = (from: string, tie: Tie) => {
    const list = ties.get(from) ?? [];
    if (!list.some((t) => t.to === tie.to && t.kind === tie.kind)) list.push(tie);
    ties.set(from, list);
  };
  const know = (link: PersonLink) => { if (!nodes.has(link.slug)) nodes.set(link.slug, { slug: link.slug, name: link.name, sex: link.sex, inApp: link.inApp }); };
  for (const person of people) {
    for (const [kind, links] of [['pact', person.pacts], ['milk', person.milkSiblings]] as const) {
      if (!links.length) continue;
      links.forEach(know);
      bonds.set(person.slug, [...(bonds.get(person.slug) ?? []), ...links.map((link) => ({ to: link.slug, kind, link }))]);
    }
    for (const kind of TIE_KINDS) {
      const field = FIELD[kind];
      if (!field) continue;
      for (const link of person[field]) {
        if (link.slug === person.slug) continue;
        know(link);
        add(person.slug, { to: link.slug, kind, link, ...(link.kin && { kin: link.kin }) });
        add(link.slug, { to: person.slug, kind: REVERSE[kind], link, reversed: true, ...(link.kin && { kin: OTHER_SIDE[link.kin] }) });
      }
    }
  }
  return { nodes, ties, bonds };
}

export interface TieGroup<Kind = TieKind> {
  kind: Kind;
  ties: Tie<Kind>[];
}

export function tieGroups(graph: PeopleGraph, slug: string): TieGroup[] {
  const mine = graph.ties.get(slug) ?? [];
  return TIE_KINDS.map((kind) => ({ kind, ties: mine.filter((tie) => tie.kind === kind) })).filter((group) => group.ties.length > 0);
}

export function bondGroups(graph: PeopleGraph, slug: string): TieGroup<BondKind>[] {
  const mine = graph.bonds.get(slug) ?? [];
  return (['pact', 'milk'] as const).map((kind) => ({ kind, ties: mine.filter((tie) => tie.kind === kind) })).filter((group) => group.ties.length > 0);
}

export interface Step {
  from: string;
  to: string;
  kind: TieKind;
  link: PersonLink;
  kin?: CousinSide;
}

export type JoinStep = Omit<Step, 'kind'> & { kind: StepKind; via?: PersonLink };

const NEAR_KINDS: readonly TieKind[] = ['parent', 'child', 'spouse', 'sibling'];
const sure = (link: PersonLink) => !link.disputed && !link.anonymous;
const stepOf = (from: string, tie: Tie): Step => ({ from, to: tie.to, kind: tie.kind, link: tie.link, ...(tie.kin && { kin: tie.kin }) });

export function pairTie(graph: PeopleGraph, a: string, b: string): Step[] | undefined {
  const own = (slug: string) => (graph.ties.get(slug) ?? []).filter((tie) => sure(tie.link));
  const toward = (slug: string, kinds: readonly TieKind[]) => kinds.map((kind) => own(slug).find((tie) => tie.to === b && tie.kind === kind)).find(Boolean);
  const direct = toward(a, TIE_KINDS);
  if (direct) return [stepOf(a, direct)];
  for (const kind of NEAR_KINDS) {
    for (const first of own(a).filter((tie) => tie.kind === kind && tie.to !== b)) {
      const second = toward(first.to, NEAR_KINDS);
      if (second) return [stepOf(a, first), stepOf(first.to, second)];
    }
  }
  return undefined;
}

const reverseOf = (kind: StepKind): StepKind => (kind === 'inlaw' ? kind : REVERSE[kind]);

function nearestFrom(graph: PeopleGraph, from: string, to?: string): Map<string, Step> {
  const best = new Map<string, number>([[from, 0]]);
  const back = new Map<string, Step>();
  const queue: string[][] = [[from]];
  for (let cost = 0; cost < queue.length; cost += 1) {
    for (const at of queue[cost] ?? []) {
      if (best.get(at)! < cost) continue;
      if (at === to) return back;
      for (const tie of graph.ties.get(at) ?? []) {
        const next = cost + COST[tie.kind] + (tie.link.disputed || tie.link.anonymous ? 3 : 0);
        if (next >= (best.get(tie.to) ?? Infinity)) continue;
        best.set(tie.to, next);
        back.set(tie.to, { from: at, to: tie.to, kind: tie.kind, link: tie.link, ...(tie.kin && { kin: tie.kin }) });
        (queue[next] ??= []).push(tie.to);
      }
    }
  }
  return back;
}

function chainTo(back: Map<string, Step>, from: string, to: string): Step[] | undefined {
  if (!back.has(to)) return undefined;
  const steps: Step[] = [];
  for (let node = to; node !== from; node = back.get(node)!.from) steps.unshift(back.get(node)!);
  return steps;
}

export function chainBetween(graph: PeopleGraph, from: string, to: string): Step[] | undefined {
  if (from === to || !graph.nodes.has(from) || !graph.nodes.has(to)) return from === to ? [] : undefined;
  return chainTo(nearestFrom(graph, from, to), from, to);
}

export function joining(graph: PeopleGraph, picked: readonly string[]): { steps: Step[]; nodes: string[]; apart: string[] } {
  const steps: Step[] = [];
  const nodes = new Set<string>(picked.slice(0, 1));
  const apart: string[] = [];
  for (const other of picked.slice(1)) {
    const chain = chainBetween(graph, picked[0], other);
    if (!chain) {
      apart.push(other);
      nodes.add(other);
      continue;
    }
    for (const step of chain) {
      nodes.add(step.from);
      nodes.add(step.to);
      if (!steps.some((s) => (s.from === step.from && s.to === step.to) || (s.from === step.to && s.to === step.from))) steps.push(step);
    }
  }
  return { steps, nodes: [...nodes], apart };
}

const UNCLE: Record<CousinSide, string> = { amm: 'عم', amma: 'عمت', khal: 'خال' };
const UNCLE_OF: Record<CousinSide, string> = { amm: 'عمِّ', amma: 'عمةِ', khal: 'خالِ' };
const UNCLE_NAME: Record<CousinSide, string> = { amm: 'عم', amma: 'عمة', khal: 'خال' };

export const uncleWord = (toSex: GraphNode['sex'], fromSex: GraphNode['sex']) => `${UNCLE[toSex === 'FEMALE' ? 'amma' : 'amm']}${fromSex === 'FEMALE' ? 'ها' : 'ه'}`;

export function tieWord(kind: StepKind | BondKind, toSex: GraphNode['sex'], fromSex: GraphNode['sex'], kin?: CousinSide) {
  const f = toSex === 'FEMALE';
  const s = fromSex === 'FEMALE' ? 'ها' : 'ه';
  switch (kind) {
    case 'parent': return f ? `أم${s}` : `أبو${s}`;
    case 'child': return toSex ? (f ? `بنت${s}` : `ابن${s}`) : `ولد${s}`;
    case 'spouse': return f ? `زوجت${s}` : `زوج${s}`;
    case 'sibling': return toSex ? (f ? `أخت${s}` : `أخو${s}`) : `من إخوت${s}`;
    case 'cousin': return `${f ? 'بنت' : 'ابن'} ${UNCLE[kin ?? 'amm']}${s}`;
    case 'companion': return f ? `صاحبت${s}` : `صاحب${s}`;
    case 'accompanied': return fromSex === 'FEMALE' ? `صَحِبَت${f ? 'ها' : 'ه'}` : `صَحِب${f ? 'ها' : 'ه'}`;
    case 'inlaw': return `خَتَن${s}`;
    case 'pact': return `آخا${s}`;
    case 'milk': return `${f ? 'أخت' : 'أخو'}${s} من الرضاعة`;
  }
}

export function lineWord(kind: StepKind | BondKind, toSex: GraphNode['sex'], fromSex: GraphNode['sex'], kin?: CousinSide) {
  if (kind === 'companion') return toSex === 'FEMALE' ? 'صحابية' : 'صحابي';
  if (kind === 'accompanied') return fromSex === 'FEMALE' ? 'صحابية' : 'صحابي';
  if (kind === 'inlaw') return 'خَتَن';
  if (kind === 'milk') return 'من الرضاعة';
  return tieWord(kind, toSex, fromSex, kin);
}

export function groupWord(kind: StepKind | BondKind, sex: GraphNode['sex'], count = 2, kins: readonly (CousinSide | undefined)[] = []) {
  const s = sex === 'FEMALE' ? 'ها' : 'ه';
  switch (kind) {
    case 'parent': return `أبوا${s}`;
    case 'child': return `أولاد${s}`;
    case 'spouse': return sex === 'FEMALE' && count === 1 ? `زوج${s}` : `أزواج${s}`;
    case 'sibling': return `إخوت${s}`;
    case 'cousin': return [...new Set(kins.map((kin) => kin ?? 'amm'))].map((kin) => `أبناء ${UNCLE[kin]}${s}`).join(' و') || `أبناء عم${s}`;
    case 'companion': return `صحابت${s}`;
    case 'accompanied': return sex === 'FEMALE' ? 'صحابية' : 'صحابي';
    case 'inlaw': return `أختان${s}`;
    case 'pact': return 'المؤاخاة';
    case 'milk': return 'الرضاعة';
  }
}

export function tieOf(kind: StepKind, toSex: GraphNode['sex'], kin?: CousinSide) {
  const f = toSex === 'FEMALE';
  switch (kind) {
    case 'parent': return f ? 'أمُّ' : 'أبو';
    case 'child': return toSex ? (f ? 'بنتُ' : 'ابنُ') : 'ولدُ';
    case 'spouse': return f ? 'زوجةُ' : 'زوجُ';
    case 'sibling': return toSex ? (f ? 'أختُ' : 'أخو') : 'من إخوةِ';
    case 'cousin': return `${f ? 'بنتُ' : 'ابنُ'} ${UNCLE_OF[kin ?? 'amm']}`;
    case 'companion': return f ? 'صاحبةُ' : 'صاحبُ';
    case 'accompanied': return 'صاحبُ';
    case 'inlaw': return 'خَتَنُ';
  }
}

const whoOf = (step: JoinStep) => (step.kind === 'accompanied' ? step.from : step.to);
const ofOf = (step: JoinStep) => (step.kind === 'accompanied' ? step.to : step.from);

const facesWell = (graph: PeopleGraph, step: JoinStep) => {
  if (ofOf(step) === PROPHET_AGENT) return true;
  if (whoOf(step) === PROPHET_AGENT) return false;
  if (step.kind === 'parent') return false;
  if (step.kind === 'spouse') return graph.nodes.get(whoOf(step))?.sex !== 'MALE';
  return true;
};

export function facing(graph: PeopleGraph, step: JoinStep): JoinStep {
  if (facesWell(graph, step)) return step;
  const back = step.kind === 'inlaw' ? { ...step, from: step.to, to: step.from } : turned(graph, step);
  return facesWell(graph, back) ? back : step;
}

export function tieName(graph: PeopleGraph, toward: JoinStep) {
  const step = facing(graph, toward);
  const from = graph.nodes.get(step.from)!;
  const to = graph.nodes.get(step.to)!;
  const [who, of] = step.kind === 'accompanied' ? [from, to] : [to, from];
  const f = who.sex === 'FEMALE';
  const kind = step.kind === 'accompanied' ? 'companion' : step.kind;
  const word = ({ parent: f ? 'أم' : 'أب', child: who.sex ? (f ? 'بنت' : 'ابن') : 'ولد', spouse: f ? 'زوجة' : 'زوج', sibling: who.sex ? (f ? 'أخت' : 'أخ') : 'من الإخوة',
    cousin: `${f ? 'بنت' : 'ابن'} ${UNCLE_NAME[step.kin ?? 'amm']}`, companion: f ? 'صحابية' : 'صحابي', inlaw: 'خَتَن' } as const)[kind];
  const doubt = step.link.disputed ? 'على خلاف' : step.link.anonymous ? 'فيما قيل' : '';
  return { word, doubt, who: who.slug, of: of.slug };
}

export const genitive = (name: string) => name.replace(/^أب[وا](?= )/u, 'أبي').replace(/^ذو(?= )/u, 'ذي');

export function stepClause(graph: PeopleGraph, toward: JoinStep, nameOf: (node: GraphNode) => string = (n) => n.name) {
  const step = facing(graph, toward);
  const from = graph.nodes.get(step.from)!;
  const to = graph.nodes.get(step.to)!;
  const doubt = step.link.disputed ? ' على خلاف' : step.link.anonymous ? ' فيما قيل' : '';
  if (step.kind === 'accompanied') return `${nameOf(from)} ${tieOf('companion', from.sex)} ${genitive(nameOf(to))}${doubt}`;
  return `${nameOf(to)} ${tieOf(step.kind, to.sex, step.kin)} ${genitive(nameOf(from))}${doubt}`;
}

export function chainSentence(graph: PeopleGraph, steps: readonly Step[], nameOf: (node: GraphNode) => string = (n) => n.name) {
  return [...steps].reverse().map((step) => stepClause(graph, step, nameOf)).join('، و');
}

export function linkedPairs(graph: PeopleGraph): { a: string; b: string; steps: Step[] }[] {
  const people = [...graph.nodes.values()].filter((node) => node.inApp).map((node) => node.slug).sort();
  const pairs: { a: string; b: string; steps: Step[] }[] = [];
  people.forEach((a, i) => {
    const back = nearestFrom(graph, a);
    for (const b of people.slice(i + 1)) {
      const steps = chainTo(back, a, b);
      if (steps && steps.length > 0) pairs.push({ a, b, steps });
    }
  });
  const family = pairs.filter((pair) => pair.steps.length > 1 && pair.steps.length <= 3 && pair.steps.every((step) => step.kind !== 'companion' && step.kind !== 'accompanied'));
  const through = pairs.filter((pair) => pair.steps.length > 1);
  return family.length ? family : through.length ? through : pairs;
}

export const FAMILY_KINDS: readonly StepKind[] = ['parent', 'child', 'spouse', 'sibling', 'cousin'];

export interface JoinOptions {
  kinds: readonly StepKind[];
  hop: boolean;
}

export function turned(graph: PeopleGraph, step: JoinStep): JoinStep {
  const back = (graph.ties.get(step.to) ?? []).find((tie) => tie.to === step.from && tie.kind === reverseOf(step.kind) && tie.link === step.link);
  return back ? stepOf(step.to, back) : step;
}
const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
const tieCost = (tie: Tie) => COST[tie.kind] + (tie.link.disputed || tie.link.anonymous ? 3 : 0);

function bridge(graph: PeopleGraph, from: ReadonlySet<string>, to: ReadonlySet<string>, allowed: (tie: Tie) => boolean): Step[] | undefined {
  const best = new Map<string, number>();
  const back = new Map<string, Step>();
  const queue: string[][] = [];
  for (const start of [...from].sort()) { best.set(start, 0); (queue[0] ??= []).push(start); }
  for (let cost = 0; cost < queue.length; cost += 1) {
    for (const at of queue[cost] ?? []) {
      if (best.get(at)! < cost) continue;
      if (to.has(at)) {
        const steps: Step[] = [];
        for (let node = at; !from.has(node); node = back.get(node)!.from) steps.unshift(back.get(node)!);
        return steps;
      }
      for (const tie of graph.ties.get(at) ?? []) {
        if (!allowed(tie)) continue;
        const next = cost + tieCost(tie);
        if (next >= (best.get(tie.to) ?? Infinity)) continue;
        best.set(tie.to, next);
        back.set(tie.to, stepOf(at, tie));
        (queue[next] ??= []).push(tie.to);
      }
    }
  }
  return undefined;
}

const male = (graph: PeopleGraph, slug: string) => graph.nodes.get(slug)?.sex === 'MALE';

export function khatans(graph: PeopleGraph, picked: readonly string[]): JoinStep[] {
  return picked.filter((husband) => male(graph, husband)).flatMap((husband) => (graph.ties.get(husband) ?? [])
    .filter((wife) => wife.kind === 'spouse' && sure(wife.link) && !picked.includes(wife.to))
    .flatMap((wife) => (graph.ties.get(wife.to) ?? [])
      .filter((father) => father.kind === 'parent' && sure(father.link) && male(graph, father.to) && father.to !== husband && picked.includes(father.to))
      .map((father): JoinStep => ({ from: husband, to: father.to, kind: 'inlaw', link: wife.link, via: father.link }))))
    .sort((a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to));
}

export function joinAll(graph: PeopleGraph, people: readonly string[], options: JoinOptions): { steps: JoinStep[]; nodes: string[]; apart: string[] } {
  const picked = [...new Set(people)].filter((slug) => graph.nodes.has(slug)).sort();
  const allowed = (tie: Tie) => options.kinds.includes(tie.kind);
  const steps: JoinStep[] = [];
  const held = new Set<string>();
  const add = (step: JoinStep) => {
    const key = `${pairKey(step.from, step.to)}|${step.kind === 'accompanied' ? 'companion' : step.kind}`;
    const back = `${pairKey(step.from, step.to)}|${reverseOf(step.kind) === 'accompanied' ? 'companion' : reverseOf(step.kind)}`;
    if (held.has(key) || held.has(back)) return;
    held.add(key);
    steps.push(step);
  };
  const tied = new Set<string>();
  picked.forEach((a, i) => {
    for (const tie of graph.ties.get(a) ?? []) {
      if (!allowed(tie) || !picked.slice(i + 1).includes(tie.to)) continue;
      add(stepOf(a, tie));
      tied.add(pairKey(a, tie.to));
    }
  });
  if (options.kinds.includes('inlaw')) {
    for (const step of khatans(graph, picked)) {
      if (tied.has(pairKey(step.from, step.to))) continue;
      add(step);
      tied.add(pairKey(step.from, step.to));
    }
  }
  if (options.hop) {
    const family = (tie: Tie) => allowed(tie) && FAMILY_KINDS.includes(tie.kind);
    picked.forEach((a, i) => {
      for (const b of picked.slice(i + 1)) {
        if (tied.has(pairKey(a, b))) continue;
        const middles = (graph.ties.get(a) ?? []).filter((tie) => family(tie) && !picked.includes(tie.to)).flatMap((first) => {
          const second = (graph.ties.get(first.to) ?? []).find((tie) => family(tie) && tie.to === b);
          return second ? [{ first, second, cost: tieCost(first) + tieCost(second) }] : [];
        }).sort((x, y) => x.cost - y.cost || x.first.to.localeCompare(y.first.to));
        if (!middles.length) continue;
        add(stepOf(a, middles[0].first));
        add(stepOf(middles[0].first.to, middles[0].second));
      }
    });
  }
  const groupOf = () => {
    const root = new Map<string, string>();
    const find = (x: string): string => { while (root.has(x) && root.get(x) !== x) x = root.get(x)!; return x; };
    for (const step of steps) { const a = find(step.from); const b = find(step.to); if (a !== b) root.set(a, b); }
    return find;
  };
  const stuck = new Set<string>();
  for (;;) {
    const find = groupOf();
    const groups = new Map<string, string[]>();
    for (const slug of picked) groups.set(find(slug), [...(groups.get(find(slug)) ?? []), slug]);
    if (groups.size < 2) break;
    const open = [...groups.entries()].filter(([root]) => !stuck.has(root)).sort(([, a], [, b]) => b.length - a.length || a[0].localeCompare(b[0]));
    if (!open.length) break;
    const [root] = open[0];
    const inside = new Set([...steps.flatMap((step) => [step.from, step.to]), ...picked].filter((slug) => find(slug) === root));
    const others = new Set(picked.filter((slug) => find(slug) !== root));
    const path = bridge(graph, inside, others, allowed);
    if (path) path.forEach(add);
    else stuck.add(root);
  }
  const nodes = [...new Set([...picked, ...steps.flatMap((step) => [step.from, step.to])])];
  const drawn = new Set(steps.flatMap((step) => [step.from, step.to]));
  return { steps, nodes, apart: picked.length > 1 ? picked.filter((slug) => !drawn.has(slug)) : [] };
}
