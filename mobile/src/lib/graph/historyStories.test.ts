import { expect, it } from 'vitest';
import type { GraphEvent } from './events';
import type { GraphStory } from './stories';
import { storyView } from './historyStories';

it('pools cited revelation ranges by attribution and keeps recitation separate on the same verses', () => {
  const event = JSON.stringify(['EVENT', 'story']);
  const link = (kind: string, key: string) => ({
    id: kind + key, kind, source: JSON.stringify(['AYAH', key]), target: event, evidence: kind === 'RECITED_IN' ? ['د', 'هـ'] : ['أ', 'ب', 'ج'], qualifiers: [],
  });
  const links = ['REVEALED_ABOUT', 'RECITED_IN'].flatMap(kind => ['1:1', '1:2'].map(key => link(kind, key)));
  const record: GraphEvent = {
    id: event, category: 'story', label: 'خبر', pin: null, pinEdge: null, links, facts: [], attestations: [],
    moments: [], years: [], roster: [],
  };
  function report(kind: 'REVEALED_ABOUT' | 'RECITED', quote: string, page: number, attribution?: string): GraphStory['reports'][number] {
    const span = { start: 0, end: quote.length, quote };
    return {
      ...span, event, id: quote, name: 'خبر', origin: 'catalog', witness: quote, hash: quote, report: quote, route: 0,
      sourceHash: quote, chainText: quote, source: { slug: 'siyar', volume: 1, volumeLabel: 'السيرة', page, url: '' }, hadith: undefined,
      moments: [], verses: [{ ...span, kind, from: '1:1', to: '1:2', attribution }],
    };
  }
  const story: GraphStory = {
    event, ordinal: 0, chapter: '', tags: [], name: 'خبر', search: '', selections: [], place: undefined, when: undefined,
    reports: [report('REVEALED_ABOUT', 'أ', 1, 'عنده'), report('REVEALED_ABOUT', 'ب', 2, 'عنده'),
      report('REVEALED_ABOUT', 'ج', 3, 'عند غيره'), report('RECITED', 'د', 4), report('RECITED', 'هـ', 5)],
  };
  const read = () => storyView(story, record, slug => ({ slug, name: slug }), () => []).ayat;
  expect(read().map(range => [range.kind, range.refs.map(ref => ref.text)])).toEqual([
    ['REVEALED_ABOUT', ['أ', 'ب']], ['REVEALED_ABOUT', ['ج']], ['RECITED', ['د', 'هـ']],
  ]);
  const recited = read().find(range => range.kind === 'RECITED')!;
  expect(recited.reports.map(report => report.isnad)).toEqual(['د', 'هـ']);
  expect(recited.reports.map(report => report.cite)).toEqual(recited.refs.map(ref => ref.cite));
  record.links = links.map(edge => edge.id === 'RECITED_IN1:2' ? { ...edge, evidence: ['أ'] } : edge);
  expect(read).toThrow('Missing story verse 1:2');
  record.links = links.filter(edge => edge.id !== 'REVEALED_ABOUT1:2');
  expect(read).toThrow('Missing story verse 1:2');
});
