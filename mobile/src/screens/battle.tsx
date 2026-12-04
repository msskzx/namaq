import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Text } from '@/ui/Text';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import QuoteBar from '@/ui/QuoteBar';
import PullQuote from '@/ui/PullQuote';
import { PassageShare, ShareHead } from '@/ui/CardShare';
import { sourcesOf } from '@/ui/SourceLine';
import { citeSource, uniqueSources } from '@shared/quiz/sources';
import { Section } from '@/components/QuizForm';
import { usePalette, type Palette } from '@/lib/theme';
import { useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { back } from '@/lib/ways';
import { battleOf } from '@/lib/battles';
import { battleLine, courseTitle, prophetSaying, type AppBattle, type AppMoment } from '@shared/battles/battle';
import { quotedPlace } from '@shared/battles/places';
import { num } from '@shared/quran/arabicNumber';
import BattleMap, { MAP_ASPECT } from '@/components/battles/BattleMap';
import { Counts, People, Readings, Refs } from '@/components/battles/BattleParts';

function HeadBody({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  const said = battle.place?.refs.find(ref => ref.text && quotedPlace(ref.cite));
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: palette.amber, fontSize: 15, textAlign: 'right' }}>{battleLine(battle)}</Text>
      <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 44, lineHeight: 60, textAlign: 'right' }}>{battle.name}</Text>
      {battle.location ? <Text style={{ color: palette.muted, fontSize: 16, textAlign: 'right' }}>{battle.location.value}</Text> : null}
      {said ? <QuoteBar pieces={[{ text: said.text, name: false }]} tone={palette.rule} size={17} palette={palette} /> : null}
      <Refs refs={[battle.kind, battle.year, battle.location, battle.place].flatMap(value => value?.refs ?? [])} palette={palette} />
      <Readings values={[battle.kind, battle.year, battle.location]} palette={palette} />
    </View>
  );
}

function Head({ battle, palette }: { battle: AppBattle; palette: Palette }) {
  return (
    <View style={{ gap: 4 }}>
      <HeadBody battle={battle} palette={palette} />
      <View style={{ alignItems: 'flex-start' }}>
        <PassageShare label={`شارك ${battle.name}`} palette={palette} gap={10} sources={sourcesOf(uniqueSources([battle.kind, battle.year, battle.location, battle.place]
          .flatMap(value => value?.refs ?? []).map(citeSource)))}>
          {battle.place ? <View style={{ aspectRatio: 1 / MAP_ASPECT }}><BattleMap places={[battle.place]} palette={palette} /></View> : null}
          <HeadBody battle={battle} palette={palette} />
        </PassageShare>
      </View>
    </View>
  );
}

const sceneName = (n: number) => `المشهد ${num(n)}`;

function Scene({ moment, n, palette, head }: { moment: AppMoment; n: number; palette: Palette; head: React.ReactNode }) {
  const share = <PassageShare label={`شارك ${sceneName(n)}`} head={head} palette={palette} gap={8}
    sources={sourcesOf(uniqueSources([citeSource({ text: '', cite: moment.cite, url: moment.url })]))}>
    <SceneBody moment={moment} palette={palette} />
  </PassageShare>;
  return (
    <View style={{ gap: 8, paddingTop: n > 1 ? 18 : 10, borderTopWidth: n > 1 ? 1 : 0, borderColor: palette.rule }}>
      <SceneBody moment={moment} palette={palette} />
      <View style={{ alignItems: 'flex-start' }}>{share}</View>
    </View>
  );
}

function SceneBody({ moment, palette }: { moment: AppMoment; palette: Palette }) {
  const split = prophetSaying(moment.quote);
  const body = { color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right' as const };
  return (
    <View style={{ gap: 8 }}>
      {moment.isnad ? <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 24, textAlign: 'right' }}>{moment.isnad}</Text> : null}
      {split ? <>
        <Text style={body}>{split.lead}</Text>
        <PullQuote text={split.saying} palette={palette} />
        {split.rest ? <Text style={body}>{split.rest}</Text> : null}
      </> : <Text style={body}>{moment.quote}</Text>}
      <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right' }}>{moment.grading}</Text>
      <Refs refs={[{ text: '', cite: moment.cite, url: moment.url }]} palette={palette} />
      {moment.people.length ? <People people={moment.people} palette={palette} /> : null}
    </View>
  );
}

export function BattleView({ battle, palette, page = false }: { battle: AppBattle; palette: Palette; page?: boolean }) {
  const head = <ShareHead title={battle.name} palette={palette} />;
  return <>
    {battle.place ? <View style={page ? { marginHorizontal: -16, marginTop: -16, aspectRatio: 1 / MAP_ASPECT } : { aspectRatio: 1 / MAP_ASPECT }}><BattleMap places={[battle.place]} palette={palette} /></View> : null}
    <Head battle={battle} palette={palette} />
    {battle.moments.length ? <>
      <Text accessibilityRole="header" style={{ color: palette.accent, fontSize: 18, textAlign: 'right', marginTop: 10 }}>{courseTitle(battle.kind?.value)}</Text>
      {battle.moments.map((moment, i) => <Scene key={`scene-${moment.title}`} moment={moment} n={i + 1} palette={palette} head={head} />)}
    </> : null}
    {Object.values(battle.counts).some(Boolean) ? <Section title="العدد" palette={palette} share={{ head }}><Counts battle={battle} palette={palette} /></Section> : null}
    {battle.martyrs.length ? <Section title="من استشهد يومئذ" palette={palette} share={{ head }}><People people={battle.martyrs} roster palette={palette} /></Section> : null}
    {battle.present.length ? <Section title="ممن شهدها" palette={palette} share={{ head }}><People people={battle.present} roster palette={palette} /></Section> : null}
  </>;
}

export default function BattleScreen() {
  const palette = usePalette();
  const shrink = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const { slug = '' } = useLocalSearchParams<{ slug?: string }>();
  const battle = battleOf(slug);
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={back} />
      {battle ? <ScrollView onScroll={shrink} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: topSpace + 16, paddingBottom: bottom, gap: 14 }}>
        <BattleView battle={battle} palette={palette} page />
      </ScrollView> : null}
    </View>
  );
}
