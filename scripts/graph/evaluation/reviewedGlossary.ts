import { deepStrictEqual, strictEqual } from 'node:assert';
import { revision } from '../../../src/lib/knowledge/closure';
import type { Fact } from '../../../src/lib/knowledge/types';
import type { Witness } from '../assembly/books';
import { canonical, digest, type Graph } from '../assembly/records';
import { glossarySnapshot } from './glossarySnapshot';

const checked = new Map([
  ['itqan-v1-hadari-safari', 'a_nahl_1_at', '0ea4f6ccc41c7cc2b6e0b9af414b9e51b02752fb265626d5ede83a86ba4a5816'],
  ['itqan-v1-hadari-safari', 'a_nahl_2_during', '238eb7d280e124d11e81903afb0cecaa410178261f57a04932d82a8182e349c4'],
  ['siyar-v4-63-saad-ibn-al-rabi', 'a_recovered', '12a5590d2b59a3873d561f4828316af8867ba33f93326b1b02b49eda811cdddd'],
  ['siyar-v5-9-hatib', 'a_recovered', 'ed6092675352641cd81be89016e9396c0cfe7401c5b07ffe0cc0d4534a2351fa'],
  ['siyar-v6-79-muhammad-ibn-hatib', 'a_mh_harith_father', '63a39d78a644a9b58aca640030c6ab854167ec0f62e3ab150e266153634f1fb1'],
].map(([unit, assertion, checkedRevision]) => [JSON.stringify(['assertion', unit, assertion]),
  { checkedRevision, verification: 'CHECKED' as const, ...unit === 'itqan-v1-hadari-safari' && { status: 'DISPUTED' as const } }]));

const disputedDeaths = new Map([
  ['siyar-v5-18-fatimah', 'a_ft_age28', 'f3999550a1c60177aad806b18ec93f9e55f9903e3b46ff5009bfc8260a9c4656'],
  ['siyar-v5-18-fatimah', 'a_ft_age29', 'a10a7d3bab4b392142bf5ef9d9ccb3d948e113b20137026b86cee0b4dcea0c28'],
  ['siyar-v5-27-maymunah', 'a_my_d61', 'e31402efec018972a9fbc78ab913505afda359ff131ccf490db98072d09033c0'],
  ['siyar-v5-27-maymunah', 'a_my_age80', 'eaa3df355c04f6bb4f6c5af6f8c75f651f3f6b34d50982c17e32dd901bf1b6dd'],
  ['siyar-v5-40-sawdah', 'a_sw_d54', '5d3e68abe1865d8fd14d46cefe96b598b01515146d1340e00eb35834beee989e'],
  ['siyar-v5-68-abu-al-darda', 'a_dr_died31', 'ede01e4cb442270e073f3c0df9dfb759853516f7756917b0d583fb9e7aea14af'],
  ['siyar-v5-87-abu-qatadah', 'a_70', 'e37ade91edd560c64d0ac644e6cff1e377d61e59966cf0844ff686dc87d4da28'],
  ['siyar-v5-92-abd-al-rahman-ibn-abi-bakr', 'a_19', 'dc122e8bbe4ce33ab17a12b93f0b6194e0fbad5eaba64f9caed7d32bfc6ab712'],
  ['siyar-v6-28-abu-said', 'a_as60', 'd4ff605ab2a4c8c0d8cae317e88093b602f6ca99e8cfb594fed5e4480ddad801'],
  ['siyar-v6-36-jabir-samurah', 'a_js59', '5f1a56ee456caa71b45f40ee259fc8348c7f9532d0cf684c8646133be12d34ae'],
  ['siyar-v6-47-hasan', 'a_hs111', '1b19db93aaacb728169909996674a66298b5740cf4b077d4a5e87d7e8933988d'],
  ['siyar-v6-53-ibn-az-zubayr', 'a_iz106', '3bcf8b6d5356cdcfd72f66812e99303cce3655276a35afdb870377d1bdee4a29'],
  ['siyar-v6-8-ibn-abi-sarh', 'a_sa_d59', 'e36bf559ade5a415b609b5b00b15d6bf0a5bf7e58cd63fd68b5c7c9d8cdb5677'],
  ['siyar-v6-80-as-saib-ibn-yazid', 'a_sy_d80', '665ec3e8df5e22db3913cee0617984c94acb806df09c17d9885b1e18711b0c88'],
].map(([unit, assertion, checkedRevision]) => [JSON.stringify(['assertion', unit, assertion]), checkedRevision]));

