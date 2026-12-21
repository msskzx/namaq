import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findHadith, type SahihText } from '../sahih';
import stories from '../data/events/stories.json';
import { drawnReport, drawnRoute, reportHadith, speakerChip, type AppReport, type AppStory } from './story';

const report = (speaker: { name: string; who?: string }): AppReport => ({ cite: '', url: '', moments: [{ title: '', text: 'ما بي رغبة', people: [], turns: [{ text: 'ما بي رغبة', speaker }] }] });

describe("a speaker's chip", () => {
  it('keeps the word the text calls the speaker by and puts who that is beside it (owner, 2026-12-12)', () => {
    expect(speakerChip(report({ name: 'أمّنا', who: 'أم أبي ذر' }), 'أمّنا')).toBe('أمّنا · أم أبي ذر');
    expect(speakerChip(report({ name: 'هرقل' }), 'هرقل')).toBe('هرقل');
  });
});

describe('a story told with speakers', () => {
  it('draws its bubbles on the Sahih hadith page too, because its words are one whole route of that hadith (owner, 2026-12-21)', () => {
    const sahih = (book: 'bukhari' | 'muslim') => JSON.parse(readFileSync(join(__dirname, `../../data/hadith/sahih/${book}.json`), 'utf8')) as SahihText;
    const books = { bukhari: sahih('bukhari'), muslim: sahih('muslim') };
    const drawn = (stories as unknown as AppStory[]).flatMap(story => story.reports.filter(drawnReport).flatMap(told => {
      const cited = reportHadith(told);
      return cited ? [{ story: story.slug, told, routes: findHadith(books[cited.book], cited.n)?.hadith.routes ?? [] }] : [];
    }));
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.filter(({ told, routes }) => drawnRoute(told, routes) < 0).map(({ story, told }) => `${story} ${told.cite}`)).toEqual([]);
  });

  it('is drawn on no route whose words differ from it', () => {
    const told: AppReport = { cite: '', url: '', moments: [{ title: '', text: 'فقال: نعم', people: [], turns: [{ text: 'فقال: نعم' }] }] };
    expect(drawnRoute(told, [{ text: 'حدثنا فلان' }, { text: 'فقال:  نعم' }])).toBe(1);
    expect(drawnRoute(told, [{ text: 'فقال: لا' }])).toBe(-1);
    expect(drawnRoute({ ...told, moments: [{ ...told.moments[0], turns: [] }] }, [{ text: 'فقال: نعم' }])).toBe(-1);
  });
});
