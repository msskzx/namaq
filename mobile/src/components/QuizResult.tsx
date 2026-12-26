import { View } from 'react-native';
import { BookSearch } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { untouched, verdict, type Correction } from '@shared/quiz/feedback';
import type { Hints } from '@shared/quiz/hints';
import type { Palette } from '@/lib/theme';

export function BlankBadge({ row, palette }: { row: Correction; palette: Palette }) {
  const color = row.correct ? palette.green : palette.miss;
  return (
    <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: color }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color }}>{num(row.number)}</Text>
    </View>
  );
}

function Verdict({ rows, text, hinted, children, palette }: { rows: Correction[]; text: string; hinted?: boolean; children?: React.ReactNode; palette: Palette }) {
  return (
    <View style={{ direction: 'rtl', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
      {rows.map(row => <BlankBadge key={row.index} row={row} palette={palette} />)}
      <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink }}>{text}</Text>
      {hinted && <BookSearch size={15} color={palette.muted} accessibilityLabel="بتلميح" />}
      {children}
    </View>
  );
}

export function BlankMark({ row, palette, hinted }: { row: Correction; palette: Palette; hinted?: boolean }) {
  return (
    <Verdict rows={[row]} text={verdict(row, true)} hinted={hinted} palette={palette}>
      {!row.correct && !!row.typed && (
        <Text style={{ fontSize: 15, color: palette.muted, textAlign: 'right' }}>
          {'كتبتَ: '}
          <Text style={{ fontSize: 17 }}>{row.typed.split(/\s+/).map((word, i) => (
            <Text key={i} style={row.marks[i] ? { color: palette.green } : { color: palette.miss, textDecorationLine: 'line-through' }}>{i > 0 ? ' ' : ''}{word}</Text>
          ))}</Text>
        </Text>
      )}
    </Verdict>
  );
}

export default function QuizResult({ rows, hints, palette }: { rows: Correction[]; hints?: Hints; palette: Palette }) {
  const empty = rows.filter(row => !row.typed);
  if (untouched(rows)) return <Text style={{ fontSize: 14, fontWeight: '600', color: palette.ink, textAlign: 'right' }}>{verdict(rows[0], true)}</Text>;
  return (
    <View style={{ gap: 6 }}>
      {rows.filter(row => row.typed).map(row => <BlankMark key={row.index} row={row} palette={palette} hinted={!!hints?.[row.index]} />)}
      {empty.length > 0 && <Verdict rows={empty} text={verdict(empty[0], true)} palette={palette} />}
    </View>
  );
}
