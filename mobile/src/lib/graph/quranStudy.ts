import type { GharibData, GharibWordsData } from '../../../../shared/quran/gharib';
import type { BranchAyah } from '../../../../shared/quran/branches';
import type { BranchVerdict, BranchVerdicts } from '../../../../shared/quran/branchRules';
import type { Stored } from '../../../../shared/quran/mutashabih/groupText';
import type { TreeGroup } from '../../../../shared/quran/phraseTrees';
import type { Subtree } from '../../../../shared/quran/subtrees';
import type { WordsData } from '../../../../shared/quran/words';
import type { GraphDb } from './db';

type Branch = Omit<BranchAyah, 'words' | 'next'>;
type Tree = Omit<TreeGroup, 'text'> & { text?: string };
type Child = Omit<Subtree, 'text'> & { length: number };

export function quranStudyReader(db: GraphDb) {
  async function items<T>(kind: string): Promise<T[]> {
    const rows = await db.getAllAsync<{ record: string }>('SELECT record FROM quran_item WHERE kind = ? ORDER BY ordinal', kind);
    return rows.map(row => JSON.parse(row.record));
  }

  async function byVerse(column: 'word_keys' | 'lemma_ids') {
    const rows = await db.getAllAsync<{ surah: number; verse: number; value: string }>(
      `SELECT surah, verse, ${column} AS value FROM ayah JOIN app_ayah USING(address) ORDER BY surah, verse`);
    const surahs: string[][] = [];
    for (const { surah, verse, value } of rows) (surahs[surah - 1] ??= [])[verse - 1] = value;
    return surahs;
  }

  return {
    async gharib() {
      const [book] = await items<GharibData>('gharib');
      const [marks] = await items<GharibWordsData>('gharibWords');
      if (!book?.entries.length || book.source.sha !== marks?.source.sha) throw Error('Missing or mismatched Gharib edition');
      return { book, marks };
    },
    async branchAyat() {
      const rows = await db.getAllAsync<{ address: string; page: number; branch: string }>(
        'SELECT address, page, branch FROM ayah JOIN app_ayah USING(address) ORDER BY surah, verse');
      return rows.map(({ address: key, page, branch }): Branch => ({ key, page, ...JSON.parse(branch) }));
    },
    async trees() {
      return { trees: await items<Tree>('tree'), subtrees: await items<Child>('subtree') };
    },
    groups: () => items<Stored>('group'),
    async verdicts(): Promise<BranchVerdicts> {
      return Object.fromEntries(await items<[string, BranchVerdict]>('verdict'));
    },
    async words(): Promise<WordsData & { notice: string }> {
      const [notice] = await items<string>('notice');
      return { notice, lemmas: await items<WordsData['lemmas'][number]>('lemma'), ayat: await byVerse('lemma_ids') };
    },
    wordKeys: () => byVerse('word_keys'),
  };
}
