import { objections } from './reportJudgment';
import { describe, expect, it } from 'vitest';
import { loadModel } from './load';
import { closureOf, lapsedReviews, revisionOf, type ReviewRecord } from './review';

const scholar = { reviewer: 'test-scholar', qualification: 'test', date: '2026-01-01' };

function setup() {
  const folders = loadModel('.');
  const folder = folders.find((each) => each.work.slug === 'siyar-alam-al-nubala')!;
  const file = folder.units.find((u) => u.unit.id === 'siyar-v4-3-az-zubayr')!;
  const review = (id: string): ReviewRecord => ({
    record: id,
    revision: revisionOf(
      folder,
      file,
      file.assertions.find((a) => a.id === id)!,
      '.',
    ),
    ...scholar,
  });
  return { folders, folder, file, review };
}

describe('revisionOf', () => {
  it('is stable for unchanged records and differs between assertions', () => {
    const { folder, file } = setup();
    const [a, b] = file.assertions;
    expect(revisionOf(folder, file, a, '.')).toBe(revisionOf(folder, file, a, '.'));
    expect(revisionOf(folder, file, a, '.')).not.toBe(revisionOf(folder, file, b, '.'));
  });

  it('changes when a record in the closure changes', () => {
    const { folder, file } = setup();
    const name = file.assertions.find((a) => a.id === 'a_name')!;
    const before = revisionOf(folder, file, name, '.');
    file.identifications.find((i) => i.id === 'i_zb')!.agent = 'someone-else';
    expect(revisionOf(folder, file, name, '.')).not.toBe(before);
  });

  it('changes when the rendered text of a span changes, and ignores unrelated records', () => {
    const { folder, file } = setup();
    const child = file.assertions.find((a) => a.id === 'a_child')!;
    const before = revisionOf(folder, file, child, '.');
    file.assertions.find((a) => a.id === 'a_age8')!.value = { parsed: 9, spans: ['sp_age8'] };
    expect(revisionOf(folder, file, child, '.')).toBe(before);
    file.spans.find((s) => s.id === 'sp_zb2')!.exact = 'ابْنِ قُصَيِّ بنِ كِلاَبِ بنِ مُرَّةَ';
    expect(
      revisionOf(
        folder,
        file,
        file.assertions.find((a) => a.id === 'a_name')!,
        '.',
      ),
    ).not.toBe(before);
  });
});

describe('lapsedReviews', () => {
  it('lists a review whose record changed since, and a review of a record that is gone', () => {
    const { folders, file, review } = setup();
    const reviews = [review('a_name'), review('a_age16')];
    expect(lapsedReviews(folders, reviews, '.')).toEqual([]);
    file.assertions.find((a) => a.id === 'a_age16')!.value = { parsed: 17, spans: ['sp_age16'] };
    expect(lapsedReviews(folders, reviews, '.').map((r) => r.record)).toEqual(['a_age16']);
    expect(lapsedReviews(folders, [{ ...review('a_name'), record: 'gone' }], '.')).toHaveLength(1);
  });
});

describe('what lapses a review', () => {
  it('lapses when the work author, the unit, the edition or the witness flags change', () => {
    const { folder, file } = setup();
    const name = file.assertions.find((a) => a.id === 'a_name')!;
    const before = revisionOf(folder, file, name, '.');
    for (const change of [
      () => (folder.work.author = 'someone-else'),
      () => (file.unit.numbers = { printed: '4' }),
      () => (folder.editions[0].printing = 'fourth'),
      () => (folder.witnesses[0].checkedAgainstPrint = true),
    ]) {
      const snapshot = structuredClone({
        w: folder.work,
        u: file.unit,
        e: folder.editions,
        s: folder.witnesses,
      });
      change();
      expect(revisionOf(folder, file, name, '.')).not.toBe(before);
      Object.assign(folder.work, snapshot.w);
      file.unit = snapshot.u;
      folder.editions = snapshot.e;
      folder.witnesses = snapshot.s;
    }
  });

  it('does not lapse when a span is re-anchored to the same rendered text', () => {
    const { folder, file } = setup();
    const name = file.assertions.find((a) => a.id === 'a_name')!;
    const before = revisionOf(folder, file, name, '.');
    const span = file.spans.find((s) => s.id === 'sp_zb1')!;
    span.prefix = '٣ - ';
    span.suffix = ' * (ع)';
    expect(revisionOf(folder, file, name, '.')).toBe(before);
  });
});

describe('a mention resolved by the standing rule', () => {
  it('puts the resolved agent in the closure, so changing the list lapses the review', () => {
    const { file } = setup();
    const cousin = file.assertions.find((a) => a.id === 'a_cousin')!;
    expect(closureOf(file, cousin).standing).toEqual({ m_prophet2: 'prophet-muhammad' });
    file.identifications.push({
      id: 'i_x',
      mention: 'm_prophet2',
      agent: 'someone',
      basis: [{ span: 'sp_zb_heading', role: 'SAME_WORK_EXPLICIT' }],
      status: 'PROPOSED',
    });
    expect(closureOf(file, cousin).standing).toEqual({});
  });
});

it('invalidates a reading when the author’s judgment changes independently of its support', () => {
  const files = loadModel('.').flatMap(folder=>folder.units.map(file=>({folder,file})));
  const examples = files.flatMap(({folder,file})=>file.assertions.filter(a=>objections(file,a).length)
    .map(assertion=>({folder,file,assertion})));
  expect(examples.length).toBeGreaterThan(0);
  for (const {folder,file,assertion} of examples) {
    const before = revisionOf(folder,file,assertion,'.');
    const changed = structuredClone(file);
    const judgment = changed.statements.find(s=>objections(file,assertion).includes(s.id))!;
    judgment.spans = changed.statements.find(s=>assertion.restsOn.includes(s.id))!.spans;
    expect(revisionOf(folder,changed,assertion,'.')).not.toBe(before);
  }
});
