import { describe, expect, it } from 'vitest';
import stories from '../data/events/stories.json';
import { PROPHET_LABEL } from '../hadith';
import { drawnReport, type AppStory } from '../stories/story';
import { filmWords, hadithFilm } from './hadithFilm';

const letters = (text: string) => text.replace(/\s+/gu, '');
const drawn = (stories as unknown as AppStory[]).flatMap(story => story.reports.filter(drawnReport).map(report => ({ story, report })));
const film = ({ story, report }: (typeof drawn)[number]) => hadithFilm(report, story.name, report.cite, 4);

describe('a hadith video', () => {
  it('shows every word of the report once, in its printed order, the isnad included (owner, 2026-12-21)', () => {
    expect(drawn.length).toBeGreaterThan(0);
    const differ = drawn.filter(one => filmWords(film(one)).join('') !== letters([one.report.isnad ?? '', ...one.report.moments.map(moment => moment.text)].join(' ')));
    expect(differ.map(({ story }) => story.slug)).toEqual([]);
  });

  it('runs the isnad into the first words of the story rather than setting it apart (owner, 2026-12-21)', () => {
    const opened = drawn.filter(({ report }) => report.isnad).map(film);
    expect(opened.length).toBeGreaterThan(0);
    for (const one of opened) expect(one.blocks[0]?.kind).toBe('narration');
  });

  it('names the Prophet ﷺ first among its speakers (owner, 2026-12-21)', () => {
    const withHim = drawn.map(film).filter(one => one.cast.some(member => member.label === PROPHET_LABEL));
    expect(withHim.length).toBeGreaterThan(0);
    for (const one of withHim) expect(one.cast[0]?.label).toBe(PROPHET_LABEL);
  });

  it('starts the last scene on a page of its own, as the share pictures do (owner, 2026-11-21)', () => {
    const tails = drawn.filter(({ report }) => report.moments.length > 1).map(film);
    expect(tails.length).toBeGreaterThan(0);
    for (const one of tails) expect(one.blocks.filter(block => block.tail)).toHaveLength(1);
  });

  it('gives each speaker one chip and one colour under every printed name, never the Prophet\'s ﷺ colour to another (owner, 2026-12-21)', () => {
    const wrong = drawn.flatMap((one) => {
      const { cast, blocks } = film(one);
      return blocks.flatMap(block => (block.kind !== 'turn' ? [] : [cast.find(member => member.who === block.who)]))
        .filter(member => !member || (member.slot === 0 && member.label !== PROPHET_LABEL)).map(() => one.story.slug);
    });
    expect([...new Set(wrong)]).toEqual([]);
  });
});
