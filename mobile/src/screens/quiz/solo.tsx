import { useState, useSyncExternalStore } from 'react';
import { ScrollView, View } from 'react-native';
import { Text } from '@/ui/Text';
import { router } from 'expo-router';
import { pushPage } from '@/lib/ways';
import { ArrowLeft, Play } from 'lucide-react-native';
import { counted, num } from '@shared/quran/arabicNumber';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar from '@/ui/TopBar';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import Button, { Row } from '@/ui/Button';
import LoadingDots from '@/ui/LoadingDots';
import QuizExplainer from '@/components/QuizExplainer';
import Toggle from '@/ui/Toggle';
import { quizPageBefore } from '@/lib/settings';
import PickRow from '@/ui/PickRow';
import { NAMES_SHOWN, SubjectPicker } from '@/components/SubjectPicker';
import Sheet from '@/ui/Sheet';
import { scopeSummary } from '@shared/quiz/scopeSummary';
import { SUPPORTED_TAGS } from '@shared/quran/mutashabih/evidence';
import { DEFAULT_DIFFICULTY, DIFFICULTY_NAMES } from '@shared/quiz/difficulty';
import { DifficultyPicker, LeavesPicker, Section, usesDifficulty } from '@/components/QuizForm';
import { FilterFields } from '@/components/FilterFields';
import { applyDraft, draftOf, EMPTY_LIST, type FilterDraft } from '@/lib/branchList';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { memorizedQuestions, readMemorized } from '@shared/memorized';
import { availability, cleanSolo, SOLO_KINDS, soloAsked, soloRanged, startSolo, type SoloSettings } from '@/lib/quiz';
import { DEFAULT_LEAVES, PAGE_TOPICS, QUIZ_LENGTHS, RANGED_TOPICS, type QuizTopic } from '@shared/quiz/settings';
import { readSettings, setRun, useRun, writeSettings } from '@/lib/soloStore';
import Card from '@/ui/Card';
import { useReplaceQuiz } from '@/lib/hooks/useReplaceQuiz';
import { useLater } from '@/lib/hooks/useLater';
import { SECTION_LINE } from '@/lib/sectionLines';

