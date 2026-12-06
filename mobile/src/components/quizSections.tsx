import { useMemo, useState, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import { feedRun, quizBookOn } from '@/components/HomeFeed';
import { type TreeBranch } from '@/components/QuizKindTree';
import { QUIZ_ICON } from '@/components/featureIcons';
import { INTERESTS, interestOf, type SectionId } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedKind, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import { readMissed, subscribeMissed } from '@shared/quiz/missedQuestions';
import { memorizedQuestions, readMemorized, subscribeMemorized, withMemorizedScope, type Memorized } from '@shared/memorized';
import { DEFAULT_LIST } from '@/lib/quiz';
import { PAGE_TOPICS, type QuizTopic } from '@shared/quiz/settings';
import { forPhone } from '@/lib/later';

export type Asked = { kind: FeedQuizKind; seed: number };

const TALL: readonly FeedQuizKind[] = [...PAGE_TOPICS, 'BRANCHES', 'COMPARE', 'ORDER_JUZ'];

export const freshSeed = () => Math.floor(Math.random() * 2 ** 31);
export const sectionOf = (kind: FeedQuizKind): SectionId => interestOf(kind)?.section ?? 'quran';

export const branchesOf = (section: SectionId): TreeBranch<FeedQuizKind>[] => INTERESTS.filter(interest => interest.section === section).map(forPhone)
  .map(interest => ({ id: interest.id, name: interest.name, Icon: QUIZ_ICON[interest.quizzes[0] as FeedKind],
    leaves: interest.quizzes.map(kind => ({ key: kind, name: FEED_QUIZ_NAMES[kind] })) }));

export const shownBranches = (branches: TreeBranch<FeedQuizKind>[]) => branches
  .map(branch => ({ ...branch, leaves: branch.leaves.filter(leaf => quizBookOn(leaf.key)) })).filter(branch => branch.leaves.length);

export function firstKind(section: SectionId, seed: number) {
  const kinds = shownBranches(branchesOf(section)).flatMap(branch => branch.leaves).map(leaf => leaf.key).filter(kind => !TALL.includes(kind));
  return kinds.length ? kinds[seed % kinds.length] : undefined;
}

export function Heading({ title, line, palette }: { title: string; line?: string; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 19, textAlign: 'right' }}>{title}</Text>
      {line ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{line}</Text> : null}
    </View>
  );
}

function dueNow(now: number, only: Memorized | null): Asked[] {
  return Object.values(readMissed()).filter(item => item.due <= now && FEED_QUIZ_NAMES[item.kind as FeedQuizKind])
    .sort((a, b) => a.due - b.due).flatMap(item => {
      const kind = item.kind as FeedQuizKind;
      return quizBookOn(kind) && feedRun(kind as QuizTopic, item.seed, only)?.questions[0] ? [{ kind, seed: item.seed }] : [];
    });
}

export function useDue() {
  const missed = useSyncExternalStore(subscribeMissed, readMissed);
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized);
  const only = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const [now] = useState(Date.now);
  return useMemo(() => (missed ? dueNow(now, memorized && only ? memorized : null) : []), [missed, now, memorized, only]);
}

export function useDueOnOpen() {
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized);
  const only = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const [due] = useState(() => dueNow(Date.now(), memorized && only ? memorized : null));
  return due;
}

export function useQuizList() {
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized);
  const only = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  return useMemo(() => (memorized && only ? { ...DEFAULT_LIST, filters: withMemorizedScope(DEFAULT_LIST.filters, memorized) } : DEFAULT_LIST), [memorized, only]);
}
