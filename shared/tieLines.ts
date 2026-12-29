import { PROPHET_AGENT } from './hadith';
import type { CousinSide } from './tarajim';
import { facing, genitive, tieOf, UNCLE_OF, type GraphNode, type JoinStep, type PeopleGraph, type StepKind } from './tarajimGraph';

type Sex = GraphNode['sex'];
type Said = { kind: StepKind; kin?: CousinSide; doubt: string; who: string[]; of: string[] };

const doubtOf = ({ link }: JoinStep) => (link.disputed ? ' على خلاف' : link.anonymous ? ' فيما قيل' : '');
const only = (sexes: readonly Sex[], sex: Sex) => sexes.every(each => each === sex);
const joined = (names: readonly string[]) => names.join(' و');
const firstName = (name: string) => name.split(/\s+(?:بن|بنت|ابن|ابنة)\s+/u)[0];

type Forms = { she: [string, string]; he: [string, string]; both: [string, string] };
const CHILDREN: Forms = { she: ['بنتا', 'بناتُ'], he: ['ابنا', 'أبناءُ'], both: ['ولدا', 'أولادُ'] };
const SHARED: Record<Exclude<StepKind, 'parent' | 'cousin'>, Forms> = {
  child: CHILDREN,
  spouse: { she: ['زوجتا', 'زوجاتُ'], he: ['زوجا', 'أزواجُ'], both: ['زوجا', 'أزواجُ'] },
  sibling: { she: ['أختا', 'أخواتُ'], he: ['أخوا', 'إخوةُ'], both: ['أخوا', 'إخوةُ'] },
  companion: { she: ['صاحبتا', 'صاحباتُ'], he: ['صاحبا', 'أصحابُ'], both: ['صاحبا', 'أصحابُ'] },
  accompanied: { she: ['صاحبتا', 'صاحباتُ'], he: ['صاحبا', 'أصحابُ'], both: ['صاحبا', 'أصحابُ'] },
  inlaw: { she: ['خَتَنا', 'أَخْتانُ'], he: ['خَتَنا', 'أَخْتانُ'], both: ['خَتَنا', 'أَخْتانُ'] },
};

function sharedTie(kind: StepKind, sexes: readonly Sex[], kin?: CousinSide): string {
  if (sexes.length === 1) return tieOf(kind, sexes[0], kin);
  if (kind === 'parent') return 'أبوا';
  const forms = kind === 'cousin' ? CHILDREN : SHARED[kind];
  const word = (only(sexes, 'FEMALE') ? forms.she : only(sexes, 'MALE') ? forms.he : forms.both)[sexes.length === 2 ? 0 : 1];
  return kind === 'cousin' ? `${word} ${UNCLE_OF[kin ?? 'amm']}` : word;
}

function directed(steps: readonly JoinStep[]): Said[] {
  const said = new Map<string, Said>();
  for (const step of steps) {
    const kind = step.kind === 'accompanied' ? 'companion' : step.kind;
    const [who, of] = step.kind === 'accompanied' ? [step.from, step.to] : [step.to, step.from];
    const doubt = doubtOf(step);
    const key = [kind, step.kin, of, doubt].join('|');
    const held = said.get(key);
    if (held) held.who.push(who);
    else said.set(key, { kind, kin: step.kin, doubt, who: [who], of: [of] });
  }
  return [...said.values()];
}

function ofBothParents(said: readonly Said[], sexOf: (slug: string) => Sex): Said[] {
  const lines: Said[] = [];
  const parents = (a: Said, b: Said) => [a, b].every(line => line.kind === 'child' && !line.doubt && line.of.length === 1) && [a, b].map(line => sexOf(line.of[0])).sort().join() === 'FEMALE,MALE';
  for (const each of said) {
    const other = lines.findIndex(line => parents(line, each) && line.who.length === each.who.length && line.who.every(slug => each.who.includes(slug)));
    if (other < 0) lines.push(each);
    else lines[other] = { ...each, of: [...lines[other].of, ...each.of].sort((a, b) => Number(sexOf(b) === 'MALE') - Number(sexOf(a) === 'MALE')) };
  }
  return lines;
}

