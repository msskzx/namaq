import { View } from 'react-native';
import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { QUIZ_LEAVES, type QuizTopic } from '@shared/quiz/settings';
import { DIFFICULTIES, DIFFICULTY_NAMES, DIFFICULTY_NOTES, type Difficulty } from '@shared/quiz/difficulty';
import { INTERESTS, SECTIONS } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import Button, { Row } from '@/ui/Button';
import { type Palette } from '@/lib/theme';
import { CardWithRow } from '@/ui/Card';
import { SharedCard } from '@/ui/CardShare';
import type { Source } from '@/ui/sourceSlot';

export function Section({ title, palette, row, source, share, children }: { title: string; palette: Palette; row?: React.ReactNode; source?: Source[];
  share?: { head: React.ReactNode };
  children: React.ReactNode }) {
  const content = <>
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
    {children}
  </>;
  return share
    ? <SharedCard palette={palette} gap={10} row={row} source={source} shareHead={share.head} shareLabel={`شارك ${title}`}>{content}</SharedCard>
    : <CardWithRow palette={palette} gap={10} row={row} source={source}>{content}</CardWithRow>;
}

export function LeavesPicker({ value, onChange, palette }: { value: number; onChange: (value: number) => void; palette: Palette }) {
  return (
    <>
      <Text style={{ color: palette.ink, fontSize: 15, fontWeight: '600', textAlign: 'right', marginTop: 4 }}>عدد الإجابات في كل سؤال</Text>
      <Row>
        {QUIZ_LEAVES.map(leaves => (
          <Button key={leaves} label={num(leaves)} active={value === leaves} onPress={() => onChange(leaves)} />
        ))}
      </Row>
    </>
  );
}

export function DifficultyPicker({ value, onChange, palette, kinds = ['BRANCHES'] }: { value: Difficulty; onChange: (value: Difficulty) => void; palette: Palette; kinds?: QuizTopic[] }) {
  return (
    <>
      <Row>{DIFFICULTIES.map(level => <Button key={level} label={DIFFICULTY_NAMES[level]} active={value === level} onPress={() => onChange(level)} />)}</Row>
      {kinds.flatMap(kind => DIFFICULTY_NOTES[kind] ? [<Text key={kind} style={{ color: palette.muted, fontSize: 14, lineHeight: 22, textAlign: 'right' }}>{DIFFICULTY_NOTES[kind]!.ar}</Text>] : [])}
    </>
  );
}

export const usesDifficulty = (kinds: readonly QuizTopic[]) => kinds.some(kind => DIFFICULTY_NOTES[kind]);

export const kindName = (kind: QuizTopic) => FEED_QUIZ_NAMES[kind as FeedQuizKind] ?? kind;

export function kindGroups(kinds: readonly QuizTopic[]): { name: string; kinds: QuizTopic[] }[] {
  return SECTIONS.map(section => ({
    name: section.name,
    kinds: INTERESTS.filter(interest => interest.section === section.id).flatMap(interest => interest.quizzes as readonly string[])
      .filter((kind): kind is QuizTopic => kinds.includes(kind as QuizTopic)),
  })).filter(group => group.kinds.length);
}

export function KindPicker({ kinds, chosen, onToggle, palette }: { kinds: readonly QuizTopic[]; chosen: readonly QuizTopic[]; onToggle?: (kind: QuizTopic) => void; palette: Palette }) {
  return (
    <>
      {kindGroups(kinds).map(group => (
        <View key={group.name} style={{ gap: 6 }}>
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{group.name}</Text>
          <Row>{group.kinds.map(kind => <Button key={kind} label={kindName(kind)} active={chosen.includes(kind)} onPress={onToggle && (() => onToggle(kind))} />)}</Row>
        </View>
      ))}
    </>
  );
}
