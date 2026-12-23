import artifactFile from '../../data/quran/mutashabih.json';
import corpus from '../quranText/corpus';
import type { PhraseOccurrence } from '../phraseTrees';
import type { Group } from './types';
import { canonicalGroups } from './identity';
import { categorizedGroups } from './categories';
import { TANASUB_LINKS, tanasubTree } from '../tanasubCards';
import { dataOf } from '../../appData';
import { once } from '../../once';

const keyOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

import {groupText,type Stored} from './groupText';
const words = once(() => new Map(corpus.ayat.map(ayah => [ayah.key, ayah.words])));
const textAt = ({ key, start, end }: PhraseOccurrence) => words().get(key)!.slice(start, Math.max(end, start + 1)).join(' ');

export const builtGroups = once(() => groupText(dataOf(artifactFile) as unknown as Stored[],words()));

const tanasubGroups = once((): Group[] => TANASUB_LINKS.map(link => {
  const keys = [...new Set(link.pairs.flatMap(pair => pair))].sort((x, y) => keyOrder(x) - keyOrder(y));
  const id = `tanasub:${link.link}`;
  const trunk = tanasubTree(link.link);
  const occurrences = trunk ?? keys.map(key => ({ key, start: 0, end: 0 }));
  const text = trunk ? textAt(trunk[0]) : '';
  return {
    id, text, categories: ['tanasub'], tanasub: link.link, kind: 'shared_phrase', tags: [], differences: {}, score: 1, citations: [], columns: [],
    places: keys.map(key => ({ key, start: 0, end: words().get(key)!.length })),
    tree: { id, text, occurrences },
  };
}));

export const mutashabihGroups = once((): Group[] => [...canonicalGroups(categorizedGroups(builtGroups())), ...tanasubGroups()]);