function siblings(steps: readonly JoinStep[]): Said[] {
  const lines: Said[] = [];
  const tied = (a: string, b: string, doubt: string) => left.some(step => doubtOf(step) === doubt && [step.from, step.to].includes(a) && [step.from, step.to].includes(b));
  let left = [...steps];
  while (left.length) {
    const doubt = doubtOf(left[0]);
    const alike = left.filter(step => doubtOf(step) === doubt);
    const people = [...new Set(alike.flatMap(step => [step.to, step.from]))];
    const all = people.reduce<string[]>((held, slug) => (held.every(other => tied(slug, other, doubt)) ? [...held, slug] : held), []);
    if (all.length > 2) {
      lines.push({ kind: 'sibling', doubt, who: all, of: [] });
      left = left.filter(step => doubtOf(step) !== doubt || !all.includes(step.from) || !all.includes(step.to));
      continue;
    }
    const tiesOf = (slug: string) => alike.filter(step => step.from === slug || step.to === slug);
    const hub = people.reduce((most, slug) => (tiesOf(slug).length > tiesOf(most).length ? slug : most), alike[0].from);
    const own = tiesOf(hub);
    lines.push({ kind: 'sibling', doubt, who: own.map(step => (step.from === hub ? step.to : step.from)), of: [hub] });
    left = left.filter(step => !own.includes(step));
  }
  return lines;
}

function split(line: Said, sexOf: (slug: string) => Sex): Said[] {
  const sexes = line.who.map(sexOf);
  const alone = line.who.length > 1 && ((line.kind === 'parent' && !(sexes.length === 2 && sexes.includes('MALE') && sexes.includes('FEMALE'))) || (line.kind === 'sibling' && sexes.includes(undefined)));
  return alone && line.of.length ? line.who.map(slug => ({ ...line, who: [slug] })) : [line];
}

export function tieLines(graph: PeopleGraph, steps: readonly JoinStep[], nameOf: (node: GraphNode) => string = node => node.name): string[] {
  const sexOf = (slug: string) => graph.nodes.get(slug)!.sex;
  const fullName = (slug: string) => nameOf(graph.nodes.get(slug)!);
  const faced = steps.map(step => facing(graph, step));
  const others = ofBothParents(directed(faced.filter(step => step.kind !== 'sibling')), sexOf);
  const children = others.filter(line => line.kind === 'child' && !line.doubt);
  const apart = faced.filter(step => step.kind === 'sibling' && (doubtOf(step) || !children.some(line => line.who.includes(step.from) && line.who.includes(step.to))));
  const lines = [...others, ...siblings(apart)].flatMap(line => split(line, sexOf));

  const people = [...new Set(faced.flatMap(step => [step.from, step.to]))];
  const alone = (slug: string, among: readonly string[]) => among.every(other => other === slug || firstName(fullName(other)) !== firstName(fullName(slug)));
  const fathered = (slug: string) => children.some(line => line.who.includes(slug) && line.of.some(of => sexOf(of) === 'MALE'));
  const called = (slug: string) => (fathered(slug) && alone(slug, people) ? firstName(fullName(slug)) : fullName(slug));
  const child = (slug: string, line: Said) => (line.of.some(of => sexOf(of) === 'MALE') && alone(slug, line.who) ? firstName(fullName(slug)) : called(slug));

  return lines.sort((a, b) => b.who.length - a.who.length || Number(b.of.includes(PROPHET_AGENT)) - Number(a.of.includes(PROPHET_AGENT))).map(line => {
    const names = joined(line.who.map(slug => (line.kind === 'child' ? child(slug, line) : called(slug))));
    const sexes = line.who.map(sexOf);
    if (!line.of.length) return `${names} ${only(sexes, 'FEMALE') ? 'أخوات' : 'إخوة'}${line.doubt}`;
    return `${names} ${sharedTie(line.kind, sexes, line.kin)} ${joined(line.of.map(slug => genitive(called(slug))))}${line.doubt}`;
  });
}
