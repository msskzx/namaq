import { Fragment, useCallback, useMemo, useRef, useState, type ComponentRef, type MutableRefObject } from 'react';
import { Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import Animated from 'react-native-reanimated';
import { Text } from '@/ui/Text';
import gharib from '@shared/data/quran/gharib';
import gharibWords from '@shared/data/quran/gharibWords.json';
import mufradat from '@shared/data/quran/mufradat';
import { num } from '@shared/quran/arabicNumber';
import { countsBySurah, lemmasAtMushafWord, mushafPlacesOf, placesOf } from '@shared/quran/words';
import { gharibOfPlaces, mufradatOfPlaces, type GharibPlaced, type GharibWordsData } from '@shared/quran/gharib';
import { ayahOf, surahNames } from '@/lib/branches';
import { readAyah } from '@/lib/openReader';
import { bookState, useBooks } from '@/lib/books';
import { ayahMushafWords } from '@/lib/mushaf';
import { TOP, nextCompactBy, type ScrollPoint } from '@/lib/scrollShrink';
import { appScroll, byReader } from '@/lib/chrome';
import { corpusText, words } from '@/lib/words';
import { washOf, type Palette } from '@/lib/theme';
import { hiddenProps, useSlideAway } from '@/ui/motion';
import { useTopBarSpace } from '@/ui/TopBar';
import { StickyUnderBar, useStuckLine } from '@/ui/UnderBar';
import AyahFlow, { AyahWords, QuranWord } from './quran/text/AyahFlow';
import LitAyat from './quran/text/LitAyat';
import Preserved from '@/ui/Preserved';
import { Mufradat, gharibSource } from './GharibSheet';
import MukhtarCard from './MukhtarCard';
import { MUKHTAR_BOOK, mukhtarOfRoot } from '@shared/lexicon/mukhtar';
import { maqayisOfRoot } from '@shared/lexicon/maqayis';
import { useMaqayis } from '@/lib/maqayis';
import MaqayisCard from '@/components/MaqayisCard';
import Sheet from '@/ui/Sheet';
import SurahStrip from './SurahStrip';
import Card from '@/ui/Card';
import { NoShare, SharedCard, ShareHead } from '@/ui/CardShare';
import Chip from '@/ui/Chip';
import Tabs from '@/ui/Tabs';
import { BUTTON_HEIGHT } from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { FEATURE_ICON } from '@/components/featureIcons';
import PostHead from '@/ui/PostHead';
import WordFace from './WordFace';
import { useLater } from '@/lib/hooks/useLater';

export const PLACES_STEP = 20;

type Section = 'places' | 'gharib' | 'mufradat' | 'mukhtar' | 'maqayis';
const SECTION_NAMES: Record<Section, string> = { places: 'المواضع', gharib: 'ابن قتيبة', mufradat: 'الراغب', mukhtar: MUKHTAR_BOOK, maqayis: 'ابن فارس' };

const SETTLE_MS = 150;

export default function WordSheet({ lemmas, onClose, palette }: { lemmas: number[] | null; onClose: () => void; palette: Palette }) {
  const [kept, setKept] = useState({ lemmas, opened: 0 });
  if (lemmas?.length && lemmas !== kept.lemmas) setKept({ lemmas, opened: kept.opened + 1 });
  return (
    <Sheet open={!!lemmas?.length} onClose={onClose} palette={palette}>
      <NoShare.Provider value>{kept.lemmas?.length ? <SheetWord key={kept.opened} lemmas={kept.lemmas} onOpen={onClose} palette={palette} /> : null}</NoShare.Provider>
    </Sheet>
  );
}

export function SheetWord({ lemmas, onOpen, palette }: { lemmas: number[]; onOpen: () => void; palette: Palette }) {
  const [hidden, onScroll, reveal] = useHideOnScroll();
  return <WordView lemmas={lemmas} onOpen={onOpen} hidden={hidden} onScroll={onScroll} reveal={reveal} palette={palette} />;
}

export function useHideOnScroll(): [boolean, (event: NativeSyntheticEvent<NativeScrollEvent>) => void, () => void] {
  const [hidden, setHidden] = useState(false);
  const last = useRef<ScrollPoint | null>(null);
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const now = { y: contentOffset.y, maxY: Math.max(0, contentSize.height - layoutMeasurement.height) };
    setHidden(was => nextCompactBy(was, last.current ?? { y: 0, maxY: now.maxY }, now, byReader()));
    last.current = now;
  }, []);
  return [hidden, onScroll, useCallback(() => setHidden(false), [])];
}

