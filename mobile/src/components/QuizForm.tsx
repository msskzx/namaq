import { Text } from '@/ui/Text';
import { num } from '@shared/quran/arabicNumber';
import { QUIZ_LEAVES, type QuizTopic } from '@shared/quiz/settings';
import { DIFFICULTIES, DIFFICULTY_NAMES, DIFFICULTY_NOTES, type Difficulty } from '@shared/quiz/difficulty';
import { SECTIONS } from '@shared/interests';
import { useState } from 'react';
import { branchesOf, SectionsTree } from '@/components/QuizKindTree';
import Button, { Row } from '@/ui/Button';
import { type Palette } from '@/lib/theme';
import { CardWithRow, type CardEnd } from '@/ui/Card';
import { SharedCard } from '@/ui/CardShare';
import type { Source } from '@/ui/sourceSlot';

export function Section({ title, palette, row, source, share, press, children, ...end }: CardEnd & { title: string; palette: Palette; row?: React.ReactNode; source?: Source[];
  share?: { head: React.ReactNode };
  press?: { onPress: () => void; hint: string };
  children: React.ReactNode }) {
  const content = <>
    <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{title}</Text>
    {children}
  </>;
  return share
    ? <SharedCard {...end} palette={palette} gap={10} row={row} source={source} onPress={press?.onPress} accessibilityHint={press?.hint} shareHead={share.head} shareLabel={`شارك ${title}`}>{content}</SharedCard>
    : <CardWithRow {...end} palette={palette} gap={10} row={row} source={source} onPress={press?.onPress} accessibilityHint={press?.hint}>{content}</CardWithRow>;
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

export function kindTrees(kinds: readonly QuizTopic[]) {
  return SECTIONS.map(section => ({ ...section, branches: branchesOf(section.id)
    .map(branch => ({ ...branch, leaves: branch.leaves.flatMap(leaf => kinds.includes(leaf.key as QuizTopic) ? [{ ...leaf, key: leaf.key as QuizTopic }] : []) }))
    .filter(branch => branch.leaves.length) }))
    .filter(section => section.branches.length);
}

export function KindPicker({ kinds, chosen, onToggle, palette }: { kinds: readonly QuizTopic[]; chosen: readonly QuizTopic[]; onToggle?: (kind: QuizTopic) => void; palette: Palette }) {
  const sections = kindTrees(kinds);
  const [closed, setClosed] = useState<ReadonlySet<string>>(new Set());
  const open = new Set(sections.map(section => section.id).filter(id => !closed.has(id)));
  const toggle = (id: string) => setClosed(now => new Set(now.has(id) ? [...now].filter(each => each !== id) : [...now, id]));
  return <SectionsTree sections={sections} open={open} onToggle={toggle} picked={chosen} onPick={onToggle} palette={palette} />;
}