const setAside = new Map([
  { unit: 'siyar-khulafa-sanah-15', judgment: 'st_wahm', readings: [
    ['a_qil_yarmuk_year', '5dbef1b7f6f256fe2734ba664541ef8f7e0afe385d79bd0dbd6653fc4e63cd52'],
  ] },
  { unit: 'siyar-sira-sanah-5', judgment: 'st_11', readings: [
    ['a_banu_qurayzah_year_2', 'ec9be8d5e4d2a92aafa849ab3af16e7d023a92a77db344b4eca153ca770a76b4'],
    ['a_khandaq_year_2', 'fe7374fdb80c7d688993cbd3a4bffc1511c873799dc0325ef292dee14413bdb5'],
  ] },
  { unit: 'siyar-sira-sanah-7', judgment: 'st_5', readings: [
    ['a_khaybar_year_2', 'd10079dd1110952e79f1a59d21af97dc5794a3f61236adf9a53fe6c995f49f08'],
  ] },
  { unit: 'siyar-v4-76-bilal', judgment: 'st_bl_munkar', report: 'r_bl_darda', readings: [
    ['a_bl_li_dar', 'ea6b08cc372d57b72b0c80acae0cb5a77b19c15e6d93a99b7b8a2c209dba2cfb'],
    ['a_bl_li_sham', '7c69396b9b3d1206ca0f4193228f957d39c2af4d503d2a20fb396b78589c7d4f'],
    ['a_bl_we_mad', 'fcb7dcaf9fb5580853f292d0ac28326ece37d1f595d01bee7e313230a04fcbe3'],
  ] },
].flatMap(({ unit, judgment, report, readings }) => {
  const scope = report
    ? { report, target: { kind: 'report' as const } }
    : { target: { kind: 'readings' as const, ids: readings.map(([id]) => id) } };
  return readings.map(([id, checkedRevision]) =>
    [JSON.stringify(['assertion', unit, id]), { judgment, scope, checkedRevision }] as const);
}));

const expeditions = new Map([
  ['the-commander-and-the-fire', 'SARIYYAH'],
  ['the-naming-of-dhat-al-riqa', 'GHAZWAH'],
].map(([slug, value]) => {
  const event = JSON.stringify(['EVENT', slug]);
  const id = (predicate: string) => JSON.stringify(['classification', event, predicate, value]);
  return [id('event.type'), id('event.kind')];
}));

export function reviewedClassification(fact: Fact): Fact {
  const id = expeditions.get(fact.id);
  if (!id) return fact;
  strictEqual(fact.predicate, 'event.type');
  return { ...fact, id, predicate: 'event.kind' };
}

export function reviewedWitness({ id, hash, payload }: Witness) {
  strictEqual(hash, digest(canonical(payload)), id);
  let updated;
  if ('rules' in payload && 'place' in payload) {
    strictEqual(payload.rules, '2ad059d8d35ad89ed7b59069a3d1a3ff50bdece784210dec85cb87930c558166');
    updated = { ...payload, rules: '3d96bf4b03b0432e00c9e26e2234eeff8764e44ab82a9e5e791ed8e9a03ca329' };
  } else if ('paragraphs' in payload && ['ghazwah-al-abwa', 'ghazwah-as-sawiq'].some(slug =>
    payload.event === JSON.stringify(['EVENT', slug]))) {
    const { type, ...rest } = payload;
    strictEqual(type, 'GHAZWAH');
    updated = { ...rest, expedition: type };
  } else return { id, hash };
  return { id, hash: digest(canonical(updated)) };
}

