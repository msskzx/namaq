import type { TextStyle } from 'react-native';
import { bookText, type Passage } from '@shared/bookText';
import { litRuns } from '@shared/litRuns';
import { tafsirRuns } from '@shared/quran/tafsirSadi';
import { Text } from '@/ui/Text';
import QuranWords from '@/components/quran/text/QuranWords';

// see docs/release-plan.md
export type Marks = { runs: (text: string) => readonly { text: string; mark?: string }[]; looks: Readonly<Record<string, TextStyle>> };

export default function Preserved({ passage, quran, style, lines, lit = [], band, selectable = !lines, apart = false, marks }: { passage: Passage | readonly Passage[]; quran: string;
  style?: TextStyle; lines?: number; lit?: readonly string[]; band?: string; selectable?: boolean; apart?: boolean; marks?: Marks }) {
  const pieces: readonly Passage[] = 'book' in passage ? [passage] : passage;
  const marked = (text: string) => {
    if (!marks) return text;
    const runs = marks.runs(text);
    if (runs.map(run => run.text).join('') !== text) throw new Error('marks must keep every letter of the book in place');
    return runs.map((run, k) => <Text key={k} style={run.mark ? marks.looks[run.mark] : undefined}>{run.text}</Text>);
  };
  return (
    <Text selectable={selectable} numberOfLines={lines} style={style}>
      {pieces.map((piece, at) => (
        <Text key={at}>
          {at > 0 ? (apart ? '\n' : ' ') : ''}
          {tafsirRuns(bookText(piece.text)).map((run, i) => (run.quran ? <QuranWords key={i} style={{ color: quran }}>{marked(run.text)}</QuranWords>
            : litRuns(run.text, lit).map((part, j) => <Text key={`${i}-${j}`} style={part.lit && band ? { backgroundColor: band } : undefined}>{marked(part.text)}</Text>)))}
        </Text>
      ))}
    </Text>
  );
}
