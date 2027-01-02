import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { momentItem } from '@shared/feedItems';
import { battleLine, sideNames, type AppBattle, type AppMoment } from '@shared/battles/battle';
import { momentWords, placeWords } from '@shared/hadith/reportText';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { battleChapter } from '@shared/stories/chapterBattles';
import BattleMap, { MAP_ASPECT } from '@/components/battles/BattleMap';
import { CountField, Names, PROSE_INSET, Readings, Refs } from '@/components/battles/BattleParts';
import { BattleHero } from '@/components/Hero';
import { FEATURE_ICON } from '@/components/featureIcons';
import BarShade from '@/ui/BarShade';
import { useTopBarSpace } from '@/ui/TopBar';
import PictureTitle from '@/components/stories/PictureTitle';
import SceneCard from '@/components/scenes/SceneCard';
import { scenesOfBattle } from '@/lib/links';
import { askedNow } from '@/lib/openOnce';
import { useLinked } from '@/lib/linksOff';
import { sentenceName } from '@/lib/tarajim';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { goTo, openPlace, openStoryChapter } from '@/lib/ways';
import Button from '@/ui/Button';
import type { PostArt } from '@/ui/headArt';
import { DoorWall } from '@/ui/SectionDoors';
import { PassageMenu, PassageSave, PassageShare, ShareHead } from '@/ui/CardShare';
import { HeightFold } from '@/ui/Fold';
import Preserved from '@/ui/Preserved';
import PullQuote from '@/ui/PullQuote';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import TapRow from '@/ui/TapRow';
import { Text } from '@/ui/Text';
import { NoCopy } from '@/ui/copySlot';
import { useMapAspect, usePageWidth } from '@/ui/column';

const DIFFERS = 'على خلاف';
const PART_GAP = 56;
const PICTURE_SHAPE = 1.1;
const LYING_STRIP = 0.4;
const SCENE_SHARE = 0.85;

const headRefs = (battle: AppBattle) => [battle.kind, battle.year, battle.place].flatMap(value => value?.refs ?? []);

function useStripAspect() {
  const { width, height } = useWindowDimensions();
  const page = usePageWidth();
  const aspect = useMapAspect(MAP_ASPECT);
  return width > height ? Math.min(aspect, (height * LYING_STRIP) / page) : aspect;
}

