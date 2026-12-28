import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { BookOpen, Send } from 'lucide-react-native';
import type { DrawMode } from '@shared/hadith';
import { unitSharh, unitWords, type UnitReport, type UnitSharh } from '@shared/hadith/reportText';
import Preserved from '@/ui/Preserved';
import { Text } from '@/ui/Text';
import Parted from '@/ui/Parted';
import { SAHIH_SLUGS, sahihIndex } from '@/lib/sahih';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar from '@/ui/TopBar';
import HadithModes from '@/components/HadithModes';
import { DrawnReport, ReportChips, scenePictures } from '@/components/HadithScene';
import { PictureRefs, ShareHead, SharedCard } from '@/ui/CardShare';
import { CardWithRow } from '@/ui/Card';
import { shareCard } from '@/lib/shareImage';
import { Section } from '@/components/QuizForm';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { sourcesOf } from '@/ui/SourceLine';
import { unitSource } from '@shared/quiz/hadith';
import type { Palette } from '@/lib/theme';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { goTo, watchUnit } from '@/lib/ways';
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
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const bottom = useTabBarSpace();
  const { unit: id = '' } = useLocalSearchParams<{ unit?: string }>();
  const view = hadithUnit(id);
  const art = SAHIH_SLUGS.find(slug => sahihIndex(slug).title === view?.book) ?? 'hadith';
  const { palette, onScroll, atHead } = usePicturePage(art);
  const [mode, setMode] = useState<DrawMode>('drawing');
  const hadith = useMemo(() => view?.reports.filter(report => report.voice !== 'AUTHOR') ?? [], [view]);
  const back = () => (router.canGoBack() ? router.back() : goTo('/hadith'));
  if (!view) return <PicturePage palette={palette} atHead={false}><TopBar back={back} /></PicturePage>;
  const isSharh = view.explains.length > 0;
  const drawnReports = isSharh ? [] : hadith.filter(report => report.scenes.length > 0);
  const toMode = (to: DrawMode) => { setMode(to); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const modes = (report: (typeof hadith)[number]) => drawnReports.length === 1 && <><HadithModes mode={mode} onMode={toMode} onWatch={() => watchUnit(view.id, report.id)} /><View style={{ flex: 1 }} /></>;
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
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 14 }}>
        <PageHead art={art} title={view.book} palette={palette} />
        {view.kitab ? <Text style={{ color: palette.muted, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{view.kitab}، {view.bab}</Text> : null}
        {drawnReports.length > 0 && <HadithModes mode={mode} onMode={setMode} onWatch={() => watchUnit(view.id, drawnReports[0].id)} />}
        {!isSharh && hadith.map(report => {
          const drawing = mode !== 'text' && report.scenes.length > 0;
          const scene = reportSceneItem(hadithUnits(), view.id, report.id);
          const saves = scene ? { kind: 'hadith-scene' as const, item: scene, text: `${view.book}: ${view.bab ?? view.kitab ?? ''}` } : undefined;
          const words = drawing ? <DrawnReport report={{ unit: view, report }} chips={false} palette={palette} /> : <UnitWords unit={view} report={report} palette={palette} />;
          return (
            <View key={report.id} style={{ gap: 10 }}>
              {drawing ? <ReportChips report={{ unit: view, report }} palette={palette} /> : null}
              {drawing
                ? <CardWithRow uncapped="home" palette={palette} gap={10} row={<>{modes(report)}{saves && <SaveButton saves={saves} />}{sharePaged(report)}</>} source={source}>{words}</CardWithRow>
                : <SharedCard uncapped="home" palette={palette} gap={10} row={report.scenes.length > 0 ? modes(report) : undefined} source={source} shareHead={head} shareLabel="شارك الحديث" saves={saves}>{words}</SharedCard>}
            </View>
          );
        })}
        {!isSharh && remarks.map(report => (
          <Parted key={report.id}><Section uncapped="home" title="تعليق المصنف" palette={palette} source={source} share={share}>
            <UnitWords unit={view} report={report} palette={palette} />
          </Section></Parted>
        ))}
        {sharh.reader.length > 0 && <Parted><Section uncapped="home" title="نص الكتاب كما طُبع" palette={palette} source={source}><Pages pages={sharh.reader} palette={palette} /></Section></Parted>}
        {sharh.notes.length > 0 && (
          <Parted><Section uncapped="home" title="ما يقوله الشارح عن هذا الحديث" palette={palette} source={source} share={share}>
            {sharh.notes.map((note, i) => (
              <View key={i}>
                <Preserved passage={note.words} quran={palette.quote} style={body(palette)} />
                {note.narrator ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>التعليق على الراوي: <Preserved passage={note.narrator} quran={palette.quote} selectable={false} /></Text> : null}
              </View>
            ))}
          </Section></Parted>
        )}
        {sharh.explains.map(item => (
          <Parted key={item.unit}><Section title="الحديث الذي يشرحه" palette={palette} source={source} lead={read(item.unit, 'اقرأ الحديث')} share={share} press={{ onPress: () => open(item.unit), hint: 'يقرأ الحديث' }}>
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>هذا النص شرحٌ لحديث في {item.book}، ويحدده بما طُبع في أوله:</Text>
            <Preserved passage={item.basis} quran={palette.quote} selectable={false} style={body(palette)} />
          </Section></Parted>
        ))}
        {sharh.sameEvent.map(item => (
          <Parted key={item.unit}><Section title={`الواقعة نفسها في ${item.book}`} palette={palette} lead={read(item.unit, `اقرأ الحديث في ${item.book}`)} press={{ onPress: () => open(item.unit), hint: `يقرأ الحديث في ${item.book}` }}>
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>حسب {item.source}:</Text>
            <Preserved passage={item.basis} quran={palette.quote} selectable={false} style={body(palette)} />
          </Section></Parted>
        ))}
        {sharh.explainedBy.map(item => (
          <Parted key={item.unit}><Section title="ما قاله ابن حجر عن هذا الحديث" palette={palette} lead={read(item.unit, 'اقرأ صفحات الشرح')} press={{ onPress: () => open(item.unit), hint: 'يقرأ صفحات الشرح' }}>
            {item.texts.map((text, i) => <Preserved key={i} passage={text} quran={palette.quote} selectable={false} style={body(palette)} />)}
          </Section></Parted>
        ))}
      </ScrollView>
    </PicturePage>
  );
}
