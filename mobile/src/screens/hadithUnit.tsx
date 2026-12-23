import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BookOpen, Send } from 'lucide-react-native';
import { STORY_MODES, type StoryMode } from '@shared/hadith';
import HadithStudio from '@/components/HadithStudio';
import { unitSharh, unitWords, type UnitReport, type UnitSharh } from '@shared/hadith/reportText';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Tabs from '@/ui/Tabs';
import { DrawnReport, ReportChips, scenePictures } from '@/components/HadithScene';
import { PictureRefs, ShareHead, SharedCard } from '@/ui/CardShare';
import { CardWithRow } from '@/ui/Card';
import { shareCard } from '@/lib/shareImage';
import { Section } from '@/components/QuizForm';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { sourcesOf } from '@/ui/SourceLine';
import { unitSource } from '@shared/quiz/hadith';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo } from '@/lib/ways';
import { hadithUnits, hadithUnit } from '@/lib/hadith';
import { reportSceneItem } from '@shared/drawingCards';
import SaveButton from '@/ui/SaveButton';


const body = (palette: Palette) => ({ color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right' as const });

function Pages({ pages, palette }: { pages: UnitSharh['reader']; palette: Palette }) {
  const [index, setIndex] = useState(0);
  const page = pages[index];
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <Button label="السابقة" disabled={index === 0} onPress={() => setIndex(index - 1)} />
        <Text style={{ color: palette.muted, fontSize: 15 }}>ص {page.label}</Text>
        <Button label="التالية" disabled={index === pages.length - 1} onPress={() => setIndex(index + 1)} />
      </View>
      <Text style={body(palette)}>
        {page.parts.map((part, i) => <Preserved key={i} passage={part.words} quran={part.mark ? palette.onHighlight : palette.quote} selectable={false}
          style={part.mark ? { color: palette.onHighlight, backgroundColor: palette.highlight } : undefined} />)}
      </Text>
    </View>
  );
}

function UnitWords({ unit, report, palette }: UnitReport & { palette: Palette }) {
  const { frame, words } = unitWords({ unit, report });
  return <>
    {frame ? <Preserved passage={frame} quran={palette.quote} style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }} /> : null}
    {words.map((one, i) => <Preserved key={i} passage={one} quran={palette.quote} style={body(palette)} />)}
  </>;
}