export default function SoloSetup() {
  const { palette, onScroll, atHead } = usePicturePage('solo');
  const bottom = useTabBarSpace();
  const [memorized] = useState(readMemorized);
  const [only] = useState(memorizedQuestions.read);
  const [chosen, setChosen] = useState<SoloSettings>(() => {
    const saved = readSettings();
    return memorized && only ? { ...saved, ranged: false } : saved;
  });
  const settings = soloAsked(chosen, memorized, only);
  const [more, setMore] = useState(false);
  const [building, setBuilding] = useState(false);
  const unfinished = useRun();
  const change = (next: Partial<SoloSettings>) => {
    const clean = cleanSolo({ ...chosen, ...next });
    setChosen(clean);
    writeSettings(clean);
  };
  const [typed, setTyped] = useState<FilterDraft | null>(null);
  const draft = typed ?? draftOf({ ...EMPTY_LIST, ...settings.list });
  const setDraft = (next: FilterDraft) => {
    setTyped(next);
    const applied = applyDraft(next);
    if (applied) change(soloRanged(chosen, settings, { filters: applied.filters, range: applied.range, saved: applied.saved }));
  };
  useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const { available, canWiden, canWidenSurah, surahAvailable } = availability(settings);
  const trees = settings.kinds.includes('BRANCHES');
  const onPage = settings.kinds.some(kind => PAGE_TOPICS.includes(kind));
  const [pageBefore, setPageBefore] = quizPageBefore.use();
  const ranged = settings.kinds.some(kind => RANGED_TOPICS.includes(kind));
  const toggleKind = (kind: QuizTopic) => {
    setTyped(null);
    change({ kinds: settings.kinds.includes(kind) ? settings.kinds.filter(item => item !== kind) : [...settings.kinds, kind] });
  };
  const hasOptions = ranged || onPage || usesDifficulty(settings.kinds) || settings.kinds.includes('ORDER');
  const { filters, range, saved: onlySaved } = settings.list;
  const narrowed = !!range || !!(filters.surahs || filters.juz || filters.surahFrom || filters.surahTo || filters.pageFrom || filters.pageTo);
  const fromMemory = !!memorized && settings !== chosen && narrowed;
  const oneSurah = canWidenSurah && (filters.surahs ? !filters.surahs.includes(',') : !!filters.surahFrom && filters.surahFrom === filters.surahTo);
  const scope = scopeSummary({ juzFrom: range?.from ?? 1, juzTo: range?.to ?? 30, filters }, true, false);
  const differences = (filters.differences ?? '').split(',').map(id => SUPPORTED_TAGS[id as keyof typeof SUPPORTED_TAGS]?.ar).filter(Boolean);
  const changed = [
    ...(ranged && narrowed ? [fromMemory ? `من محفوظك: ${scope}` : scope] : []),
    ...(trees && onlySaved ? ['المحفوظة فقط'] : []),
    ...(trees && differences.length > NAMES_SHOWN ? [`${counted(differences.length, ['نوع', 'نوعان', 'أنواع', 'نوعًا'])} من الاختلاف`] : trees ? differences : []),
    ...(usesDifficulty(settings.kinds) && settings.difficulty !== DEFAULT_DIFFICULTY ? [DIFFICULTY_NAMES[settings.difficulty]] : []),
    ...(trees && settings.leaves !== DEFAULT_LEAVES ? [counted(settings.leaves, ['إجابة واحدة', 'إجابتان', 'إجابات', 'إجابة'])] : []),
    ...(settings.kinds.includes('ORDER') && settings.apart ? ['سور متباعدة'] : []),
    ...(onPage && pageBefore ? ['الآيات قبلها في الصفحة'] : []),
  ].join('، ');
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
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={() => router.back()} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, gap: 14, paddingBottom: bottom }} keyboardShouldPersistTaps="handled">
        <PageHead art="solo" title="اختبار فردي" line={SECTION_LINE.solo} palette={palette} />
        {resumable && (
          <Card palette={palette} outline={palette.rule} gap={10}>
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
          <SubjectPicker kinds={SOLO_KINDS} chosen={settings.kinds} onToggle={toggleKind} palette={palette} />
        </Section>
        <Section uncapped="task" title="عدد الأسئلة" palette={palette}>
          <Row>{QUIZ_LENGTHS.map(value => <Button key={value} label={num(value)} active={settings.length === value} onPress={() => change({ length: value })} />)}</Row>
          {oneSurah && <>
            <Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>{`${fromMemory ? 'من محفوظك' : 'نطاق الاختبار'}: ${scope}. أضف سورة أخرى لسؤال «في أي سورة؟».`}</Text>
            <Button label="وسّع نطاق الاختبار" onPress={() => setMore(true)} />
          </>}
          {narrowed && surahAvailable > 0 && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>آيات «في أي سورة؟» من النطاق المحدد. إن قلّت الخيارات، نُكملها بأسماء سور قريبة.</Text>}
          {settings.kinds.length > 0 && available < settings.length && (available > 0 || !oneSurah) && <Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>{available > 0 ? `المتاح ${counted(available, ['سؤال', 'سؤالان', 'أسئلة', 'سؤالًا'])} فقط` : canWiden ? 'لا أسئلة بهذا النطاق. وسّعه من «خيارات أخرى».' : 'لا أسئلة متاحة لهذه الأنواع. اختر نوعًا آخر.'}</Text>}
        </Section>
        {hasOptions && <PickRow title="خيارات أخرى" line={changed} palette={palette} onPress={() => setMore(true)} />}
        <Sheet open={more} onClose={() => setMore(false)} title="خيارات أخرى" palette={palette}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 14, paddingHorizontal: 16, paddingBottom: 24 }}>
            {ranged && <Section uncapped="task" title={trees ? 'المتشابهات' : 'النطاق'} palette={palette}>
              {memorized && <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>تغيير نطاق الاختبار لا يغيّر ما تحفظه في الإعدادات.</Text>}
              <FilterFields draft={draft} setDraft={setDraft} palette={palette} sort={false} kinds={false} trees={trees} />
              {trees && <LeavesPicker value={settings.leaves} onChange={leaves => change({ leaves })} palette={palette} />}
            </Section>}
            {usesDifficulty(settings.kinds) && <Section uncapped="task" title="الصعوبة" palette={palette}>
              <DifficultyPicker value={settings.difficulty} onChange={difficulty => change({ difficulty })} palette={palette} kinds={settings.kinds} />
            </Section>}
            {settings.kinds.includes('ORDER') && <Section uncapped="task" title="رتّب السور" palette={palette}>
              <Toggle on={!!settings.apart} onChange={apart => change({ apart })} label="سور متباعدة" palette={palette} />
            </Section>}
            {onPage && <Section uncapped="task" title="صفحة المصحف" palette={palette}>
              <Toggle on={pageBefore} onChange={setPageBefore} label="اكتب الآيات قبلها في الصفحة" palette={palette} />
            </Section>}
            {trees && <Section uncapped="task" title="مثال على سؤال المتشابهات" palette={palette}>
              <QuizExplainer leaves={settings.leaves} palette={palette} />
            </Section>}
            <Row><Button big variant="primary" label="تم" onPress={() => setMore(false)} /></Row>
          </ScrollView>
        </Sheet>
        <View style={{ alignItems: 'flex-start', gap: 8, minHeight: 50, justifyContent: 'center' }}>
          {!settings.kinds.length && <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>افتح علمًا واختر منه ما تُسأل عنه.</Text>}
          {building ? <LoadingDots /> : <Button big variant="primary" Icon={Play} label="ابدأ الاختبار" disabled={available === 0} onPress={replacing.ask} />}
        </View>
      </ScrollView>
      {replacing.prompt}
    </PicturePage>
  );
}


