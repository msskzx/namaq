import { useWindowDimensions, View } from 'react-native';
import { usePageWidth } from '@/ui/column';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import QuoteBar from '@/ui/QuoteBar';
import PullQuote from '@/ui/PullQuote';
import { PassageSave, PassageShare, ShareHead } from '@/ui/CardShare';
import { momentItem } from '@shared/feedItems';
import { sourcesOf } from '@/ui/SourceLine';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { Section } from '@/components/QuizForm';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import { battleLine, courseTitle, type AppBattle, type AppMoment } from '@shared/battles/battle';
import { momentWords } from '@shared/hadith/reportText';
import Preserved from '@/ui/Preserved';
import { num } from '@shared/quran/arabicNumber';
import BattleMap, { MAP_ASPECT } from '@/components/battles/BattleMap';
import { Counts, People, Readings, Refs } from '@/components/battles/BattleParts';
import { BattleHero } from '@/components/Hero';
import { FEATURE_ICON } from '@/components/featureIcons';
import { sentenceName } from '@/lib/tarajim';
import { openPlace } from '@/lib/ways';

function HeadBody({ battle, palette, page = false }: { battle: AppBattle; palette: Palette; page?: boolean }) {
  const said = battle.place?.quote;
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.amber, fontSize: 15, textAlign: 'right' }}>{battleLine(battle)}</Text>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 44, textAlign: 'right' }}>{battle.name}</Text>
      {battle.place ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Text style={{ flexShrink: 1, color: palette.muted, fontSize: 16, textAlign: 'right' }}>{battle.place.name}</Text>
          {page ? <Button label="صفحة الموضع" Icon={FEATURE_ICON.place} onPress={() => openPlace(battle.place!.name)} /> : null}
        </View>
      ) : null}
      {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={17} palette={palette} /> : null}
      <Refs refs={[battle.kind, battle.year, battle.place].flatMap(value => value?.refs ?? [])} palette={palette} />
      <Readings values={[battle.kind, battle.year]} palette={palette} />
    </View>
  );
}

function Head({ battle, palette, page }: { battle: AppBattle; palette: Palette; page: boolean }) {
  return (
    <View style={{ gap: 4 }}>
      <HeadBody battle={battle} palette={palette} page={page} />
      <View style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 8 }}>
        <PassageSave saves={{ kind: 'battle', item: battle.slug, text: battle.name }} />
        <PassageShare label={`شارك ${battle.name}`} palette={palette} gap={10} sources={sourcesOf(uniqueSources([battle.kind, battle.year, battle.place]
          .flatMap(value => value?.refs ?? []).map(citeSource)))}>
          {battle.place ? <View style={{ aspectRatio: 1 / MAP_ASPECT }}><BattleMap places={[battle.place]} palette={palette} /></View> : null}
          <HeadBody battle={battle} palette={palette} />
        </PassageShare>
      </View>
    </View>
  );
}

const sceneName = (n: number) => `المشهد ${num(n)}`;

function Scene({ battle, moment, n, palette, head }: { battle: AppBattle; moment: AppMoment; n: number; palette: Palette; head: React.ReactNode }) {
  const share = <PassageShare label={`شارك ${sceneName(n)}`} head={head} palette={palette} gap={8}
    sources={sourcesOf(uniqueSources([citeSource({ text: '', cite: moment.cite, url: moment.url })]))}>
    <SceneBody moment={moment} palette={palette} />
  </PassageShare>;
  return (
    <View style={{ gap: 8, paddingTop: n > 1 ? 18 : 10, borderTopWidth: n > 1 ? 1 : 0, borderColor: palette.rule }}>
      <SceneBody moment={moment} palette={palette} />
      <View style={{ flexDirection: 'row', justifyContent: 'flex-start', gap: 8 }}>
        <PassageSave saves={{ kind: 'moment', item: momentItem(battle.slug, n), text: `${battle.name}، ${moment.title}` }} />{share}
      </View>
    </View>
  );
}

function SceneBody({ moment, palette }: { moment: AppMoment; palette: Palette }) {
  const told = momentWords(moment);
  const body = { color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right' as const };
  return (
    <View style={{ gap: 8 }}>
      {told.isnad ? <Preserved inline passage={told.isnad} quran={palette.quote} style={{ color: palette.muted, fontSize: 14, lineHeight: 24, textAlign: 'right' }} /> : null}
      {'whole' in told ? <Preserved inline passage={told.whole} quran={palette.quote} style={body} /> : <>
        <Preserved inline passage={told.lead} quran={palette.quote} style={body} />
        <PullQuote saying={told.saying} {...(told.mark ? { mark: told.mark } : {})} palette={palette} />
        {told.rest ? <Preserved inline passage={told.rest} quran={palette.quote} style={body} /> : null}
      </>}
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{moment.grading}</Text>
      <Refs refs={[{ text: '', cite: moment.cite, url: moment.url }]} palette={palette} />
      {moment.people.length ? <People people={moment.people} palette={palette} /> : null}
    </View>
  );
}

const LYING_STRIP = 0.4;

function useMapAspect() {
  const { width, height } = useWindowDimensions();
  const page = usePageWidth();
  return width > height ? Math.min(MAP_ASPECT, (height * LYING_STRIP) / page) : MAP_ASPECT;
}

export function BattleView({ battle, palette, page = false, brief = false }: { battle: AppBattle; palette: Palette; page?: boolean; brief?: boolean }) {
  const head = <ShareHead title={battle.name} palette={palette} />;
  const aspect = useMapAspect();
  return <>
    {battle.place ? <View style={page ? { marginHorizontal: -PAGE_GUTTER, marginTop: -PAGE_GUTTER, aspectRatio: 1 / aspect } : { aspectRatio: 1 / aspect }}><BattleMap places={[battle.place]} palette={palette} aspect={aspect} /></View> : null}
    {page ? <BattleHero slug={battle.slug} palette={palette} /> : null}
    <Head battle={battle} palette={palette} page={page} />
    {!brief && battle.moments.length ? <>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, textAlign: 'right', marginTop: 10 }}>{courseTitle(battle.kind?.value)}</Text>
      {battle.moments.map((moment, i) => <Scene key={`scene-${moment.title}`} battle={battle} moment={moment} n={i + 1} palette={palette} head={head} />)}
    </> : null}
    {!brief && Object.values(battle.counts).some(Boolean) ? <Section uncapped={page ? 'home' : 'opened'} title="العدد" palette={palette} share={{ head }}><Counts battle={battle} palette={palette} /></Section> : null}
    {!brief && battle.martyrs.length ? <Section uncapped="later" title="من استشهد يومئذ" palette={palette} share={{ head }}><People people={battle.martyrs} roster palette={palette} /></Section> : null}
    {!brief ? battle.sides?.map(side => <Section uncapped="later" key={side.beside.slug} title={`ممن شهدها مع ${sentenceName(side.beside)}`} palette={palette} share={{ head }}><People people={side.present} roster first={side.beside.slug} palette={palette} /></Section>) : null}
    {!brief && battle.present.length ? <Section uncapped="later" title="ممن شهدها" palette={palette} share={{ head }}><People people={battle.present} roster palette={palette} /></Section> : null}
  </>;
}
