import { printedPages, wordData } from '@/lib/phoneContent';
import type { Metadata } from 'next';
import OppositesChart from './OppositesChart';
import WordCounts from './WordCounts';
import WordsSource from './WordsSource';
import { RepetitionProvider, RepetitionStats } from '../compare/Repetition';
import { readFileSync } from 'node:fs';
import { countPairs, type CountedSide } from '@/lib/quran/lemmas';
import { OPPOSITES } from '@/lib/quran/opposites';
import { spellingFor } from '../../../../scripts/quran/madinaSpelling';

export const metadata: Metadata = {
  title: 'ألفاظ القرآن',
};

export default function QuranWordsPage() {
  const { lemmas, ayat } = wordData();
  const spell = spellingFor(printedPages());
  const pairs = countPairs(readFileSync('data/quran/quranic-corpus-morphology-0.4.txt', 'utf8'), OPPOSITES);
  const opposites = pairs.map(pair => pair.map(side => ({ ...side, lemma: spell(side.lemma) })) as [CountedSide, CountedSide]);
  return (
    <div dir="rtl" className="w-full p-4 flex flex-col gap-6 text-[var(--home-ink)]">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl">ألفاظ القرآن</h1>
        <WordsSource />
      </div>
      <WordCounts ayat={ayat} lemmas={lemmas} />
      <RepetitionProvider>
        <RepetitionStats />
      </RepetitionProvider>
      <OppositesChart opposites={opposites} lemmas={lemmas} />
    </div>
  );
}
