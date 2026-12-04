import type { TextStyle } from 'react-native';
import { bookText, type Passage } from '@shared/bookText';
import { tafsirRuns } from '@shared/quran/tafsirSadi';
import { Text } from '@/ui/Text';
import QuranWords from '@/components/quran/text/QuranWords';

// see docs/release-plan.md
export default function Preserved({ passage, quran, style, lines }: { passage: Passage; quran: string; style?: TextStyle; lines?: number }) {
  return (
    <Text selectable={!lines} numberOfLines={lines} style={style}>
      {tafsirRuns(bookText(passage.text)).map((run, i) => (run.quran ? <QuranWords key={i} style={{ color: quran }}>{run.text}</QuranWords> : <Text key={i}>{run.text}</Text>))}
    </Text>
  );
}
