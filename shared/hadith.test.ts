import { describe, expect, it } from 'vitest';
import forty from './data/hadith/forty.json';
import units from './data/hadith/units.json';
import storiesFile from './data/events/stories.json';
import { reportLines, type AppStory } from './stories/story';
import { bubbleSides, COLLECTOR, PROPHET_AGENT, PROPHET_LABEL, speakerLabel, printedIsnad, recordedIn, sceneSlots, sceneSpeakers, searchForty, splitLead, type AppForty, type AppHadith, type ChainView, type SceneView } from './hadith';

const ENTRIES = (forty as AppForty).entries;

describe('searchForty', () => {
  it('finds a hadith by its words whatever their marks or hamzas, and by its Companion', () => {
    const niyyat = searchForty(ENTRIES, 'انما الاعمال بالنيات');
    expect(niyyat.map(entry => entry.n)).toContain(1);
    expect(searchForty(ENTRIES, 'عمر بن الخطاب').length).toBeGreaterThan(0);
    expect(searchForty(ENTRIES, 'كلمة لا توجد في الأربعين ابدا')).toEqual([]);
  });

  it('lists them all while nothing is typed', () => {
    expect(searchForty(ENTRIES, '  ')).toHaveLength(ENTRIES.length);
  });
});

describe('recordedIn («من أخرجه»)', () => {
  it('lists exactly the books al-Nawawi names, in his order, each with its number where we hold the record', () => {
    for (const entry of ENTRIES) {
      const boxes = recordedIn(entry);
      expect([...new Set(boxes.map(box => box.name))], `${entry.n}`).toEqual(entry.named);
      for (const record of entry.records.filter(each => entry.named.includes(COLLECTOR[each.book]) && !each.from)) {
        expect(boxes.some(box => box.key === `${record.book}:${record.number}`), `${entry.n}: ${record.book} ${record.number}`).toBe(true);
      }
      for (const record of entry.records.filter(each => each.from)) {
        expect(boxes.some(box => box.key === `${record.book}:${record.number}`), `${entry.n}: ${record.book} ${record.number} is another narrator's report`).toBe(false);
      }
    }
  });

  it('leaves out a book al-Nawawi does not name, though we hold its record (no. 19, عبد بن حميد)', () => {
    const entry = ENTRIES.find(each => each.records.some(record => !each.named.includes(COLLECTOR[record.book])))!;
    expect(recordedIn(entry).map(box => box.name)).toEqual(entry.named);
  });

  it('lists every Sahih record of a hadith, so a Sahih page always finds itself in its own list', () => {
    for (const entry of ENTRIES) for (const record of entry.records.filter(each => each.book === 'bukhari' || each.book === 'muslim')) {
      expect(recordedIn(entry).some(box => box.key === `${record.book}:${record.number}`), `${entry.n}: ${record.book} ${record.number}`).toBe(true);
    }
  });

  it('gives a Muslim number once, however many routes are printed under it', () => {
    const many = ENTRIES.find(entry => entry.records.filter(record => record.book === 'muslim').length > 1)!;
    const numbers = recordedIn(many).filter(box => box.name === 'مسلم').map(box => box.number);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

});

const turn = (speaker: string, agent?: string) => ({ kind: 'turn' as const, speaker, agent, text: '' });
const SCENES = (units as AppHadith).units.flatMap(unit => unit.reports.map(report => report.scenes));

describe('the colours of a scene\'s speakers', () => {
  it('gives the Prophet ﷺ the first colour and the first chip, even when someone else speaks before him', () => {
    const scene: SceneView = { ordinal: 1, lines: [turn('رجل'), turn('رسول الله', PROPHET_AGENT), turn('عمر')] };
    expect(sceneSlots([scene], sceneSpeakers(scene.lines).length + 1)[0].get('رسول الله')).toBe(0);
    expect(sceneSpeakers(scene.lines).map(one => one.speaker)).toEqual(['رسول الله', 'رجل', 'عمر']);
  });

  it('never gives two speakers of one scene the same colour while there are colours enough, nor anyone else the Prophet\'s', () => {
    for (const scenes of SCENES) {
      const enough = 1 + Math.max(...scenes.map(scene => sceneSpeakers(scene.lines).length));
      for (const [i, slots] of sceneSlots(scenes, enough).entries()) {
        const speakers = sceneSpeakers(scenes[i].lines);
        expect(new Set(speakers.map(one => slots.get(one.speaker))).size).toBe(speakers.length);
        for (const { speaker, prophet } of speakers) expect(slots.get(speaker) === 0).toBe(prophet);
      }
    }
  });

  it('gives one person one colour, one chip and one side, though the book names him two ways (owner, 2026-12-12)', () => {
    const scene: SceneView = { ordinal: 1, lines: [turn('عمرو بن عبسة', 'amr-ibn-absah'), turn('النبي ﷺ', PROPHET_AGENT), turn('أبو أمامة'), turn('عمرو', 'amr-ibn-absah'), turn('عمرو', 'amr-ibn-absah')] };
    const slots = sceneSlots([scene], 4)[0];
    expect(slots.get('عمرو')).toBe(slots.get('عمرو بن عبسة'));
    expect(sceneSpeakers(scene.lines).map(one => one.speaker)).toEqual(['النبي ﷺ', 'عمرو بن عبسة', 'أبو أمامة']);
    expect(bubbleSides([turn('عمرو بن عبسة', 'amr-ibn-absah'), turn('عمرو', 'amr-ibn-absah')])).toEqual([false, false]);
  });

  it('still gives everyone a colour when a scene has more speakers than colours', () => {
    const scene: SceneView = { ordinal: 1, lines: ['أ', 'ب', 'ج', 'د', 'ه'].map(name => turn(name)) };
    const fewer = sceneSpeakers(scene.lines).length - 1;
    const slots = sceneSlots([scene], fewer)[0];
    expect(slots.size).toBe(sceneSpeakers(scene.lines).length);
    for (const at of slots.values()) expect(at > 0 && at < fewer).toBe(true);
  });
});

describe('splitLead (the words before a bubble)', () => {
  it('takes the last saying verb and what follows it as the lead-in', () => {
    expect(splitLead('قَالَ فَعَجِبْنَا لَهُ يَسْأَلُهُ وَيُصَدِّقُهُ. قَالَ')).toEqual({ before: 'قَالَ فَعَجِبْنَا لَهُ يَسْأَلُهُ وَيُصَدِّقُهُ.', lead: 'قَالَ' });
    expect(splitLead('فَقَالَ رَسُولُ اللَّهِ صلى الله عليه وسلم')).toEqual({ lead: 'فَقَالَ رَسُولُ اللَّهِ صلى الله عليه وسلم' });
    expect(splitLead('قَالَ ثُمَّ انْطَلَقَ فَلَبِثْتُ مَلِيًّا ثُمَّ قَالَ لِي')).toEqual({ before: 'قَالَ ثُمَّ انْطَلَقَ فَلَبِثْتُ مَلِيًّا', lead: 'ثُمَّ قَالَ لِي' });
  });

  it('cuts every narration of the stored scenes without losing or changing a letter', () => {
    for (const scenes of SCENES) for (const scene of scenes) for (const line of scene.lines) {
      if (line.kind !== 'narration') continue;
      const { before, lead } = splitLead(line.text);
      expect([before, lead].filter(Boolean).join(' ').replace(/\s+/g, ' ')).toBe(line.text.trim().replace(/\s+/g, ' '));
    }
  });
});

describe('printedIsnad', () => {
  const reports = (units as unknown as AppHadith).units.flatMap(unit => unit.reports).filter(report => report.scenes.length && report.fullText);
  const links = (chain: ChainView): string[] => [...chain.links.flatMap(link => (link.gap || !link.text ? [] : [link.text])), ...(chain.branches ?? []).flatMap(links)];
  it('is the printed text from its start through every narrator, so the chain over the scenes is never cut and the scenes hold the rest word for word', () => {
    expect(reports.length).toBeGreaterThan(0);
    for (const report of reports) {
      const isnad = printedIsnad(report)!;
      expect(report.fullText!.startsWith(isnad)).toBe(true);
      for (const link of links(report.chain!)) expect(isnad).toContain(link);
      // see docs/release-plan.md
      const letters = (text: string) => text.replace(/[\s«»"]/g, '');
      expect(letters(report.fullText!.slice(isnad.length))).toBe(letters(report.scenes.flatMap(scene => scene.lines.map(line => line.text)).join('')));
    }
  });
});

describe('speakerLabel (the name on a speaker chip)', () => {
  it('names Jibril with «عليه السلام» wherever a hadith or a sira story has him speak, and the Prophet as «رسول الله ﷺ»', () => {
    const named = [
      ...(units as unknown as AppHadith).units.flatMap(unit => unit.reports.flatMap(report => report.scenes.flatMap(scene => scene.lines))),
      ...(storiesFile as unknown as AppStory[]).flatMap(story => story.reports.flatMap(reportLines)),
    ].filter(line => line.kind === 'turn' && line.speaker && /جبريل/.test(line.speaker.replace(/[ً-ٰٟ]/g, '')));
    expect(named.length).toBeGreaterThan(0);
    for (const line of named) expect(speakerLabel(line.speaker!, line.agent)).toBe('جبريل عليه السلام');
    expect(speakerLabel('رَسُولُ اللَّهِ', PROPHET_AGENT)).toBe(PROPHET_LABEL);
    expect(speakerLabel('عُمَرُ بْنُ الْخَطَّابِ')).toBe('عُمَرُ بْنُ الْخَطَّابِ');
  });
});