function Title({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  return (
    <View style={{ paddingHorizontal: PROSE_INSET }}>
      <Text style={{ color: palette.amber, fontSize: 17, textAlign: 'right' }}>{battleLine(battle)}</Text>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 54, lineHeight: 78, textAlign: 'right' }}>{battle.name}</Text>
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

function Facts({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const { kind, year, place, counts: { muslims, others } } = battle;
  const [ours, theirs] = sideNames(battle);
  const sides = [{ label: ours, count: muslims }, { label: theirs, count: others }];
  const facts = [
    ...(place ? [{ label: 'موضعها', value: place.name, differs: false }] : []),
    ...sides.flatMap(({ label, count }) => (count ? [{ label, value: num(count.value), differs: !!count.others?.length }] : [])),
  ];
  return (
    <View style={{ paddingHorizontal: PROSE_INSET, gap: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 34, rowGap: 14 }}>
        {facts.map(({ label, value, differs }) => (
          <View key={label} accessible accessibilityLabel={[label, value, differs ? DIFFERS : ''].filter(Boolean).join('، ')}>
            <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{label}</Text>
            <Text style={{ color: palette.ink, fontSize: 22, textAlign: 'right' }}>{value}</Text>
            {differs ? <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{DIFFERS}</Text> : null}
          </View>
        ))}
      </View>
      <Refs refs={[...headRefs(battle), ...sides.flatMap(({ count }) => count?.refs ?? [])]} palette={palette} />
      <Readings values={[kind, year]} palette={palette} />
    </View>
  );
}

function Opening({ battle, bleed, doors = false, palette }: { battle: AppBattle; bleed: number; doors?: boolean; palette: Palette }) {
  const chapter = battleChapter(battle.slug);
  const top = useTopBarSpace();
  const width = usePageWidth();
  const strip = useStripAspect();
  const underBar = bleed > 0 && !chapter;
  const aspect = strip + (underBar ? top / width : 0);
  const words = doors ? <Facts battle={battle} palette={palette} /> : <PlaceWords battle={battle} palette={palette} />;
  const map = battle.place && !doors ? <View style={{ marginHorizontal: -bleed, aspectRatio: 1 / aspect }}><BattleMap places={[battle.place]} palette={palette} aspect={aspect} />{underBar ? <BarShade /> : null}</View> : null;
  if (!chapter) return <>{map ?? (underBar ? <View style={{ height: top }} /> : null)}<Title battle={battle} palette={palette} />{words}</>;
  return <><View style={{ marginHorizontal: -bleed }}><PictureTitle chapter={chapter} shape={PICTURE_SHAPE} inset={bleed} palette={palette}><Title battle={battle} palette={palette} /></PictureTitle></View>{words}{map}</>;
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

function Scene({ battle, moment, n, bleed, whole, palette }: { battle: AppBattle; moment: AppMoment; n: number; bleed: number; whole?: boolean; palette: Palette }) {
  const { height } = useWindowDimensions();
  const sources = sourcesOf(uniqueSources([citeSource({ text: '', cite: moment.cite, url: moment.url })]));
  return (
    <View>
      {whole ? <SceneWords moment={moment} bleed={bleed} palette={palette} /> : <View style={{ marginHorizontal: -bleed }}>
        <HeightFold most={height * SCENE_SHARE} more="النص كاملًا" tone={palette.paper} palette={palette}>
          <View style={{ paddingHorizontal: bleed }}><SceneWords moment={moment} bleed={bleed} palette={palette} /></View>
        </HeightFold>
      </View>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: PROSE_INSET }}>
        <View style={{ flex: 1 }}>
          {moment.people.length ? <Names people={moment.people} size={16} palette={palette} /> : null}
          <SourceLine small sources={sources} label={[moment.grading, ...sources.map(source => source.line)].join('، ')} palette={palette} />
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

function Tools({ battle, doors = false, palette }: { battle: AppBattle; doors?: boolean; palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 8, paddingHorizontal: PROSE_INSET }}>
      <PassageSave saves={{ kind: 'battle', item: battle.slug, text: battle.name }} />
      <PassageShare label={`شارك ${battle.name}`} palette={palette} gap={10} pad={0} sources={sourcesOf(uniqueSources(headRefs(battle).map(citeSource)))}>
        <NoCopy><Opening battle={battle} bleed={0} doors={doors} palette={palette} /></NoCopy>
      </PassageShare>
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
      <Tools battle={battle} palette={palette} />
    </View>
  );
}

function MapWays({ battle }: { battle: AppBattle }) {
  const year = typeof battle.year?.value === 'number' ? battle.year.value : undefined;
  if (!battle.place && !year) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: PROSE_INSET }}>
      {battle.place ? <Button label="صفحة الموضع" Icon={FEATURE_ICON.place} onPress={() => openPlace(battle.place!.name)} /> : null}
      {year ? <Button label={`خريطة السنة ${num(year)}`} Icon={FEATURE_ICON.atlas} accessibilityLabel={`افتح السنة ${num(year)} على الخريطة`} onPress={() => goTo({ pathname: '/atlas', params: { year: String(year), ...askedNow() } })} /> : null}
    </View>
  );
}

