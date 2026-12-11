import { describe, expect, it } from 'vitest';
import sadi from '../../data/quran/tafsirSadi.json';
import kashshaf from '../../data/quran/kashshaf.js';
import mufradat from '../../data/quran/mufradat.js';
import corpus from '../quranText/corpus';
import { DARK_SEA_READINGS, DARK_SEA_STEPS, darkSeaWords } from './darkSea';

const pageWords = new Map(corpus.ayat.map(ayah => [ayah.key, ayah.words]));
const sayings = DARK_SEA_STEPS.flatMap(step => step.sayings);

describe('the dark sea scene (an-Nur 40)', () => {
  it('walks the whole ayah in order, its words read off the mushaf page', () => {
    const words = darkSeaWords(key => pageWords.get(key));
    const steps = words.map(word => word.step);
    expect(steps.every((step, i) => step >= 0 && (i === 0 || step >= steps[i - 1]))).toBe(true);
    const phrased = DARK_SEA_STEPS.flatMap((step, page) => (step.phrase ? [page] : []));
    expect([...new Set(steps)]).toEqual(phrased);
    expect(DARK_SEA_STEPS[steps[steps.length - 1]].layer).toBe('end');
  });

  it('gives every part of the ayah one stop of its own', () => {
    const ayah = DARK_SEA_STEPS.filter(step => step.layer !== 'surface' && step.layer !== 'meaning');
    expect(ayah.length).toBeGreaterThan(0);
    expect(ayah.every(step => step.phrase)).toBe(true);
    expect(new Set(ayah.map(step => step.layer)).size).toBe(ayah.length);
  });

  it('splits a saying only into its own words, in order', () => {
    for (const step of DARK_SEA_STEPS) if (step.parts) expect(step.parts.join(' ')).toBe(step.sayings[0].text);
  });

  it('shows every reading of the darknesses', () => {
    for (const reading of DARK_SEA_READINGS) expect(sayings).toContain(reading);
  });

  it('links every line to its book\'s page, and never says «قيل»', () => {
    for (const saying of sayings) {
      expect(saying.source.url, saying.text).toMatch(/^https:\/\//);
      expect(saying.text).not.toMatch(/(^|[\s«(])[وف]?قيل/);
    }
  });

  it('quotes al-Sa\'di, al-Kashshaf and al-Raghib word for word', () => {
    const sadiText = (sadi.passages as unknown as [number, number, number, number, number, string][])
      .filter(([surah, from, to]) => surah === 24 && from <= 40 && 40 <= to).map(passage => passage[5]).join('\n');
    const kashshafText = kashshaf.entries.filter(entry => entry[0] === 24 && entry[1] <= 40 && 40 <= entry[2]).map(entry => String(entry[6])).join('\n');
    const raghibText = mufradat.entries.filter(entry => entry[0] === 'لج').map(entry => entry[4]).join('\n');
    const held: Record<string, string> = { 'السعدي': sadiText, 'الزمخشري': kashshafText, 'الراغب الأصفهاني': raghibText };
    const checked = sayings.filter(saying => saying.by in held);
    expect(checked.length).toBeGreaterThan(0);
    for (const saying of checked) expect(held[saying.by], saying.text).toContain(saying.text);
  });
});
