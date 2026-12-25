import { useDeferredValue, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Send } from 'lucide-react-native';
import { ITQAN_KIND_NOTES, ITQAN_QUOTES, OPENING_KINDS, inKind, openingCardOf, openingFound, type OpeningCard, type OpeningKindId } from '@shared/quran/openingKinds';
import { OATH_SCHOLARS, SUYUTI_OATH_CARDS, oathGroups, scholarName, type OathScholar } from '@shared/quran/oathReadings';
import { OathScholarChips } from '@/components/OathScholars';
import { openingList } from '@/lib/quranViews';
import { Text } from '@/ui/Text';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { ayahOf, surahNames } from '@/lib/branches';
import { appScroll } from '@/lib/chrome';
import { shareCard } from '@/lib/shareImage';
import type { Palette } from '@/lib/theme';
import IconButton from '@/ui/IconButton';
import SaveButton from '@/ui/SaveButton';
import { CARD_PAD, CardWithRow } from '@/ui/Card';
import { CardPicture } from '@/ui/CardShare';
import type { Quote, Source } from '@/ui/sourceSlot';
import { editionsOf } from '@shared/quiz/sources';
import { FEATURE_ICON } from '@/components/featureIcons';
import SectionHead from '@/ui/SectionHead';
import type { HeadArt } from '@/ui/headArt';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import { useLater } from '@/lib/hooks/useLater';
import { OpeningRows } from '@/components/OpeningRows';
import InTurn from '@/ui/InTurn';
import MarkLegend from '@/components/MarkLegend';
import { likenessesIn } from '@shared/quran/wordMatch';

const KIND_ART: Record<OpeningKindId, HeadArt> = { praise: 'praise', letters: 'letters', call: 'call', statement: 'statement', oath: 'oaths', condition: 'condition', command: 'command', question: 'question', prayer: 'prayer_against', reason: 'reason' };
const FIRST_CARDS = 3;

const quoted = (quotes: readonly Quote[]): Source[] => quotes.map(quote => ({ line: quote.cite ?? '', quotes: [quote], editions: editionsOf([quote]) }));

function Opening({ card, sole, by, palette, onLayout }: { card: OpeningCard; sole: boolean; by: OathScholar | null; palette: Palette; onLayout?: (y: number) => void }) {
  const kindQuote = by === 'ibn-qayyim' && card.kind === 'oath' ? undefined : ITQAN_QUOTES.find(quote => quote.kind === card.kind);
  const sources = quoted([...(kindQuote ? [kindQuote] : []), ...(card.refs ?? [])]);
  const kindSource: Source[] = kindQuote ? [{ line: kindQuote.cite, quotes: [kindQuote, ...(ITQAN_KIND_NOTES[card.kind] ?? [])] }] : [];
  const cardSource: Source[] = card.refs ? [{ line: card.refs[0].cite!, quotes: card.refs }] : [];
  const marks = likenessesIn(card.rows.flatMap(row => row.words.map(word => ('text' in word ? word.mark?.kind : undefined))));
  const share = () => shareCard({ content: width => (
    <CardPicture width={width} palette={palette} pad={[0, CARD_PAD]} sources={sources}>
      <Text style={{ color: palette.ink, fontSize: 19, textAlign: 'right', paddingVertical: 8 }}>{card.title}</Text>
      <OpeningRows card={card} palette={palette} still edge={CARD_PAD} />
    </CardPicture>
  ) });
  return (
    <View style={{ marginBottom: 20, gap: 2 }} onLayout={onLayout && (e => onLayout(e.nativeEvent.layout.y))}>
      {!sole && <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right', paddingBottom: 4 }}>
        {card.title}{by && card.kind === 'oath' ? <Text style={{ color: palette.muted, fontSize: 13, fontWeight: '400' }}>{` · عند ${scholarName(by)}`}</Text> : null}
      </Text>}
      <CardWithRow uncapped="home" palette={palette} pad={[0, 16]} clip bleed source={[...kindSource, ...cardSource]}
        foot={<MarkLegend kinds={marks} palette={palette} />} row={<>
        {openingList().some(each => each.id === card.id) && <SaveButton saves={{ kind: 'opening', item: card.id, text: card.title }} />}
        <IconButton name="شارك" Icon={Send} label={`شارك ${card.title}`} onPress={share} />
      </>}>
        <OpeningRows card={card} palette={palette} conditions under={card.kind === 'oath' ? surah => <OathScholarChips surah={surah} palette={palette} /> : undefined} />
      </CardWithRow>
    </View>
  );
}

