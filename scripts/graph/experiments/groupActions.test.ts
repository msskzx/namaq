import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import { canonical, digest } from '../assembly/records';
import { sqliteWriter } from '../writers/sqlite';
import { actionsAt, groupActions } from './groupActions';

const sender = { kind: 'PERSON', key: 'prophet-muhammad', scope: 'shared', wording: 'رسول الله' };
const men = { kind: 'GROUP', key: 'ansar-party', scope: 'event', wording: 'رهطًا من الأنصار' };
const sent = { kind: 'SENT', occurrence: 'dispatch', from: sender, to: men };
const mission = {
  event: 'the-killing-of-abu-rafi', name: 'قتل أبي رافع',
  anchor: '2/14-p2', hash: '981d0b0cef616475f55ea161c8dc4336dda8bf1af9a7c3115001fd26638377c7',
  quote: 'وقال زكريا بن أبي زائدة، عن أبي إسحاق، عن البراء، قال: بعث رسول الله -صلى الله عليه وسلم- رهطًا من الأنصار إلى أبي رافع',
  actions: [sent],
};
const party = { ...men, wording: 'رجالًا من الأنصار' };
const leader = { kind: 'PERSON', key: 'ibn-atik', scope: 'event', wording: 'عبد الله -يعني ابن عتيك' };
const secondRoute = {
  ...mission, anchor: '2/14-p3', hash: 'e1a2e44501bf47c516021b51e3e33c206a3637ee0734bd43aec3cab895a71c87',
  quote: 'وقال إسرائيل، عن أبي إسحاق، عن البراء: بعث رسول الله -صلى الله عليه وسلم- إلى أبي رافع رجالًا من الأنصار، عليهم عبد الله -يعني ابن عتيك',
  actions: [{ ...sent, to: party }, { kind: 'COMMANDED', occurrence: 'leader', from: leader, to: party }],
};
const archers = { ...men, key: 'archers', wording: 'الرماة' };
const commander = { ...sender, key: 'abdullah-ibn-jubayr', wording: 'عبد الله بن جبير' };
const uhud = {
  event: 'uhud', name: 'أحد', anchor: '1/397-p5',
  hash: '7d6a887e82fb4a629e45b3f450bb2218167fdb83ffb7fd5e4ea55414a33b6cd3',
  quote: 'وقال زهير بن معاوية: حدثنا أبو إسحاق، قال: سمعت البراء يحدث قال: جعل رسول الله صلى الله عليه وسلم على الرماة يوم أحد, وكانوا خمسين, عبد الله بن جبير',
  actions: [
    { kind: 'COMMANDED', occurrence: 'leader', from: commander, to: archers },
  ],
};
const attendance = {
  ...uhud, anchor: '1/398-p1', hash: '8333a3d9ec7a569ebcb4aadd87b0b04c94d3d04f057055944deb9b93bca553f2',
  quote: 'فقال أصحاب عبد الله بن جبير: الغنيمة، أي قوم، الغنيمة ظهر أصحابكم فما تنتظرون؟ فقال عبد الله لهم: أنسيتم ما قال لكم',
  actions: [
    { kind: 'PARTICIPATED_IN', occurrence: 'archers', from: { ...archers, wording: 'أصحاب عبد الله بن جبير' } },
    { kind: 'PARTICIPATED_IN', occurrence: 'commander', from: commander },
  ],
};

const riders = {
  event: 'banu-lihyan', name: 'بنو لحيان', anchor: '2/5-p3',
  hash: '540386516688899f6662f83f7e89420812f9eea9912734e9af76d7f874037de5',
  quote: 'ثم أقام رسول الله -صلى الله عليه وسلم- بالمدينة ذا الحجة والمحرم وصفرًا وشهري ربيع، وخرج في جمادى الأولى إلى بني لحيان يطلب بأصحاب الرجيع: خبيب بن عدي وأصحابه، وأظهر أنه يريد الشام ليصيب من القوم غرة، فوجدهم قد حذروا وتمنعوا في رؤوس الجبال، فقال: لو أنا هبطنا عسفان لرأى أهل مكة أنا قد جئنا مكة. فهبط في مائتي راكب من أصحابه حتى نزل عسفان. ثم بعث فارسين من أصحابه',
  actions: [{ ...sent, to: { ...men, key: 'riders', wording: 'فارسين من أصحابه' } }],
};

it('keeps an unnamed party without inferring command, members, killing or sender attendance', () => {
  const graph = groupActions([mission]);
  expect(graph.relations.map(edge => edge.kind)).toEqual(['SENT']);
  expect(graph.entities.filter(row => row.kind === 'PERSON').map(row => row.id)).toEqual([keyOf('PERSON', sender.key)]);
  expect(graph.entities.find(row => row.id === graph.relations[0].to)?.kind).toBe('GROUP');
});

