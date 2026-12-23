import { useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { router } from 'expo-router';
import { pushPage } from '@/lib/ways';
import { ArrowLeft, Play } from 'lucide-react-native';
import { num } from '@shared/quran/arabicNumber';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import PageTitle from '@/ui/PageTitle';
import Button, { Row } from '@/ui/Button';
import LoadingDots from '@/ui/LoadingDots';
import QuizExplainer from '@/components/QuizExplainer';
import Toggle from '@/ui/Toggle';
import { QuizPenSetting } from '@/components/recite/PenSetting';
import { quizPageBefore } from '@/lib/settings';
import { DifficultyPicker, KindPicker, LeavesPicker, Section, usesDifficulty } from '@/components/QuizForm';
import { FilterFields } from '@/components/FilterFields';
import { applyDraft, draftOf, EMPTY_LIST, type FilterDraft } from '@/lib/branchList';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { memorizedQuestions, readMemorized, withMemorizedScope } from '@shared/memorized';
import { availability, cleanSolo, SOLO_KINDS, startSolo, type SoloSettings } from '@/lib/quiz';
import { PAGE_TOPICS, QUIZ_LENGTHS, RANGED_TOPICS, type QuizTopic } from '@shared/quiz/settings';
import { readSettings, setRun, useRun, writeSettings } from '@/lib/soloStore';
import { usePalette } from '@/lib/theme';
import Card from '@/ui/Card';
import { useReplaceQuiz } from '@/lib/hooks/useReplaceQuiz';
import { useLater } from '@/lib/hooks/useLater';

export default function SoloSetup() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const [settings, setSettings] = useState<SoloSettings>(() => {
    const saved = readSettings();
    const memorized = readMemorized();
    return memorized && memorizedQuestions.read() && !saved.list.saved ? { ...saved, list: { ...saved.list, filters: withMemorizedScope(saved.list.filters, memorized), range: null } } : saved;
  });
  const [building, setBuilding] = useState(false);
  const unfinished = useRun();
  const change = (next: Partial<SoloSettings>) => {
    const clean = cleanSolo({ ...settings, ...next });
    setSettings(clean);
    writeSettings(clean);
  };
  const [draft, setDraftState] = useState<FilterDraft>(() => draftOf({ ...EMPTY_LIST, ...settings.list }));
  const setDraft = (next: FilterDraft) => {
    setDraftState(next);
    const applied = applyDraft(next);
    if (applied) change({ list: { filters: applied.filters, range: applied.range, saved: applied.saved } });
  };
  useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const { available } = availability(settings);
  const trees = settings.kinds.includes('BRANCHES');
  const onPage = settings.kinds.some(kind => PAGE_TOPICS.includes(kind));
  const [pageBefore, setPageBefore] = quizPageBefore.use();
  const ranged = settings.kinds.some(kind => RANGED_TOPICS.includes(kind));
  const toggleKind = (kind: QuizTopic) => {
    const kinds = settings.kinds.includes(kind) ? settings.kinds.filter(item => item !== kind) : [...settings.kinds, kind];
    if (kinds.length) change({ kinds });
  };
  const later = useLater();
  const start = () => {
    setBuilding(true);
    later.afterPaint(() => {
      setRun(startSolo(settings));
      setBuilding(false);
      pushPage('/quiz/play');
    });
  };
  const replacing = useReplaceQuiz(start);
  const resumable = unfinished && !unfinished.submitted && unfinished.questions.length > 0 ? unfinished : null;

  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => router.back()} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, gap: 14, paddingBottom: bottom }} keyboardShouldPersistTaps="handled">
        <PageTitle text="اختبار فردي" />
        {resumable && (
          <Card palette={palette} outline={palette.accent} gap={10}>
            <Text style={{ color: palette.ink, fontSize: 16, textAlign: 'right' }}>
              {`لديك اختبار لم تُنهه، وصلت فيه إلى السؤال ${num(resumable.current + 1)} من ${num(resumable.questions.length)}.`}
            </Text>
            <Row>
              <Button variant="primary" Icon={ArrowLeft} label="أكمله" onPress={() => pushPage('/quiz/play')} />
              <Button label="اتركه" onPress={() => setRun(null)} />
            </Row>
          </Card>
        )}
        <Section uncapped="task" title="أنواع الأسئلة" palette={palette}>
          <KindPicker kinds={SOLO_KINDS} chosen={settings.kinds} onToggle={toggleKind} palette={palette} />
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>اختر نوعًا أو أكثر، فتأتي أسئلتها مخلوطة في اختبار واحد.</Text>
        </Section>
        {ranged && <Section uncapped="task" title={trees ? 'الأشجار' : 'النطاق'} palette={palette}>
          <FilterFields draft={draft} setDraft={setDraft} palette={palette} sort={false} kinds={false} trees={trees} />
        </Section>}
        {usesDifficulty(settings.kinds) && <Section uncapped="task" title="الصعوبة" palette={palette}>
          <DifficultyPicker value={settings.difficulty} onChange={difficulty => change({ difficulty })} palette={palette} kinds={settings.kinds} />
        </Section>}
        {trees && <Section uncapped="task" title="متشابهات" palette={palette}>
          <LeavesPicker value={settings.leaves} onChange={leaves => change({ leaves })} palette={palette} />
        </Section>}
        {settings.kinds.includes('ORDER') && <Section uncapped="task" title="رتّب السور" palette={palette}>
          <Toggle on={!!settings.apart} onChange={apart => change({ apart })} label="سور متباعدة" palette={palette} />
        </Section>}
        {onPage && <Section uncapped="task" title="صفحة المصحف" palette={palette}>
          <Toggle on={pageBefore} onChange={setPageBefore} label="اكتب الآيات قبلها في الصفحة" palette={palette} />
          <QuizPenSetting palette={palette} />
        </Section>}
        <Section uncapped="task" title="عدد الأسئلة" palette={palette}>
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{`${num(available)} سؤالًا متاحًا`}</Text>
          {available > 0
            ? <Row>{QUIZ_LENGTHS.map(value => <Button key={value} label={num(value)} active={settings.length === value} onPress={() => change({ length: value })} />)}</Row>
            : <Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>لا أسئلة لهذا الاختيار. وسّع التصفية.</Text>}
        </Section>
        {available > 0 && (
          <View style={{ alignItems: 'flex-start', minHeight: 50, justifyContent: 'center' }}>
            {building ? <LoadingDots /> : <Button big variant="primary" Icon={Play} label="ابدأ الاختبار" onPress={replacing.ask} />}
          </View>
        )}
        {trees && <Section uncapped="task" title="مثال على سؤال المتشابهات" palette={palette}>
          <QuizExplainer leaves={settings.leaves} palette={palette} />
        </Section>}
      </ScrollView>
      {replacing.prompt}
    </View>
  );
}


