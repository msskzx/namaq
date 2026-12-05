import type { TextStyle } from 'react-native';
import { bookText, type Passage } from '@shared/bookText';
import { litRuns } from '@shared/litRuns';
import { tafsirRuns } from '@shared/quran/tafsirSadi';
import { Text } from '@/ui/Text';
import QuranWords from '@/components/quran/text/QuranWords';

// see docs/release-plan.md
export default function Preserved({ passage, quran, style, lines, lit = [], band, selectable = !lines, apart = false }: { passage: Passage | readonly Passage[]; quran: string;
  style?: TextStyle; lines?: number; lit?: readonly string[]; band?: string; selectable?: boolean; apart?: boolean }) {
  const pieces: readonly Passage[] = 'book' in passage ? [passage] : passage;
  return (
    <Text selectable={selectable} numberOfLines={lines} style={style}>
      {pieces.map((piece, at) => (
        <Text key={at}>
          {at > 0 ? (apart ? '\n' : ' ') : ''}
          {tafsirRuns(bookText(piece.text)).map((run, i) => (run.quran ? <QuranWords key={i} style={{ color: quran }}>{run.text}</QuranWords>
            : litRuns(run.text, lit).map((part, j) => <Text key={`${i}-${j}`} style={part.lit && band ? { backgroundColor: band } : undefined}>{part.text}</Text>)))}
        </Text>
      ))}
    </Text>
  );
}
