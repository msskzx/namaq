import { describe, expect, it } from 'vitest';
import { keys } from '@shared/quran/branches';
import { normalizeWord } from '@shared/quran/normalize';
import { ayahOf, cardOf, evidenceOf, matrixOf, matrixReading, readId, rowOf, searchLit, treeList } from './branches';

const order = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

describe('branches cards on the phone', () => {
  const list = treeList();

  it('lists the trees in mushaf order of their first ayah', () => {
    const firsts = list.map(piece => Math.min(...piece.keys.map(order)));
    expect(firsts).toEqual([...firsts].sort((a, b) => a - b));
  });

  it('draws every ayah of a card in its tree', () => {
    for (const piece of list.slice(0, 60)) {
      const { presentation } = cardOf(piece);
      const drawn = new Set([...keys(presentation.tree), ...presentation.prefixes.flatMap(prefix => prefix.keys)]);
      for (const key of piece.keys) expect(drawn.has(key), `${piece.id} misses ${key}`).toBe(true);
    }
  });
});

describe('what a tree shows beside it', () => {
  it('names the books behind some trees, and only for the ayat shown', () => {
    const cited = treeList().map(piece => ({ piece, group: evidenceOf(piece) })).filter(item => item.group?.citations.length);
    expect(cited.length).toBeGreaterThan(5);
    for (const { piece, group } of cited) for (const citation of group!.citations) {
      for (const selection of citation.selections ?? []) expect(piece.keys, citation.id).toContain(selection.key);
    }
  });

  it('lights only the ayat that hold the searched words', () => {
    const piece = treeList().find(item => ['2:4', '4:60', '4:162'].every(key => item.keys.includes(key)))!;
    const { presentation } = cardOf(piece);
    expect(searchLit(presentation, 'هم يوقنون')).toEqual(['2:4']);
    expect(searchLit(presentation, 'بما انزل اليك')).toEqual([]);
  });
});

describe('the matrix read-along', () => {
  it('reads every word of every row once, row by row, and lights each matched word with its partners', () => {
    for (const piece of treeList().slice(0, 30)) {
      const { presentation } = cardOf(piece);
      const rows = matrixOf(presentation, false).rows;
      const beats = matrixReading(presentation);
      const expected = rows.flatMap((row, r) => row.ayah!.ayat.flatMap(ayah => ayah.words.map((_, i) => readId(r, ayah.key, i))));
      expect(beats.map(beat => beat.now[0])).toEqual(expected);
      expect(beats.map(beat => beat.step)).toEqual([...beats.map(beat => beat.step)].sort((a, b) => a - b));
      expect(beats[beats.length - 1].step).toBe(rows.length - 1);
      for (const beat of beats) {
        const [r, surah, ayah, i] = beat.now[0].split(':');
        const word = rows[Number(r)].ayah!.ayat.find(item => item.key === `${surah}:${ayah}`)!;
        const link = word.links?.get(Number(i))?.link;
        expect(beat.now.slice(1)).toEqual(link ? [`link:${link}`] : []);
        expect(beat.reveal).toEqual([]);
      }
    }
  });
});

describe('a card whose places cover different numbers of ayat', () => {
  it('links «وملإيه» in Hud 97 with al-A\'raf 103 and Yunus 75, though Hud says it an ayah later (owner 2026-12-12)', () => {
    const piece = treeList().find(item => item.group?.places.some(place => place.key === '11:96' && place.through === '11:97'))!;
    const { presentation, matches } = cardOf(piece);
    const rows = matrixOf(presentation, false).rows;
    const linkOf = (key: string) => {
      const ayah = rows.flatMap(row => row.ayah!.ayat).find(item => item.key === key)!;
      return ayah.links?.get(ayah.words.findIndex(word => normalizeWord(word).startsWith('ومل')))?.link;
    };
    const link = linkOf('7:103');
    expect(link).toBeDefined();
    expect([linkOf('10:75'), linkOf('11:97')]).toEqual([link, link]);
    expect(Object.keys(matches)).toEqual(presentation.ayat.map(ayah => ayah.key));
  });
});

describe('a repeated ayah in a capped card', () => {
  const piece = treeList().find(item => item.keys.includes('55:13'))!;
  const { presentation } = cardOf(piece);
  const textOf = (key: string) => ayahOf(key)!.words.join(' ');
  const repeats = presentation.ayat.filter(ayah => textOf(ayah.key) === textOf('55:13')).map(ayah => ayah.key);

  it('stands once, naming every place it repeats in (owner, 2026-12-18)', () => {
    expect(repeats.length).toBeGreaterThan(1);
    const merged = matrixOf(presentation, false, true);
    const row = merged.rows.find(item => item.ayah?.ayat[0].key === '55:13')!;
    expect([row.ayah!.ayat[0].key, ...row.ayah!.twins ?? []]).toEqual(repeats);
    expect(merged.rows.filter(item => item.ayah?.ayat.some(ayah => repeats.includes(ayah.key)))).toHaveLength(1);
    for (const key of repeats) expect(rowOf(merged, key)?.row).toBe(row);
  });

  it('keeps every place its own row on the matrix page, in the reading, and with the ayat around', () => {
    for (const rows of [matrixOf(presentation, false).rows, matrixOf(presentation, true, true).rows]) {
      expect(rows.filter(item => item.ayah?.ayat.some(ayah => repeats.includes(ayah.key)))).toHaveLength(repeats.length);
    }
  });

  it('merges only one-ayah rows, so a run of ayat keeps its range', () => {
    for (const each of treeList()) {
      for (const row of matrixOf(cardOf(each).presentation, false, true).rows) if (row.ayah?.twins) expect(row.ayah.ayat).toHaveLength(1);
    }
  });
});