function Martyrs({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  if (!battle.martyrs.length) return null;
  return (
    <View style={{ gap: 6 }}>
      <Text accessibilityRole="header" style={{ color: palette.amber, fontSize: 24, textAlign: 'center' }}>من استشهد يومئذ</Text>
      <Names listed roster people={battle.martyrs} size={22} palette={palette} />
    </View>
  );
}

function Rosters({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  return <>
    {battle.sides?.map(side => <Roster key={side.beside.slug} title={`ممن شهدها مع ${sentenceName(side.beside)}`} palette={palette}><Names roster people={side.present} first={side.beside.slug} palette={palette} /></Roster>)}
    {battle.present.length ? <Roster title="ممن شهدها" palette={palette}><Names roster people={battle.present} palette={palette} /></Roster> : null}
  </>;
}

const PART_PAGES = {
  scenes: { door: 'مشاهدها', line: 'قصصها مرسومة', of: 'مشاهد', art: 'scenes', has: battle => scenesOfBattle(battle).length > 0 },
  map: { door: 'خريطتها', line: 'أين وقعت', of: 'خريطة', art: 'atlas', has: battle => !!battle.place },
  counts: { door: 'الأعداد', line: 'كم كانوا', of: 'أعداد', art: 'battles', has: ({ counts }) => Object.values(counts).some(Boolean) },
  people: { door: 'ممن شهدها', line: 'بعض من حضرها', of: 'ممن شهد', art: 'person', has: ({ present, martyrs, sides }) => present.length > 0 || martyrs.length > 0 || !!sides?.length },
} as const satisfies Record<string, { door: string; line: string; of: string; art: PostArt; has: (battle: AppBattle) => boolean }>;
type BattlePart = keyof typeof PART_PAGES;
const FEWEST_DOORS = 3;
const partsOf = (battle: AppBattle) => (Object.keys(PART_PAGES) as BattlePart[]).filter(part => PART_PAGES[part].has(battle));
const hasDoors = (battle: AppBattle) => partsOf(battle).length + (battleChapter(battle.slug) ? 1 : 0) >= FEWEST_DOORS;
export const battlePart = (part: string) => (part in PART_PAGES ? part as BattlePart : undefined);
export const battlePartHead = (battle: AppBattle, part: BattlePart) => ({ art: PART_PAGES[part].art, line: PART_PAGES[part].line, title: `${PART_PAGES[part].of} ${battle.name}` });

export function BattlePartView({ battle, part, palette }: { battle: AppBattle; part: BattlePart; palette: Palette }) {
  const aspect = useStripAspect();
  const width = usePageWidth();
  if (part === 'scenes') return <View style={{ gap: 24 }}>{scenesOfBattle(battle).map(id => <SceneCard key={id} id={id} palette={palette} width={width} />)}</View>;
  if (part === 'counts') return <View style={{ gap: PART_GAP }}><CountField whole battle={battle} palette={palette} /><CountField whole killed battle={battle} palette={palette} /></View>;
  if (part === 'people') return <View style={{ gap: PART_GAP }}><Martyrs battle={battle} palette={palette} /><Rosters battle={battle} palette={palette} /></View>;
  return battle.place ? (
    <View style={{ gap: 18 }}>
      <View style={{ marginHorizontal: -PAGE_GUTTER, aspectRatio: 1 / aspect }}><BattleMap places={[battle.place]} palette={palette} aspect={aspect} /></View>
      <PlaceWords battle={battle} palette={palette} />
      <MapWays battle={battle} />
    </View>
  ) : null;
}

export const REPORTS_BOOK = 'من سير أعلام النبلاء';

export function BattleReport({ battle, n, palette }: { battle: AppBattle; n: number; palette: Palette }) {
  const moment = battle.moments[n - 1];
  if (!moment) return null;
  const chapter = battleChapter(battle.slug);
  return (
    <View style={{ gap: 32 }}>
      <Scene whole battle={battle} moment={moment} n={n} bleed={PAGE_GUTTER} palette={palette} />
      {chapter ? <View style={{ alignItems: 'flex-start' }}><Button label={`قصص ${battle.name}`} Icon={FEATURE_ICON.stories} onPress={() => openStoryChapter(chapter)} /></View> : null}
    </View>
  );
}

export function BattleReports({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  if (!battle.moments.length) return null;
  return (
    <View style={{ gap: PART_GAP, paddingTop: PART_GAP }}>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 24, textAlign: 'right', paddingHorizontal: PROSE_INSET }}>{REPORTS_BOOK}</Text>
      {battle.moments.map((moment, i) => <Scene key={moment.title} battle={battle} moment={moment} n={i + 1} bleed={PAGE_GUTTER} palette={palette} />)}
    </View>
  );
}

function BattleDoors({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const chapter = battleChapter(battle.slug);
  const openPart = (part: BattlePart) => () => goTo({ pathname: '/battle-part', params: { slug: battle.slug, part } });
  return (
    <View style={{ gap: 30 }}>
      <View style={{ gap: 18 }}>
        <Opening battle={battle} bleed={PAGE_GUTTER} doors palette={palette} />
        <Tools battle={battle} doors palette={palette} />
        <BattleHero slug={battle.slug} palette={palette} />
      </View>
      <DoorWall palette={palette} doors={[
        ...(chapter ? [{ label: 'قصصها', line: 'ما جرى فيها', art: 'stories' as const, open: () => openStoryChapter(chapter) }] : []),
        ...partsOf(battle).map(part => ({ label: PART_PAGES[part].door, line: PART_PAGES[part].line, art: PART_PAGES[part].art, open: openPart(part) })),
      ]} />
    </View>
  );
}

export function BattleView({ battle, palette, page = false, brief = false }: { battle: AppBattle; palette: Palette; page?: boolean; brief?: boolean }) {
  const bleed = page ? PAGE_GUTTER : 0;
  const [first, ...rest] = battle.moments.map((moment, i) => <Scene key={`scene-${moment.title}`} battle={battle} moment={moment} n={i + 1} bleed={bleed} palette={palette} />);
  const { muslims, others, muslimsKilled, othersKilled } = battle.counts;
  if (page && hasDoors(battle)) return <BattleDoors battle={battle} palette={palette} />;
  return (
    <View style={{ gap: PART_GAP }}>
      <View style={{ gap: 18 }}>
        <Opening battle={battle} bleed={bleed} palette={palette} />
        {page ? <MapWays battle={battle} /> : null}
        {page ? <BattleHero slug={battle.slug} palette={palette} /> : null}
      </View>
      {brief ? null : <>
        {first}
        {muslims || others ? <CountField battle={battle} palette={palette} /> : null}
        {rest}
        {muslimsKilled || othersKilled ? <CountField killed battle={battle} palette={palette} /> : null}
        <Martyrs battle={battle} palette={palette} />
        <Rosters battle={battle} palette={palette} />
        <Ending battle={battle} palette={palette} />
      </>}
    </View>
  );
}