export default function HadithUnitScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { unit: id = '' } = useLocalSearchParams<{ unit?: string }>();
  const view = hadithUnit(id);
  const [mode, setMode] = useState<StoryMode>('drawing');
  const hadith = useMemo(() => view?.reports.filter(report => report.voice !== 'AUTHOR') ?? [], [view]);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  if (!view) return <View style={{ flex: 1, backgroundColor: palette.paper }}><TopBar back={back} /></View>;
  const isSharh = view.explains.length > 0;
  const sharh = unitSharh(view, unit => hadithUnit(unit)?.book);
  const remarks = view.reports.filter(report => report.voice === 'AUTHOR');
  const open = (unit: string) => goTo({ pathname: '/hadith-unit', params: { unit } });
  const source = sourcesOf([unitSource(view)]);
  const read = (unit: string, label: string) => <IconButton Icon={BookOpen} name="اقرأ" label={label} onPress={() => open(unit)} />;
  const head = <ShareHead title={view.book} sub={[view.kitab, view.bab].filter(Boolean).join('، ') || undefined} palette={palette} />;
  const share = { head };
  const sharePaged = (report: (typeof hadith)[number]) => <IconButton name="شارك" Icon={Send} label="شارك الحديث" onPress={() => shareCard({ content: () => null, paged: () => scenePictures({
    report: { unit: view, report },
    palette,
    head: <ShareHead title={view.book} palette={palette} />,
    foot: <PictureRefs sources={source} palette={palette} />,
  }) })} />;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 26, textAlign: 'right' }}>{view.book}</Text>
        {view.kitab ? <Text style={{ color: palette.muted, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{view.kitab}، {view.bab}</Text> : null}
        {!isSharh && hadith.some(report => report.scenes.length > 0) && (
          <Tabs label="طريقة العرض" options={STORY_MODES} value={mode} onChange={setMode} palette={palette} fill />
        )}
        {!isSharh && hadith.map(report => {
          const drawing = mode !== 'text' && report.scenes.length > 0;
          const scene = reportSceneItem(hadithUnits(), view.id, report.id);
          const saves = scene ? { kind: 'hadith-scene' as const, item: scene, text: `${view.book}: ${view.bab ?? view.kitab ?? ''}` } : undefined;
          const words = drawing && mode === 'studio' ? <HadithStudio told={{ unit: view, report }} title={view.bab || view.book} source={view.book} palette={palette} /> : drawing ? <DrawnReport report={{ unit: view, report }} chips={false} palette={palette} /> : <UnitWords unit={view} report={report} palette={palette} />;
          return (
            <View key={report.id} style={{ gap: 10 }}>
              {drawing ? <ReportChips report={{ unit: view, report }} palette={palette} /> : null}
              {drawing
                ? <CardWithRow uncapped="home" palette={palette} gap={10} row={<>{saves && <SaveButton saves={saves} />}{sharePaged(report)}</>} source={source}>{words}</CardWithRow>
                : <SharedCard uncapped="home" palette={palette} gap={10} source={source} shareHead={head} shareLabel="شارك الحديث" saves={saves}>{words}</SharedCard>}
            </View>
          );
        })}
        {!isSharh && remarks.map(report => (
          <Section key={report.id} uncapped="home" title="تعليق المصنف" palette={palette} source={source} share={share}>
            <UnitWords unit={view} report={report} palette={palette} />
          </Section>
        ))}
        {sharh.reader.length > 0 && <Section uncapped="home" title="نص الكتاب كما طُبع" palette={palette} source={source}><Pages pages={sharh.reader} palette={palette} /></Section>}
        {sharh.notes.length > 0 && (
          <Section uncapped="home" title="ما يقوله الشارح عن هذا الحديث" palette={palette} source={source} share={share}>
            {sharh.notes.map((note, i) => (
              <View key={i}>
                <Preserved passage={note.words} quran={palette.quote} style={body(palette)} />
                {note.narrator ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>التعليق على الراوي: <Preserved passage={note.narrator} quran={palette.quote} selectable={false} /></Text> : null}
              </View>
            ))}
          </Section>
        )}
        {sharh.explains.map(item => (
          <Section key={item.unit} title="الحديث الذي يشرحه" palette={palette} source={source} lead={read(item.unit, 'اقرأ الحديث')} share={share} press={{ onPress: () => open(item.unit), hint: 'يقرأ الحديث' }}>
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>هذا النص شرحٌ لحديث في {item.book}، ويحدده بما طُبع في أوله:</Text>
            <Preserved passage={item.basis} quran={palette.quote} selectable={false} style={body(palette)} />
          </Section>
        ))}
        {sharh.sameEvent.map(item => (
          <Section key={item.unit} title={`الواقعة نفسها في ${item.book}`} palette={palette} lead={read(item.unit, `اقرأ الحديث في ${item.book}`)} press={{ onPress: () => open(item.unit), hint: `يقرأ الحديث في ${item.book}` }}>
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>حسب {item.source}:</Text>
            <Preserved passage={item.basis} quran={palette.quote} selectable={false} style={body(palette)} />
          </Section>
        ))}
        {sharh.explainedBy.map(item => (
          <Section key={item.unit} title="ما قاله ابن حجر عن هذا الحديث" palette={palette} lead={read(item.unit, 'اقرأ صفحات الشرح')} press={{ onPress: () => open(item.unit), hint: 'يقرأ صفحات الشرح' }}>
            {item.texts.map((text, i) => <Preserved key={i} passage={text} quran={palette.quote} selectable={false} style={body(palette)} />)}
          </Section>
        ))}
      </ScrollView>
    </View>
  );
}
