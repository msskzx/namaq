import { readFileSync, writeFileSync } from 'node:fs';
import { type Outputs, writeBuild } from '../build/manifest';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pinnedJson, readLock } from '../inputs/pinned';
import corrections from './qiraatCorrections.json';
import type { MushafPage } from '../../shared/quran/readerPage';
import { farshGroups, sameForm, type DumpReading } from './qiraatFarsh';
import { spellingFor } from './madinaSpelling';
import { fullyVowelled, officialForm } from './qiraatVowels';
import handVowels from './qiraatVowels.json';
import { trimShared } from './qiraatTrim';

// see docs/plans/quran-qiraat.md
const VERSION = '2026-12-21';
const DATA = join(__dirname, '../../shared/data/quran');
const OUT = 'shared/data/quran/qiraat.json';
const REVIEW = process.argv[2] ?? join(tmpdir(), 'qiraat-review.md');

type DumpWord = { ayah_word: string; qiraat: { qiraa_text: string; rewayat: { rawi: { id: number } }[] }[] };
export function qiraatEdition(pages: MushafPage[]) {
  const madinaSpelling = spellingFor(pages);
  const dump = pinnedJson<{ license: { version: string }; data: { surah: number; ayah: number; qiraat: DumpWord[] }[] }>('quranpedia-qiraat');
  if (dump.license.version !== VERSION) throw new Error(`dump version ${dump.license.version}, expected ${VERSION}`);

  const hafs = new Map<string, string[]>();
  let surah = 0;
  let words: string[] = [];
  for (const page of pages) {
    for (const item of page.items) {
      if ('surah' in item) { surah = item.surah; words = []; }
      if (!('line' in item)) continue;
      for (const token of item.line) {
        if (typeof token === 'number') { hafs.set(`${surah}:${token}`, words); words = []; } else words.push(token);
      }
    }
  }

  const strict = (word: string) => word.normalize('NFC').replace(/\u0670/g, 'ا').replace(/[^ء-غف-ي]/g, '')
    .replace(/[أإآٱءؤئ]/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  const loose = (word: string) => strict(word).replace(/[اوي]/g, '');

  function anchor(s: number, a: number, phrase: string): { key: string; at: [number, number]; text: string } | null {
    for (const skeleton of [strict, loose]) {
      const joined = phrase.split(/\s+/).map(skeleton).join('');
      if (!joined) return null;
      for (const delta of [0, 1, -1, 2, -2, 3, -3]) {
        const n = a + delta;
        const own = hafs.get(`${s}:${n}`);
        if (!own) continue;
        const words = [...own, ...(hafs.get(`${s}:${n + 1}`) ?? [])];
        const letters = words.map(skeleton);
        for (let i = 0; i < own.length; i++) {
          if (!letters[i]) continue;
          let text = '';
          for (let j = i; j < words.length && text.length < joined.length; j++) {
            text += letters[j];
            if (text !== joined) continue;
            const span = words.slice(i, j + 1).join(' ');
            return j < own.length ? { key: `${s}:${n}`, at: [i, j], text: span } : { key: `${s}:${n + 1}`, at: [0, j - own.length], text: span };
          }
        }
      }
    }
    return null;
  }

  const KFGQPC: Record<number, string> = { 1: 'quranqaloon', 2: 'quranwarsh', 3: 'quranbazzi', 4: 'quranqumbul', 5: 'qurandoori', 6: 'quransoosi', 9: 'quranshouba' };
  function edition(name: string): Map<string, string[]> {
    const rows = pinnedJson<{ quran: { chapter: number; verse: number; text: string }[] }>(`quran-api-ara-${name}`).quran;
    return new Map(rows.map(r => [`${r.chapter}:${r.verse}`, r.text.replace(/([\u064B-\u064D\u08F0-\u08F2]\u0651?)\s+(?=[اى])/g, '$1').split(/\s+/)]));
  }
  const inputs = ['quranpedia-qiraat', ...Object.values(KFGQPC).map(name => `quran-api-ara-${name}`)];
  const official = new Map(Object.entries(KFGQPC).map(([rawi, name]) => [Number(rawi), edition(name)]));
  const occurs = (words: string[], form: string) => {
    const n = form.split(/\s+/).length;
    return words.some((_, i) => sameForm(words.slice(i, i + n).join(' '), form));
  };

  type Out = { at: [number, number]; readings: { text: string; rawis: number[] }[] };
  const ayat: Record<string, Out[]> = {};
  const review: string[] = [];
  const described = new Map<string, string[]>();
  let positions = 0;
  for (const entry of dump.data) {
    for (const word of entry.qiraat) {
      positions++;
      const readings: DumpReading[] = word.qiraat.map(q => ({ text: q.qiraa_text, rawis: q.rewayat.map(r => r.rawi.id) }));
      const result = farshGroups(readings);
      if (result.kind === 'usul') continue;
      const place = anchor(entry.surah, entry.ayah, word.ayah_word);
      const where = `${entry.surah}:${entry.ayah} «${word.ayah_word}»`;
      if (!place) { review.push(`- ${where}: not found in the Hafs text near this ayah, left out`); continue; }
      if (result.kind === 'unclear') { review.push(`- ${where}: ${result.reason}, left out`); continue; }
      const hafsGroup = result.groups.findIndex(g => g.rawis.includes(10));
      if (hafsGroup < 0) { review.push(`- ${where}: no reading names Hafs, left out`); continue; }
      const hafsText = place.text;
      let groups = [{ ...result.groups[hafsGroup], text: hafsText }, ...result.groups.filter((_, i) => i !== hafsGroup)];
      for (const [rawi, text] of official) {
        const words = text.get(place.key);
        const own = groups.find(g => g.rawis.includes(rawi));
        if (!words || !own) continue;
        const hits = groups.filter(g => occurs(words, g.text));
        if (rawi === 3 || rawi === 4 || own.rawis.length !== 1 || hits.includes(own) || hits.length !== 1 || hits[0] !== groups[0]) continue;
        own.rawis = own.rawis.filter(r => r !== rawi);
        hits[0].rawis = [...new Set([...hits[0].rawis, rawi])].sort((a, b) => a - b);
        review.push(`- ${place.key} «${hafsText}»: ${KFGQPC[rawi].replace('quran', '')} moved from «${own.text}» to «${hits[0].text}» by the King Fahd text`);
      }
      groups = groups.filter(g => g.rawis.length);
      if (groups.length < 2) continue;
      if (groups.some(g => g.rawis.length === 20)) { review.push(`- ${place.key} «${hafsText}»: one reading names all twenty riwayat, left out`); continue; }
      const named = new Set(groups.flatMap(g => g.rawis));
      if (named.size < 20) review.push(`- ${place.key} «${hafsText}»: riwayat ${Array.from({ length: 20 }, (_, i) => i + 1).filter(r => !named.has(r)).join(', ')} not named`);
      if (place.key !== `${entry.surah}:${entry.ayah}`) review.push(`- ${where}: moved to ${place.key}`);
      described.set(`${place.key}:${place.at[0]}`, word.qiraat.map(q => `${q.qiraa_text.trim()} (${q.rewayat.map(r => r.rawi.id).sort((x, y) => x - y).join(',')})`));
      (ayat[place.key] ??= []).push({
        at: place.at,
        readings: groups.map(g => ({ text: g.text, rawis: g.rawis })),
      });
    }
  }

  for (const [key, list] of Object.entries(ayat)) {
    const same = (a: Out, b: Out) => a.at[0] === b.at[0] && a.at[1] === b.at[1];
    const unique = list.filter((w, i) => !list.slice(0, i).some(p => same(p, w) && JSON.stringify(p.readings) === JSON.stringify(w.readings)));
    const clash = unique.filter(w => unique.some(o => o !== w && same(o, w)));
    for (const w of clash) review.push(`- ${key} «${w.readings[0].text}»: listed twice with different readings, left out`);
    ayat[key] = unique.filter(w => !clash.includes(w));
    if (!ayat[key].length) delete ayat[key];
  }

  // see docs/audits/qiraat-source-audit.md
  for (const correction of corrections as { ayah: string; at: number | null; replacement: Out | null }[]) {
    const list = (ayat[correction.ayah] ??= []);
    if (correction.at === null) {
      if (!correction.replacement) throw new Error(`Correction ${correction.ayah} adds nothing`);
      const at = correction.replacement.at;
      if (list.some(word => word.at[0] <= at[1] && at[0] <= word.at[1])) throw new Error(`Added qira'at position ${correction.ayah}:${at[0]} already taken`);
      list.push(correction.replacement);
      continue;
    }
    const index = list.findIndex(word => word.at[0] === correction.at);
    if (index < 0) throw new Error(`Missing corrected qira'at position ${correction.ayah}:${correction.at}`);
    if (correction.replacement) list[index] = correction.replacement;
    else list.splice(index, 1);
    if (!list.length) delete ayat[correction.ayah];
  }
  for (const { ayah, replacement } of corrections as { ayah: string; replacement: Out | null }[]) {
    if (!replacement) continue;
    const [first, last] = replacement.at;
    if (replacement.readings[0].text !== hafs.get(ayah)?.slice(first, last + 1).join(' ')) throw new Error(`Corrected qira'at ${ayah}:${first} is not the Hafs text there`);
    const list = [...ayat[ayah]].sort((x, y) => x.at[0] - y.at[0]);
    if (list.some((w, i) => i && w.at[0] <= list[i - 1].at[1])) throw new Error(`Qira'at words overlap in ${ayah}`);
  }

  const hand: Record<string, string> = handVowels;
  const spell = (text: string) => madinaSpelling(text).replace(/ا\u06E1/g, 'ا\u0652').replace(/\u0622/g, 'ا\u0653');
  const unvowelled: string[] = [];
  const handUsed = new Set<string>();
  let fromOfficial = 0;
  const trimProblems: string[] = [];
  const moved: { key: string; word: Out }[] = [];
  for (const [key, list] of Object.entries(ayat)) {
    for (const word of list) {
      const spelled = word.readings.map(reading => ({ ...reading, text: spell(reading.text) }));
      word.readings = spelled.map((reading, i) => {
        if (!i) return reading;
        const id = `${key}:${word.at[0]}:${reading.text}`;
        if (hand[id]) handUsed.add(id);
        if (hand[id]?.startsWith('KEEP')) return reading;
        if (hand[id]) return { ...reading, text: spell(hand[id]) };
        if (fullyVowelled(reading.text)) return reading;
        const others = spelled.filter(r => r !== reading).map(r => r.text);
        const copy = officialForm(reading.text, reading.rawis, others, official, key, word.at[0]);
        if (copy) { fromOfficial++; return { ...reading, text: copy.text }; }
        unvowelled.push(JSON.stringify({ id, hafs: spelled[0].text, rawis: reading.rawis, dump: described.get(`${key}:${word.at[0]}`) ?? [] }));
        return reading;
      });
      const merged: typeof word.readings = [];
      for (const reading of word.readings) {
        const bare = (text: string) => text.normalize('NFC').replace(/[\u06D6-\u06DB]/g, '');
        const same = merged.find(m => bare(m.text) === bare(reading.text) && !m.rawis.some(r => reading.rawis.includes(r)));
        if (!same) { merged.push(reading); continue; }
        same.rawis = [...new Set([...same.rawis, ...reading.rawis])].sort((a, b) => a - b);
        review.push(`- ${key} «${reading.text}»: the same as another reading once vowelled, merged`);
      }
      word.readings = merged;
      const lead = word.readings[0].text.split(/\s+/).filter(Boolean).length - (word.at[1] - word.at[0] + 1);
      const tokens = word.readings[0].text.split(/\s+/).filter(Boolean);
      const kept = tokens.flatMap((token, i) => (token === '۞' ? [] : [i]));
      const cut = trimShared(word.readings.map((r, i) => (i ? r.text : kept.map(k => tokens[k]).join(' '))));
      const trimmed = 'problem' in cut ? cut : { start: kept[cut.start], end: kept[cut.end - 1] + 1, texts: cut.texts.map((text, i) => (i ? text : '')) };
      if (!('problem' in trimmed)) trimmed.texts[0] = tokens.slice(trimmed.start, trimmed.end).join(' ');
      const problem = 'problem' in trimmed ? trimmed.problem : trimmed.start < lead && trimmed.end > lead ? 'runs across the end of the ayah before' : '';
      if (problem || 'problem' in trimmed) { review.push(`- ${key} «${word.readings[0].text}»: ${problem}, shown untrimmed`); trimProblems.push(`${key}:${word.at[0]}`); continue; }
      word.readings = word.readings.map((r, i) => ({ ...r, text: trimmed.texts[i] }));
      if (trimmed.end <= lead) {
        const [s, a] = key.split(':').map(Number);
        const before = hafs.get(`${s}:${a - 1}`)!;
        moved.push({ key: `${s}:${a - 1}`, word: { at: [before.length - lead + trimmed.start, before.length - lead + trimmed.end - 1], readings: word.readings } });
        review.push(`- ${key} «${word.readings[0].text}»: moved to ${s}:${a - 1}, the ayah its word is in`);
        word.readings = [];
      } else word.at = [word.at[0] + trimmed.start - lead, word.at[0] + trimmed.end - 1 - lead];
    }
    ayat[key] = list.filter(word => word.readings.length > 1);
    if (!ayat[key].length) delete ayat[key];
  }
  for (const { key, word } of moved) {
    const list = (ayat[key] ??= []);
    const clash = list.find(w => w.at[0] <= word.at[1] && word.at[0] <= w.at[1]);
    if (!clash) { list.push(word); continue; }
    if (JSON.stringify(clash) !== JSON.stringify(word)) review.push(`- ${key} «${word.readings[0].text}»: moved here but the ayah already has a difference on that word, the moved one left out`);
  }
  for (const [key, list] of Object.entries(ayat)) {
    const same = (a: Out, b: Out) => a.at[0] === b.at[0] && a.at[1] === b.at[1];
    const unique = list.filter((w, i) => !list.slice(0, i).some(p => same(p, w) && JSON.stringify(p.readings) === JSON.stringify(w.readings)));
    const clash = unique.filter(w => unique.some(o => o !== w && same(o, w)));
    for (const w of clash) review.push(`- ${key} «${w.readings[0].text}»: listed twice with different readings once trimmed, left out`);
    ayat[key] = unique.filter(w => !clash.includes(w));
    if (!ayat[key].length) delete ayat[key];
  }
  const overlaps = Object.entries(ayat).filter(([, list]) => list.some((w, i) => list.some((o, j) => i !== j && w.at[0] <= o.at[1] && o.at[0] <= w.at[1])));
  for (const [key] of overlaps) review.push(`- ${key}: two differences share a word`);
  const vowels = `vowelled from the King Fahd texts ${fromOfficial}, by hand ${handUsed.size}, still unvowelled ${unvowelled.length}`;
  const unused = Object.keys(hand).filter(id => !handUsed.has(id));
  if (unused.length) throw new Error(`qiraatVowels.json entries that match no reading: ${unused.join(', ')}`);
  if (unvowelled.length) throw new Error(`${unvowelled.length} readings not fully vowelled, listed in ${join(tmpdir(), 'qiraat-unvowelled.jsonl')}: vowel them in qiraatVowels.json`);

  const order = (key: string) => key.split(':').map(Number);
  const sorted = Object.fromEntries(Object.entries(ayat)
    .sort(([a], [b]) => order(a)[0] - order(b)[0] || order(a)[1] - order(b)[1])
    .map(([key, list]) => [key, list.sort((x, y) => x.at[0] - y.at[0])]));
  const count = Object.values(sorted).reduce((n, list) => n + list.length, 0);
  const data = {
    source: { name: 'الموسوعة القرآنية', url: 'https://quranpedia.net', dump: readLock()['quranpedia-qiraat'].url, version: VERSION },
    ayat: sorted,
  };
  const report = `# Qira'at build: entries to review\n\nDump ${VERSION}: ${positions} word positions, ${count} word differences kept in ${Object.keys(sorted).length} ayat.\n\n${review.join('\n')}\n`;
  const summary = `positions ${positions}, kept ${count} in ${Object.keys(sorted).length} ayat, review ${review.length}`;
  return { data, inputs, report, vowels, summary, unvowelled };
}

function buildQiraat(): { outputs: Outputs; report: string } {
  const pages = Array.from({ length: 604 }, (_, i) => JSON.parse(readFileSync(join(DATA, 'mushaf', `${i + 1}.json`), 'utf8')) as MushafPage);
  const { data, report, vowels, summary, unvowelled } = qiraatEdition(pages);
  writeFileSync(join(tmpdir(), 'qiraat-unvowelled.jsonl'), `${unvowelled.join('\n')}\n`);
  console.log(vowels);
  console.log(summary);
  return { outputs: { [OUT]: `${JSON.stringify(data)}\n` }, report };
}

export const qiraatOutputs = (): Outputs => buildQiraat().outputs;

if (process.argv[1]?.endsWith('buildQiraat.ts'))
  writeBuild('quran:qiraat', ['scripts/quran/madinaSpelling.json', 'scripts/quran/qiraatCorrections.json', 'scripts/quran/qiraatVowels.json', 'shared/data/quran/mushaf'], () => {
    const { outputs, report } = buildQiraat();
    writeFileSync(REVIEW, report);
    console.log(`review -> ${REVIEW}`);
    return outputs;
  });
