import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { View } from 'react-native';
import { Text } from '@/ui/Text';
import type { Palette } from '@/lib/theme';
import type { PostArt } from '@/ui/headArt';
import { feedRun, quizBookOn } from '@/components/HomeFeed';
import { branchesOf, type TreeBranch } from '@/components/QuizKindTree';
import { interestOf, type SectionId } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import { readMissed, subscribeMissed } from '@shared/quiz/missedQuestions';
import { memorizedQuestions, questionScope, readMemorized, subscribeMemorized, withMemorizedScope, type Memorized } from '@shared/memorized';
import { DEFAULT_LIST } from '@/lib/quiz';
import { PAGE_TOPICS, type QuizTopic } from '@shared/quiz/settings';

export type Asked = { kind: FeedQuizKind; seed: number };

const TALL: readonly FeedQuizKind[] = [...PAGE_TOPICS, 'BRANCHES', 'COMPARE', 'ORDER'];

export const SCIENCE_ART: Record<SectionId, PostArt> = { quran: 'mushaf', lisan: 'irab', hadith: 'hadith', history: 'stories' };

export const freshSeed = () => Math.floor(Math.random() * 2 ** 31);
export const sectionOf = (kind: FeedQuizKind): SectionId => interestOf(kind)?.section ?? 'quran';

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

type ScopeOf = (kind: FeedQuizKind) => Memorized | null;

function dueNow(now: number, scopeOf: ScopeOf): Asked[] {
  return Object.values(readMissed()).filter(item => item.due <= now && FEED_QUIZ_NAMES[item.kind as FeedQuizKind])
    .sort((a, b) => a.due - b.due).flatMap(item => {
      const kind = item.kind as FeedQuizKind;
      return quizBookOn(kind) && feedRun(kind as QuizTopic, item.seed, scopeOf(kind))?.questions[0] ? [{ kind, seed: item.seed }] : [];
    });
}

function useScopeOf(): ScopeOf {
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized);
  const only = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  return useCallback(kind => questionScope(memorized, only, kind), [memorized, only]);
}

export function useDue() {
  const missed = useSyncExternalStore(subscribeMissed, readMissed);
  const scopeOf = useScopeOf();
  const [now] = useState(Date.now);
  return useMemo(() => (missed ? dueNow(now, scopeOf) : []), [missed, now, scopeOf]);
}

export function useDueOnOpen() {
  const scopeOf = useScopeOf();
  const [due] = useState(() => dueNow(Date.now(), scopeOf));
  return due;
}

export function useQuizList() {
  const scopeOf = useScopeOf();
  return (kind: FeedQuizKind) => {
    const scope = scopeOf(kind);
    return scope ? { ...DEFAULT_LIST, filters: withMemorizedScope(DEFAULT_LIST.filters, scope) } : DEFAULT_LIST;
  };
}
