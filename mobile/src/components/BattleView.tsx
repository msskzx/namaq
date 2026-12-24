import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { momentItem } from '@shared/feedItems';
import { battleLine, type AppBattle, type AppMoment } from '@shared/battles/battle';
import { momentWords, placeWords } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { battleChapter } from '@shared/stories/chapterBattles';
import BattleMap, { MAP_ASPECT } from '@/components/battles/BattleMap';
import { CountField, Names, PROSE_INSET, Readings, Refs } from '@/components/battles/BattleParts';
import { BattleHero } from '@/components/Hero';
import { FEATURE_ICON } from '@/components/featureIcons';
import ChapterScene from '@/components/stories/ChapterScene';
import { askedNow } from '@/lib/openOnce';
import { useLinked } from '@/lib/linksOff';
import { sentenceName } from '@/lib/tarajim';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { goTo, openPlace, openStoryChapter } from '@/lib/ways';
import Button from '@/ui/Button';
import { PassageMenu, PassageSave, PassageShare, ShareHead } from '@/ui/CardShare';
import { FadeEdge } from '@/ui/FadeCut';
import { HeightFold } from '@/ui/Fold';
import Preserved from '@/ui/Preserved';
import PullQuote from '@/ui/PullQuote';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { usePageWidth } from '@/ui/column';

const PART_GAP = 56;
const PICTURE_SHAPE = 1.1;
const PICTURE_SHARE = 0.5;
const LYING_STRIP = 0.4;
const SCENE_SHARE = 0.85;

const headRefs = (battle: AppBattle) => [battle.kind, battle.year, battle.place].flatMap(value => value?.refs ?? []);

function useMapAspect() {
  const { width, height } = useWindowDimensions();
  const page = usePageWidth();
  return width > height ? Math.min(MAP_ASPECT, (height * LYING_STRIP) / page) : MAP_ASPECT;
}

function Title({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  return (
    <View style={{ paddingHorizontal: PROSE_INSET }}>
      <Text style={{ color: palette.amber, fontSize: 17, textAlign: 'right' }}>{battleLine(battle)}</Text>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 54, lineHeight: 78, textAlign: 'right' }}>{battle.name}</Text>
    </View>
  );
}

function PictureTitle({ battle, chapter, inset, palette }: { battle: AppBattle; chapter: string; inset: number; palette: Palette }) {
  const width = usePageWidth();
  const { height: screen } = useWindowDimensions();
  const height = Math.min(width / PICTURE_SHAPE, screen * PICTURE_SHARE);
  return (
    <View style={{ height, justifyContent: 'flex-end', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}><ChapterScene chapter={chapter} /></View>
      <FadeEdge height={height * 0.75} palette={palette} tone={palette.paper} />
      <FadeEdge height={height * 0.5} palette={palette} tone={palette.paper} />
      <View style={{ paddingHorizontal: inset }}><Title battle={battle} palette={palette} /></View>
    </View>
  );
}

function PlaceWords({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const { place, kind, year } = battle;
  return (
    <View style={{ paddingHorizontal: PROSE_INSET, gap: 4 }}>
      {place ? <Text style={{ color: palette.muted, fontSize: 17, textAlign: 'right' }}>{place.name}</Text> : null}
      {place?.quote ? <Preserved inline passage={placeWords(place.quote)} quran={palette.quote} style={{ color: palette.ink, fontSize: 21, lineHeight: 42, textAlign: 'right' }} /> : null}
      <Refs refs={headRefs(battle)} palette={palette} />
      <Readings values={[kind, year]} palette={palette} />
    </View>
  );
}

function Opening({ battle, bleed, palette }: { battle: AppBattle; bleed: number; palette: Palette }) {
  const aspect = useMapAspect();
  const chapter = battleChapter(battle.slug);
  const map = battle.place ? <View style={{ marginHorizontal: -bleed, aspectRatio: 1 / aspect }}><BattleMap places={[battle.place]} palette={palette} aspect={aspect} /></View> : null;
  if (!chapter) return <>{map}<Title battle={battle} palette={palette} /><PlaceWords battle={battle} palette={palette} /></>;
  return <><View style={{ marginHorizontal: -bleed }}><PictureTitle battle={battle} chapter={chapter} inset={bleed} palette={palette} /></View><PlaceWords battle={battle} palette={palette} />{map}</>;
}

const sceneName = (n: number) => `المشهد ${num(n)}`;

function SceneWords({ moment, bleed, palette }: { moment: AppMoment; bleed: number; palette: Palette }) {
  const told = momentWords(moment);
  const body = { color: palette.ink, fontSize: 21, lineHeight: 43, textAlign: 'right' as const, paddingHorizontal: PROSE_INSET };
  return (
    <View style={{ gap: 8 }}>
      {told.isnad ? <Preserved inline passage={told.isnad} quran={palette.quote} style={{ color: palette.muted, fontSize: 15, lineHeight: 27, textAlign: 'right', paddingHorizontal: PROSE_INSET }} /> : null}
      {'whole' in told ? <Preserved inline passage={told.whole} quran={palette.quote} style={body} /> : <>
        <Preserved inline passage={told.lead} quran={palette.quote} style={body} />
        <View style={{ marginHorizontal: -bleed, marginVertical: 14 }}><PullQuote saying={told.saying} {...(told.mark ? { mark: told.mark } : {})} palette={palette} /></View>
        {told.rest ? <Preserved inline passage={told.rest} quran={palette.quote} style={body} /> : null}
      </>}
    </View>
  );
}

function Scene({ battle, moment, n, bleed, palette }: { battle: AppBattle; moment: AppMoment; n: number; bleed: number; palette: Palette }) {
  const { height } = useWindowDimensions();
  const sources = sourcesOf(uniqueSources([citeSource({ text: '', cite: moment.cite, url: moment.url })]));
  return (
    <View>
      <View style={{ marginHorizontal: -bleed }}>
        <HeightFold most={height * SCENE_SHARE} more="النص كاملًا" tone={palette.paper} palette={palette}>
          <View style={{ paddingHorizontal: bleed }}><SceneWords moment={moment} bleed={bleed} palette={palette} /></View>
        </HeightFold>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: PROSE_INSET }}>
        <View style={{ flex: 1 }}>
          {moment.people.length ? <Names people={moment.people} size={16} palette={palette} /> : null}
          <SourceLine small sources={sources} label={[moment.grading, ...sources.map(source => source.line)].join(' · ')} palette={palette} />
        </View>
        <PassageMenu label={`خيارات ${sceneName(n)}`} shareLabel={`شارك ${sceneName(n)}`} saves={{ kind: 'moment', item: momentItem(battle.slug, n), text: `${battle.name}، ${moment.title}` }}
          head={<ShareHead title={battle.name} palette={palette} />} sources={sources} gap={8} palette={palette}>
          <SceneWords moment={moment} bleed={0} palette={palette} />
          <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', paddingHorizontal: PROSE_INSET }}>{moment.grading}</Text>
        </PassageMenu>
      </View>
    </View>
  );
}

