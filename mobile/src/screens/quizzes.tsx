import { useMemo, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Shuffle, SlidersHorizontal, Users } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Button, { Row } from '@/ui/Button';
import Card from '@/ui/Card';
import Tabs from '@/ui/Tabs';
import RowScroll from '@/ui/RowScroll';
import Empty from '@/ui/Empty';
import { usePalette, type Palette } from '@/lib/theme';
import { appScroll, useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { useBooks } from '@/lib/books';
import { DEFAULT_LIST, DEFAULT_SOLO, startSolo } from '@/lib/quiz';
import { setRun } from '@/lib/soloStore';
import { FeedQuiz, feedRun, quizBookOn } from '@/components/HomeFeed';
import QuizKindTree, { type TreeBranch } from '@/components/QuizKindTree';
import { QUIZ_ICON } from '@/components/featureIcons';
import { INTERESTS, SECTIONS, interestOf, type SectionId } from '@shared/interests';
import { FEED_QUIZ_NAMES, type FeedKind, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import { readMissed, subscribeMissed } from '@shared/quiz/missedQuestions';
import { memorizedQuestions, readMemorized, subscribeMemorized, withMemorizedScope } from '@shared/memorized';
import { bareName } from '@shared/tarajimLine';
import { PAGE_TOPICS, type QuizTopic } from '@shared/quiz/settings';
import { forPhone } from '@/lib/later';

type Asked = { kind: FeedQuizKind; seed: number };

const TALL: readonly FeedQuizKind[] = [...PAGE_TOPICS, 'BRANCHES', 'COMPARE', 'ORDER_JUZ'];

const TAB_NAMES: Record<SectionId, string> = { quran: 'القرآن', lisan: 'اللسان', hadith: 'الحديث', history: 'السيرة' };

const freshSeed = () => Math.floor(Math.random() * 2 ** 31);
const sectionOf = (kind: FeedQuizKind): SectionId => interestOf(kind)?.section ?? 'quran';

const branchesOf = (section: SectionId): TreeBranch<FeedQuizKind>[] => INTERESTS.filter(interest => interest.section === section).map(forPhone)
  .map(interest => ({ id: interest.id, name: interest.name, Icon: QUIZ_ICON[interest.quizzes[0] as FeedKind],
    leaves: interest.quizzes.map(kind => ({ key: kind, name: FEED_QUIZ_NAMES[kind] })) }));

function useList() {
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized);
  const only = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  return useMemo(() => (memorized && only ? { ...DEFAULT_LIST, filters: withMemorizedScope(DEFAULT_LIST.filters, memorized) } : DEFAULT_LIST), [memorized, only]);
}

export default function QuizzesScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const cardAt = useRef(0);
  useTabRetap('quizzes', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  useBooks();
  const [query, setQuery] = useState('');
  const [section, setSection] = useState<SectionId>('quran');
  const [asked, setAsked] = useState<Partial<Record<SectionId, Asked>>>({});
  const [firstSeed] = useState(freshSeed);
  const firstOf = (id: SectionId) => {
    const kinds = branchesOf(id).flatMap(branch => branch.leaves).map(leaf => leaf.key).filter(kind => quizBookOn(kind) && !TALL.includes(kind));
    return kinds.length ? kinds[firstSeed % kinds.length] : undefined;
  };
  const first = firstOf(section);
  const open: Asked | undefined = asked[section] ?? (first ? { kind: first, seed: firstSeed } : undefined);
  const show = (next: Asked) => {
    const id = sectionOf(next.kind);
    setSection(id);
    setAsked(now => ({ ...now, [id]: next }));
    setQuery('');
    appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, cardAt.current - topSpace - 8), animated: true }), true);
  };
  const list = useList();
  const five = (kind: FeedQuizKind) => {
    setRun(startSolo({ ...DEFAULT_SOLO, kinds: [kind as QuizTopic], length: 5, list }));
    router.push('/quiz/play');
  };

  const typed = bareName(query.trim());
  const found = useMemo(() => !typed ? null : SECTIONS.map(each => ({ ...each, branches: branchesOf(each.id)
    .map(branch => bareName(branch.name).includes(typed) ? branch : { ...branch, leaves: branch.leaves.filter(leaf => bareName(leaf.name).includes(typed)) })
    .filter(branch => branch.leaves.length) })).map(each => ({ ...each, branches: shown(each.branches) })).filter(each => each.branches.length), [typed]);
  function shown(branches: TreeBranch<FeedQuizKind>[]) { return branches.map(branch => ({ ...branch, leaves: branch.leaves.filter(leaf => quizBookOn(leaf.key)) }))
    .filter(branch => branch.leaves.length); }

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الاختبارات', label: 'ابحث في أنواع الأسئلة' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <Row>
          <Button pill Icon={SlidersHorizontal} label="اختبار مخصص" onPress={() => router.push('/quiz/solo')} />
          <Button pill Icon={Users} label="اختبار جماعي" onPress={() => router.push('/quiz/party')} />
        </Row>
        {found ? (
          found.length ? found.map(each => (
            <View key={each.id} style={{ gap: 10 }}>
              <Heading title={each.name} palette={palette} />
              <QuizKindTree branches={each.branches} onPick={kind => show({ kind, seed: freshSeed() })} palette={palette} />
            </View>
          )) : <Empty text="لا نوع من الأسئلة بهذا الاسم." palette={palette} />
        ) : <>
          <CameBack onOpen={show} palette={palette} />
          <Tabs fill options={SECTIONS.map(each => ({ key: each.id, label: TAB_NAMES[each.id] }))} value={section} onChange={setSection} label="العلوم" palette={palette} />
          <View onLayout={event => { cardAt.current = event.nativeEvent.layout.y; }} style={{ gap: 8 }}>
            {open && <FeedQuiz key={`${open.kind}:${open.seed}`} kind={open.kind} seed={open.seed} sub={interestOf(open.kind)?.name} home={false} palette={palette} />}
            {open && (
              <Row>
                <Button pill Icon={Shuffle} label="سؤال آخر" onPress={() => show({ kind: open.kind, seed: freshSeed() })} />
                <Button pill Icon={ArrowLeft} label="خمسة أسئلة منه" onPress={() => five(open.kind)} />
              </Row>
            )}
          </View>
          <Heading title={`أبواب ${SECTIONS.find(each => each.id === section)!.name}`} line="المس نوعًا يأتِك سؤاله فوق" palette={palette} />
          {first || asked[section]
            ? <QuizKindTree branches={shown(branchesOf(section))} picked={open?.kind} onPick={kind => show({ kind, seed: freshSeed() })} palette={palette} />
            : <Empty text="أسئلة هذا العلم من كتب ليست في مكتبتك. أضفها من «المكتبة» في الرئيسية." palette={palette} />}
        </>}
      </ScrollView>
    </View>
  );
}