// see docs/plans/word-counts-app.md
export function WordView({ lemmas, onOpen, toTop, hidden, onScroll, reveal, bottom = 16, full = false, palette }: {
  toTop?: MutableRefObject<() => void>;
  lemmas: number[]; onOpen?: () => void; hidden: boolean; onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; reveal: () => void;
  bottom?: number;
  full?: boolean; palette: Palette;
}) {
  useBooks();
  const [picked, setPicked] = useState(0);
  const [section, setSection] = useState<Section>('places');
  const [shown, setShown] = useState(PLACES_STEP);
  const id = lemmas[picked];
  const places = useMemo(() => placesOf(words, id), [id]);
  const counts = useMemo(() => countsBySurah(places), [places]);
  const gharibOn = bookState('gharib') === 'on';
  const mufradatOn = bookState('mufradat') === 'on';
  const mushafPlaces = useMemo(() => mushafPlacesOf(words, id), [id]);
  const entries = useMemo(() => (gharibOn ? gharibOfPlaces(gharib, gharibWords as unknown as GharibWordsData, mushafPlaces) : []), [mushafPlaces, gharibOn]);
  const articles = useMemo(() => (mufradatOn && words.lemmas[id][2]
    ? mufradatOfPlaces(mufradat, mushafPlaces.map(({ key, words: at }) => ({ key, words: at.filter(word => lemmasAtMushafWord(words, key, word).length === 1) })))
    : []), [id, mushafPlaces, mufradatOn]);
  const mukhtarOn = bookState('mukhtar') === 'on';
  const lexicon = useMemo(() => (mukhtarOn && words.lemmas[id][2] ? mukhtarOfRoot(words.lemmas[id][2]) : null), [id, mukhtarOn]);
  const maqayis = useMaqayis();
  const faris = useMemo(() => (maqayis && words.lemmas[id][2] ? maqayisOfRoot(maqayis, words.lemmas[id][2]) : null), [id, maqayis]);
  const found = { places: true, gharib: entries.length > 0, mufradat: articles.length > 0, mukhtar: !!lexicon, maqayis: !!faris };
  const sections = (['places', 'gharib', 'mufradat', 'mukhtar', 'maqayis'] as const).filter(at => found[at]);
  const showing = sections.includes(section) ? section : 'places';
  const [surah, setSurah] = useState<number | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  if (toTop) toTop.current = () => scroll.current?.scrollTo({ y: 0, animated: true });
  const tops = useRef(new Map<string, number>());
  const sectionsAt = useRef(0);
  const stuck = useRef(0);
  const pageTop = useTopBarSpace() + 8;
  const line = useStuckLine();
  const under = full ? line : 0;
  const pending = useRef<string | null>(null);
  const [top, setTop] = useState(0);
  const [sliding, setSliding] = useState(false);
  const away = hidden && !sliding;
  const slide = useSlideAway(away, 'top', top);
  const timer = useLater();
  const settled = () => timer.after(SETTLE_MS, reveal);
  const scrolled = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentSize, layoutMeasurement } = event.nativeEvent;
    if (contentSize.height - layoutMeasurement.height + (away ? top : 0) > top + TOP) onScroll(event);
  };
  const jump = (y: number) => { appScroll(() => scroll.current?.scrollTo({ y, animated: false }), false); settled(); };
  const onSlide = (now: boolean) => { setSliding(now); if (!now) settled(); };
  const [name, count, root] = words.lemmas[id];
  const open = (key: string) => { onOpen?.(); readAyah(key); };
  const restart = () => { setShown(PLACES_STEP); setSurah(null); tops.current.clear(); pending.current = null; scroll.current?.scrollTo({ y: 0, animated: false }); };
  const pickSurah = (at: number) => {
    setSurah(at);
    const first = places.findIndex(place => place.key.startsWith(`${at + 1}:`));
    const key = places[first].key;
    const y = tops.current.get(key);
    if (first < shown && y !== undefined) jump(y - stuck.current - under);
    else { pending.current = key; if (first >= shown) setShown(first + PLACES_STEP); }
  };
  const total = showing === 'gharib' ? entries.length : places.length;
  const head = <ShareHead title={`«${name}»`} sub={root ? `جذرها «${root}»` : undefined} palette={palette} />;
  const lemmaTabs = (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {lemmas.map((lemma, i) => (
        <Chip key={lemma} role="tab" lit quran label={words.lemmas[lemma][0]} on={i === picked} palette={palette} onPress={() => { setPicked(i); restart(); }} />
      ))}
    </View>
  );
  const sectionTabs = sections.length > 1 && <Tabs options={sections.map(at => ({ key: at, label: SECTION_NAMES[at] }))} value={showing}
    onChange={at => { setSection(at); restart(); }} label="أقسام الكلمة" palette={palette} />;
  const charted = showing === 'places' && places.length > 0;
  const strip = charted && <SurahStrip counts={counts} picked={surah} onPick={full ? setSurah : pickSurah} onLift={full ? pickSurah : undefined} onSliding={onSlide} names={surahNames} palette={palette} />;
  return (
    <View style={{ flexShrink: 1, flexGrow: 1 }}>
      {!full && <Animated.View {...hiddenProps(away)} style={[{ overflow: 'hidden' }, top ? slide.frame : null]}>
        <Animated.View onLayout={event => setTop(event.nativeEvent.layout.height)} style={[{ position: top ? 'absolute' : 'relative', left: 0, right: 0, paddingHorizontal: 18, paddingBottom: 10, gap: 6 }, slide.content]}>
          {lemmas.length > 1
            ? lemmaTabs
            : <QuranWord header look={{ color: palette.accent }} place={{ textAlign: 'right' }}>{name}</QuranWord>}
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>
            {`ترد في القرآن ${num(count)} مرة في ${num(places.length)} آية${root ? `، وجذرها «${root}»` : ''}`}
            {showing === 'places' && surah !== null && <Text style={{ color: palette.accent, fontSize: 15 }}>{`، منها ${num(counts[surah])} في ${surahNames[surah + 1]}`}</Text>}
          </Text>
          {sectionTabs}
          {strip}
        </Animated.View>
      </Animated.View>}
      <ScrollView key={id} ref={scroll} onScroll={scrolled} scrollEventThrottle={16} stickyHeaderIndices={full && charted ? [1] : undefined} StickyHeaderComponent={full ? StickyUnderBar : undefined} style={{ flexShrink: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: full ? pageTop : 0, gap: 10, paddingBottom: bottom }}>
        {full && <View style={{ gap: 18, marginBottom: 8 }}>
          {lemmas.length > 1 && lemmaTabs}
          <WordFace name={name} root={root || undefined} count={count} ayat={places.length} counts={counts} entries={entries} article={articles[0]}
            onOpen={open} onWhole={() => { setSection('mufradat'); setShown(PLACES_STEP); jump((full ? pageTop : 0) + sectionsAt.current - under); }} palette={palette} />
          <View style={{ gap: 8 }} onLayout={event => { sectionsAt.current = event.nativeEvent.layout.y; }}>
            <PostHead Icon={FEATURE_ICON.mushaf} title="مواضعها" sub={`${num(places.length)} آية`} palette={palette} />
            {sectionTabs}
          </View>
        </View>}
        {full && charted && <View onLayout={event => { stuck.current = event.nativeEvent.layout.height; }} style={{ backgroundColor: palette.paper, paddingBottom: 4 }}>
          {strip}
          <Text style={{ color: palette.accent, fontSize: 15, lineHeight: 24, minHeight: 24, textAlign: 'right' }}>{surah !== null ? `منها ${num(counts[surah])} في ${surahNames[surah + 1]}` : ''}</Text>
        </View>}
        {showing === 'places' && places.slice(0, shown).map(({ key, words: marked }) => {
          const [s, number] = key.split(':').map(Number);
          const place = `${surahNames[s] ?? num(s)} ${num(number)}`;
          const text = corpusText(ayahOf(key)?.words ?? []);
          return (
            <Card key={key} palette={palette} pad={[7, 14]} onPress={() => open(key)}
              onLayout={event => {
                const y = event.nativeEvent.layout.y;
                tops.current.set(key, y);
                if (pending.current === key) { pending.current = null; jump(y - stuck.current - under); }
              }} accessibilityRole="button" accessibilityLabel={`افتح ${place} في المصحف`}>
              <AyahFlow color={palette.ink} menu={false}>
                {text.map((word, i) => <AyahWords key={i} look={marked.includes(i) ? { color: palette.accent } : undefined}>{`${i ? ' ' : ''}${word}`}</AyahWords>)}
              </AyahFlow>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <FEATURE_ICON.mushaf size={16} color={palette.muted} />
                <Text style={{ color: palette.muted, fontSize: 13 }}>{place}</Text>
              </View>
            </Card>
          );
        })}
        {showing === 'gharib' && entries.slice(0, shown).map((entry, i) => (
          <Fragment key={entry.at}>
            {entry.phrase && !entries[i - 1]?.phrase && <Text style={{ color: palette.muted, fontSize: 16, textAlign: 'right', marginTop: 8 }}>في عبارة</Text>}
            <GharibCard entry={entry} onOpen={open} head={head} palette={palette} />
          </Fragment>
        ))}
        {showing === 'mufradat' && articles.map(article => <Mufradat key={article.at} article={article} head={head} palette={palette} />)}
        {showing === 'mukhtar' && lexicon && <MukhtarCard found={lexicon} head={head} palette={palette} />}
        {showing === 'maqayis' && faris && <MaqayisCard found={faris} head={head} palette={palette} />}
        {(showing === 'places' || showing === 'gharib') && shown < total && (
          <Pressable onPress={() => setShown(shown + PLACES_STEP)} accessibilityRole="button"
            style={{ alignSelf: 'center', minHeight: 44, paddingHorizontal: 20, borderRadius: 10, borderWidth: 1, borderColor: palette.rule, justifyContent: 'center' }}>
            <Text style={{ color: palette.ink, fontSize: 16 }}>{`المزيد (${num(total - shown)})`}</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

function GharibCard({ entry, onOpen, head, palette }: { entry: GharibPlaced; onOpen: (key: string) => void; head: React.ReactNode; palette: Palette }) {
  const [surah, number] = entry.key.split(':').map(Number);
  const place = `${surahNames[surah] ?? num(surah)} ${num(number)}`;
  const ayah = useMemo(() => ayahMushafWords(entry.key), [entry.key]);
  return (
    <SharedCard palette={palette} pad={[10, 14]} source={gharibSource(entry)} shareHead={head} shareLabel={`شارك كلام ابن قتيبة في ${place}`}
      lead={<IconButton name="المصحف" Icon={FEATURE_ICON.mushaf} label={`افتح ${place} في المصحف`} onPress={() => onOpen(entry.key)} />}
      row={<Text style={{ color: palette.muted, fontSize: 14, lineHeight: BUTTON_HEIGHT }}>{place}</Text>}>
      <LitAyat ayat={[{ words: ayah, lit: entry.words }]} menu={false} palette={palette} />
      <View style={{ height: 1, backgroundColor: washOf(palette, 'rule'), marginVertical: 6 }} />
      <Preserved passage={entry.passage} quran={palette.accent} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
    </SharedCard>
  );
}