const ROSTER_LINES = 6;
const ROSTER_LINE = 44;

function Roster({ title, more = 'كل الأسماء', palette, children }: { title: string; more?: string; palette: Palette; children: ReactNode }) {
  return (
    <View>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, textAlign: 'right', paddingHorizontal: PROSE_INSET }}>{title}</Text>
      <HeightFold most={ROSTER_LINES * ROSTER_LINE} more={more} tone={palette.paper} palette={palette}><View style={{ paddingHorizontal: PROSE_INSET }}>{children}</View></HeightFold>
    </View>
  );
}

function Ending({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const linked = useLinked();
  const chapter = battleChapter(battle.slug);
  return (
    <View>
      {chapter && linked ? (
        <TapRow role="link" onPress={() => openStoryChapter(chapter)} style={{ alignItems: 'center', minHeight: 60, paddingHorizontal: PROSE_INSET }}>
          <Text style={{ flex: 1, color: palette.ink, fontSize: 21, textAlign: 'right' }}>{`قصص ${battle.name}`}</Text>
          <ChevronLeft size={20} color={palette.muted} />
        </TapRow>
      ) : null}
      <View style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 8, paddingHorizontal: PROSE_INSET }}>
        <PassageSave saves={{ kind: 'battle', item: battle.slug, text: battle.name }} />
        <PassageShare label={`شارك ${battle.name}`} palette={palette} gap={10} pad={0} sources={sourcesOf(uniqueSources(headRefs(battle).map(citeSource)))}>
          <Opening battle={battle} bleed={0} palette={palette} />
        </PassageShare>
      </View>
    </View>
  );
}

export function BattleView({ battle, palette, page = false, brief = false }: { battle: AppBattle; palette: Palette; page?: boolean; brief?: boolean }) {
  const bleed = page ? PAGE_GUTTER : 0;
  const [first, ...rest] = battle.moments.map((moment, i) => <Scene key={`scene-${moment.title}`} battle={battle} moment={moment} n={i + 1} bleed={bleed} palette={palette} />);
  const year = typeof battle.year?.value === 'number' ? battle.year.value : undefined;
  const { muslims, others, muslimsKilled, othersKilled } = battle.counts;
  return (
    <View style={{ gap: PART_GAP }}>
      <View style={{ gap: 18, ...(page ? { marginTop: -PAGE_GUTTER } : null) }}>
        <Opening battle={battle} bleed={bleed} palette={palette} />
        {page && (battle.place || year) ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: PROSE_INSET }}>
            {battle.place ? <Button label="صفحة الموضع" Icon={FEATURE_ICON.place} onPress={() => openPlace(battle.place!.name)} /> : null}
            {year ? <Button label={`خريطة السنة ${num(year)}`} Icon={FEATURE_ICON.atlas} accessibilityLabel={`افتح السنة ${num(year)} على الخريطة`} onPress={() => goTo({ pathname: '/atlas', params: { year: String(year), ...askedNow() } })} /> : null}
          </View>
        ) : null}
        {page ? <BattleHero slug={battle.slug} palette={palette} /> : null}
      </View>
      {brief ? null : <>
        {first}
        {muslims || others ? <CountField battle={battle} palette={palette} /> : null}
        {rest}
        {muslimsKilled || othersKilled ? <CountField killed battle={battle} palette={palette} /> : null}
        {battle.martyrs.length ? (
          <View style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={{ color: palette.amber, fontSize: 24, textAlign: 'center' }}>من استشهد يومئذ</Text>
            <Names listed roster people={battle.martyrs} size={22} palette={palette} />
          </View>
        ) : null}
        {battle.sides?.map(side => <Roster key={side.beside.slug} title={`ممن شهدها مع ${sentenceName(side.beside)}`} palette={palette}><Names roster people={side.present} first={side.beside.slug} palette={palette} /></Roster>)}
        {battle.present.length ? <Roster title="ممن شهدها" palette={palette}><Names roster people={battle.present} palette={palette} /></Roster> : null}
        <Ending battle={battle} palette={palette} />
      </>}
    </View>
  );
}