function Heading({ title, line, palette }: { title: string; line?: string; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
      <Text accessibilityRole="header" style={{ color: palette.accent, fontSize: 19, textAlign: 'right' }}>{title}</Text>
      {line ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{line}</Text> : null}
    </View>
  );
}

function CameBack({ onOpen, palette }: { onOpen: (asked: Asked) => void; palette: Palette }) {
  const missed = useSyncExternalStore(subscribeMissed, readMissed);
  const memorized = useSyncExternalStore(subscribeMemorized, readMemorized);
  const only = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const [now] = useState(Date.now);
  const due = useMemo(() => Object.values(missed).filter(item => item.due <= now && FEED_QUIZ_NAMES[item.kind as FeedQuizKind])
    .sort((a, b) => a.due - b.due).flatMap(item => {
      const kind = item.kind as FeedQuizKind;
      if (!quizBookOn(kind)) return [];
      const question = feedRun(kind as QuizTopic, item.seed, memorized && only ? memorized : null)?.questions[0];
      return question ? [{ kind, seed: item.seed, prompt: 'nasabLine' in question && question.nasabLine ? `${question.nasabLine.before} ؟ ${question.nasabLine.after}`.trim() : question.promptArabic ?? '' }] : [];
    }), [missed, now, memorized, only]);
  if (!due.length) return null;
  return (
    <View style={{ gap: 8 }}>
      <Heading title="عادت إليك" line="أسئلة أخطأتها، حان وقت مراجعتها" palette={palette} />
      <RowScroll gap={10}>
        {due.map(item => (
          <Card key={`${item.kind}:${item.seed}`} palette={palette} gap={6} style={{ width: 200 }} onPress={() => onOpen(item)}
            accessibilityRole="button" accessibilityLabel={`أجب: ${FEED_QUIZ_NAMES[item.kind]}`}>
            <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{`${FEED_QUIZ_NAMES[item.kind]} · ${interestOf(item.kind)?.name ?? ''}`}</Text>
            <Text numberOfLines={3} style={{ color: palette.ink, fontSize: 16, lineHeight: 26, textAlign: 'right' }}>{item.prompt}</Text>
          </Card>
        ))}
      </RowScroll>
    </View>
  );
}
