import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import Card from '@/ui/Card';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import ProgressBar from '@/ui/ProgressBar';
import { goTo } from '@/lib/ways';
import type { Palette } from '@/lib/theme';
import { QuizPrompt } from '@/components/QuizChoice';
import { QuranWord } from '@/components/quran/text/AyahFlow';
import { Heading } from '@/components/quizSections';
import { choiceKind } from '@shared/quiz/kinds';
import { kindQuestions, rightLabels, type QuestionEntry } from '@shared/quiz/questionSearch';
import { num } from '@shared/quran/arabicNumber';
import type { QuizTopic } from '@shared/quiz/settings';

export const ALL_KINDS = 'all';

const nameOf = (kind: string) => choiceKind(kind as QuizTopic)?.name ?? kind;

function QuestionCard({ entry, palette }: { entry: QuestionEntry; palette: Palette }) {
  const kind = choiceKind(entry.kind as QuizTopic);
  const question = kind && kindQuestions(kind)[entry.at];
  if (!question) return null;
  const answer = rightLabels(question).join('، ');
  return (
    <Card palette={palette} pad={[10, 0]} gap={4} accessibilityRole="button" accessibilityLabel={`${nameOf(entry.kind)}: افتح السؤال`}
      onPress={() => goTo({ pathname: '/quiz/found', params: { kind: entry.kind, at: String(entry.at) } })}>
      <Text style={{ color: palette.muted, fontSize: 13, paddingHorizontal: 16 }}>{nameOf(entry.kind)}</Text>
      <QuizPrompt question={question} palette={palette} />
      {question.quran?.length ? <View style={{ paddingHorizontal: 16 }}><QuranWord lines={2}>{question.quran.join(' ')}</QuranWord></View> : null}
      {question.nasabLine ? <Text numberOfLines={2} style={{ color: palette.ink, fontSize: 16, paddingHorizontal: 16 }}>{`${question.nasabLine.before} … ${question.nasabLine.after}`}</Text> : null}
      <Text numberOfLines={2} style={{ color: palette.muted, fontSize: 14, paddingHorizontal: 16 }}>{`الجواب: ${answer}`}</Text>
    </Card>
  );
}

export function QuestionResults({ typed, found, kinds, picked, onPick, count, building, palette }: {
  typed: string;
  found: readonly QuestionEntry[];
  kinds: readonly { kind: string; count: number }[];
  picked: string;
  onPick: (kind: string) => void;
  count: number;
  building: number | null;
  palette: Palette;
}) {
  const shown = picked === ALL_KINDS ? found : found.filter(entry => entry.kind === picked);
  return (
    <View style={{ gap: 10 }}>
      <Heading title={`أسئلة فيها «${typed}»`} palette={palette} />
      {building !== null && <ProgressBar share={building} label="يجمع الأسئلة" palette={palette} />}
      {kinds.length > 1 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityRole="radiogroup" accessibilityLabel="نوع السؤال"
          contentContainerStyle={{ gap: 8, paddingVertical: 2 }}>
          <Chip role="radio" label="الكل" accessibilityLabel="الكل" count={found.length} on={picked === ALL_KINDS} onPress={() => onPick(ALL_KINDS)} palette={palette} />
          {kinds.map(each => (
            <Chip key={each.kind} role="radio" label={nameOf(each.kind)} accessibilityLabel={nameOf(each.kind)} count={each.count} on={picked === each.kind}
              onPress={() => onPick(picked === each.kind ? ALL_KINDS : each.kind)} palette={palette} />
          ))}
        </ScrollView>
      )}
      {shown.slice(0, count).map(entry => <QuestionCard key={`${entry.kind}:${entry.at}`} entry={entry} palette={palette} />)}
      {!found.length && building === null && <Empty text="لا سؤال فيه هذه الكلمات." palette={palette} />}
      {shown.length > count && <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'center' }}>{`${num(count)} من ${num(shown.length)}، والبقية عند النزول`}</Text>}
    </View>
  );
}