async function roundTrip(graph: ReturnType<typeof groupActions>) {
  const dir = mkdtempSync(join(tmpdir(), 'namaq-actions-'));
  try {
    const { entities, relations, evidence, ...header } = graph;
    const build = digest(canonical(graph));
    await sqliteWriter.write(dir, header, build, [
      { kind: 'entities', records: entities }, { kind: 'relations', records: relations }, { kind: 'evidence', records: evidence },
    ]);
    const saved = sqliteWriter.read(dir, build);
    expect(saved).toEqual(graph);
    return saved;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

it('retrieves the same event-specific action in both directions after SQLite and preserves the two routes', async () => {
  const graph = groupActions([mission, secondRoute, uhud, attendance, riders]);
  const saved = await roundTrip(graph);
  const event = keyOf('EVENT', mission.event);
  const dispatch = actionsAt(saved, event, keyOf('PERSON', sender.key));
  expect(dispatch).toHaveLength(1);
  const other = actionsAt(saved, keyOf('EVENT', riders.event), keyOf('PERSON', sender.key));
  expect(other).toHaveLength(1);
  expect(other[0].id).not.toBe(dispatch[0].id);
  expect(other[0].to).not.toBe(dispatch[0].to);
  const group = actionsAt(saved, event, dispatch[0].to);
  expect(group).toContainEqual(dispatch[0]);
  const command = group.find(row => row.kind === 'COMMANDED')!;
  expect(command.from).toBe(keyOf('PERSON', 'local', event, leader.key));
  const route = (anchor: string) => saved.witnesses!.find(w => 'paragraphs' in w.payload &&
    w.payload.paragraphs[0].anchor === anchor)!.id;
  expect(dispatch[0].evidence).toEqual([route(mission.anchor), route(secondRoute.anchor)]);
  expect(command.evidence).toEqual([route(secondRoute.anchor)]);
  for (const [anchor, wording] of [[mission.anchor, men.wording], [secondRoute.anchor, party.wording]]) {
    expect(saved.witnesses!.find(w => w.id === route(anchor))?.payload).toMatchObject({
      mentions: expect.arrayContaining([{ entity: dispatch[0].to, wording }]),
    });
  }
  expect(other[0].evidence).toEqual([route(riders.anchor)]);
  const battle = keyOf('EVENT', uhud.event);
  expect(actionsAt(saved, battle, dispatch[0].to)).toEqual([]);
  const captain = keyOf('PERSON', commander.key);
  const ties = actionsAt(saved, battle, captain);
  expect(ties.find(row => row.kind === 'COMMANDED')?.to).toBe(keyOf('GROUP', 'local', battle, archers.key));
  expect(ties.find(row => row.kind === 'PARTICIPATED_IN')).toMatchObject({ to: battle, evidence: [route(attendance.anchor)] });
});

it('rejects a reused occurrence with different actors and unsupported endpoints', () => {
  const changed = { ...sent, to: { ...men, key: 'other' } };
  expect(() => groupActions([{ ...mission, actions: [sent, changed] }])).toThrow(/Conflicting occurrence/);
  expect(() => groupActions([{ ...mission, actions: [{ ...sent, from: leader }] }])).toThrow(/wording/);
  expect(() => groupActions([{ ...mission, quote: 'غير مذكور' }])).toThrow(/quote/);
  expect(() => groupActions([{ ...mission, actions: [{ ...sent, from: { ...sender, kind: 'EVENT' } }] }])).toThrow();
});

it('preserves separate clauses of one paragraph as separate evidence', async () => {
  const dispatch = { ...secondRoute, quote: secondRoute.quote.split('، عليهم')[0], actions: [secondRoute.actions[0]] };
  const command = { ...secondRoute, quote: 'رجالًا من الأنصار، عليهم عبد الله -يعني ابن عتيك', actions: [secondRoute.actions[1]] };
  const saved = await roundTrip(groupActions([dispatch, command]));
  for (const reading of [dispatch, command]) {
    const edge = saved.relations.find(row => row.kind === reading.actions[0].kind)!;
    expect(edge.evidence).toHaveLength(1);
    expect(saved.witnesses!.find(row => row.id === edge.evidence[0])?.payload).toMatchObject({ basis: reading.quote });
  }
});

it('stress-tests occurrence IDs with a synthetic duplicate inside one event', async () => {
  const sample = { ...mission, event: 'synthetic', actions: [sent, { ...sent, occurrence: 'repeat' }] };
  const saved = await roundTrip(groupActions([sample]));
  const edges = actionsAt(saved, keyOf('EVENT', sample.event), keyOf('PERSON', sender.key));
  expect(edges).toHaveLength(2);
  expect(edges[0].to).toBe(edges[1].to);
  expect(edges[0].id).not.toBe(edges[1].id);
});