type FrozenPassage = (id: number) => unknown;

export function reviewedEvidence(row: Graph['evidence'][number], passage: FrozenPassage) {
  const { evidence } = row;
  const migration = setAside.get(evidence.id);
  if (migration) {
    type Frozen = typeof evidence & {
      judgments: (Omit<typeof evidence.statements[number], 'quotes'> & { quotes: number[] })[];
      assertion: { rejectedBy: string[] };
    };
    const { judgments, assertion: { rejectedBy, ...assertion }, ...rest } = evidence as Frozen;
    deepStrictEqual(rejectedBy, [migration.judgment]);
    deepStrictEqual(judgments.map(v => v.statement.id), [migration.judgment]);
    const [stored] = judgments;
    strictEqual(stored.quotes.length, stored.statement.spans.length);
    const quotes = stored.statement.spans.map((span, index) => {
      const id = JSON.stringify(['span', evidence.unit.id, span]);
      const matches = evidence.citations.filter(c => c.id === id);
      strictEqual(matches.length, 1, id);
      const pointer = stored.quotes[index];
      strictEqual(Number.isSafeInteger(pointer), true, id);
      deepStrictEqual(passage(pointer), matches[0], 'Wrong frozen passage ' + id);
      return matches[0];
    });
    const verdict = { ...stored, quotes };
    const restored = { ...evidence, judgments: [verdict] };
    strictEqual(row.hash, revision(restored), evidence.id);
    deepStrictEqual(evidence.statements.map(s => s.statement.id), assertion.restsOn);
    if (migration.scope.report) {
      for (const support of evidence.statements) strictEqual(support.statement.report, migration.scope.report);
    }
    const updated: typeof evidence = {
      ...rest,
      assertion: { ...assertion, verification: 'CHECKED', checkedRevision: migration.checkedRevision },
      reportJudgments: [{
        judgment: migration.judgment, effect: 'SET_ASIDE', ...migration.scope,
        matched: assertion.restsOn, reach: 'all', verdict, affected: evidence.statements,
      }],
    };
    return { evidence: updated, hash: revision(updated) };
  }
  strictEqual(row.hash, revision(evidence), evidence.id);
  const patch = checked.get(evidence.id);
  const checkedRevision = disputedDeaths.get(evidence.id);
  if (!patch && !checkedRevision) return row;
  const updated = { ...evidence, assertion: { ...evidence.assertion, ...patch } };
  if (checkedRevision) {
    const [support, ...counterEvidence] = evidence.assertion.restsOn;
    updated.assertion = { ...evidence.assertion, verification: 'CHECKED', checkedRevision, restsOn: [support], counterEvidence };
    updated.statements = evidence.statements.slice(0, 1);
    updated.counterEvidence = evidence.statements.slice(1);
  }
  return { evidence: updated, hash: revision(updated) };
}

export function verifyCandidate(graph: Graph) {
  for (const row of graph.evidence) strictEqual(row.hash, revision(row.evidence), row.evidence.id);
  for (const row of graph.witnesses ?? []) strictEqual(row.hash, digest(canonical(row.payload)), row.id);
}

export function reviewedSnapshot(graph: Graph, passage: FrozenPassage) {
  const frozen = glossarySnapshot(graph, false);
  strictEqual(frozen.digest, '6a86a7cdeea911419093ee9e27e365f696d9b7ccb6356c88f2e7e089e328df05', 'Expected frozen 48f090457');
  const evidence = graph.evidence.map(row => reviewedEvidence(row, passage));
  const entities = graph.entities.map(entity => ({ ...entity, facts: entity.facts.map(reviewedClassification) }));
  return glossarySnapshot({ entities, evidence, relations: graph.relations, witnesses: graph.witnesses?.map(reviewedWitness) }, false);
}
