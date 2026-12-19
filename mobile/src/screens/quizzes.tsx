import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { History, PartyPopper, Target } from 'lucide-react-native';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { ZoomTile } from '@/ui/IconTile';
import { pageWay } from '@/lib/ways';
import Empty from '@/ui/Empty';
import { usePalette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { useTabRetap } from '@/lib/tabRetap';
import { useBooks } from '@/lib/books';
import QuizKindTree, { branchesOf } from '@/components/QuizKindTree';
import { SECTION_ICON } from '@/components/featureIcons';
import { freshSeed, Heading, sectionOf, shownBranches, useDue } from '@/components/quizSections';
import { SECTIONS, type SectionId } from '@shared/interests';
import type { FeedQuizKind } from '@shared/quiz/feedQuiz';
import { bareName } from '@shared/tarajimLine';

const openScience = (id: SectionId, kind?: FeedQuizKind) =>
  router.push({ pathname: '/quiz/science', params: { id, ...(kind && { kind, seed: String(freshSeed()) }) } });

export default function QuizzesScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  useTabRetap('quizzes', () => scroll.current?.scrollTo({ y: 0, animated: true }));
  useBooks();
  const [query, setQuery] = useState('');
  const due = useDue();

  const typed = bareName(query.trim());
  const found = useMemo(() => !typed ? null : SECTIONS.map(each => ({ ...each, branches: shownBranches(branchesOf(each.id)
    .map(branch => bareName(branch.name).includes(typed) ? branch : { ...branch, leaves: branch.leaves.filter(leaf => bareName(leaf.name).includes(typed)) })
    .filter(branch => branch.leaves.length)) })).filter(each => each.branches.length), [typed]);

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في الاختبارات', label: 'ابحث في أنواع الأسئلة' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        {found ? (
          found.length ? found.map(each => (
            <View key={each.id} style={{ gap: 10 }}>
              <Heading title={each.name} palette={palette} />
              <QuizKindTree branches={each.branches} onPick={kind => { setQuery(''); openScience(sectionOf(kind), kind); }} palette={palette} />
            </View>
          )) : <Empty text="لا نوع من الأسئلة بهذا الاسم." palette={palette} />
        ) : <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <ZoomTile way={pageWay('/quiz/solo')} label="اختبار فردي" line="تختار الأنواع والعدد والصعوبة" Icon={Target} palette={palette} />
            <ZoomTile way={pageWay('/quiz/party')} label="اختبار جماعي" line="مع أصحابك: ابدأ أو انضم برمزه" Icon={PartyPopper} palette={palette} />
          </View>
          {due.length > 0 && (
            <ZoomTile way={pageWay('/quiz/missed')} wide label="عادت إليك" line="أسئلة أخطأتها، حان وقت مراجعتها" Icon={History} palette={palette} />
          )}
          <Heading title="العلوم" palette={palette} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {SECTIONS.map(each => {
              const branches = shownBranches(branchesOf(each.id));
              return <ZoomTile key={each.id} way={{ pathname: '/quiz/science', params: { id: each.id } }} label={each.name}
                line={branches.map(branch => branch.name).join('، ')} Icon={SECTION_ICON[each.id]} palette={palette} />;
            })}
          </View>
        </>}
      </ScrollView>
    </View>
  );
}