export default function OpeningsScreen() {
  const { palette, onScroll, atHead } = usePicturePage('openings');
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [kind, setKind] = useState<OpeningKindId | null>(null);
  const { at } = useLocalSearchParams<{ at?: string }>();
  const [by, setBy] = useState<OathScholar | null>(at && SUYUTI_OATH_CARDS.has(at) ? 'suyuti' : null);
  const others = useMemo(() => openingList().filter(card => card.kind !== 'oath'), []);
  const cards = useMemo(() => [...others, ...oathGroups(by).map(group => openingCardOf(group, ayahOf))], [others, by]);
  const [query, setQuery] = useState('');
  const typed = useDeferredValue(query.trim());
  const shown = (k: OpeningKindId) => cards.filter(card => (kind ? inKind(card, k) : card.kind === k) && openingFound(card, typed, surah => surahNames[surah]));
  const kinds = OPENING_KINDS.filter(k => (!kind || k.id === kind) && shown(k.id).length > 0);
  const atKind = cards.find(card => card.id === at)?.kind;
  const later = useLater();
  const place = useRef<{ kind?: number; card?: number; done?: boolean }>({});
  const placed = (part: 'kind' | 'card', y: number) => {
    place.current[part] = y;
    const { kind: top, card, done } = place.current;
    if (done || top === undefined || card === undefined) return;
    place.current.done = true;
    later.nextFrame(() => appScroll(() => scroll.current?.scrollTo({ y: Math.max(0, top + card - topSpace), animated: false }), false));
  };
  const first = new Set(kinds.flatMap(k => shown(k.id)).slice(0, FIRST_CARDS).map(card => card.id));
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar hub search={{ value: query, onChangeText: setQuery, placeholder: 'ابحث في فواتح السور', label: 'ابحث في فواتح السور' }} />
      <ScrollView ref={scroll} onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottom }}>
        <PageHead art="openings" title="فواتح السور" palette={palette} />
        <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 4, paddingBottom: 8 }}>
          <Chip role="tab" label="الكل" on={!kind} onPress={() => { setKind(null); scroll.current?.scrollTo({ y: 0, animated: false }); }} palette={palette} />
          {OPENING_KINDS.map(k => {
            const on = kind === k.id;
            return <Chip key={k.id} role="tab" label={k.label} on={on} onPress={() => { setKind(on ? null : k.id); scroll.current?.scrollTo({ y: 0, animated: false }); }} palette={palette} />;
          })}
        </View>
        {!kinds.length && <Empty text="لا سورة بهذا الاسم ولا فاتحة فيها هذه الكلمة" palette={palette} />}
        {kinds.map(k => {
          return (
            <View key={k.id} onLayout={k.id === atKind ? e => placed('kind', e.nativeEvent.layout.y) : undefined}>
              <View style={{ gap: 4, paddingTop: 8, marginBottom: 10 }}>
                <SectionHead Icon={FEATURE_ICON.openings} art={KIND_ART[k.id]} title={k.label} palette={palette} />
                {k.id === 'oath' && <>
                  <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right', paddingTop: 4 }}>جمّعها على قول</Text>
                  <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    <Chip role="radio" label="بلا تجميع" on={!by} onPress={() => setBy(null)} palette={palette} />
                    {OATH_SCHOLARS.map(scholar => <Chip key={scholar.id} role="radio" label={scholar.name} on={by === scholar.id} onPress={() => setBy(scholar.id)} palette={palette} />)}
                  </View>
                </>}
              </View>
              {shown(k.id).map(card => (
                <InTurn key={card.id} now={!!at || first.has(card.id)}>
                  <Opening card={card} sole={cards.filter(each => each.kind === k.id).length === 1} by={by} palette={palette} onLayout={card.id === at && !kind ? y => placed('card', y) : undefined} />
                </InTurn>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </PicturePage>
  );
}

