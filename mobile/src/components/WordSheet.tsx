import { Fragment, useContext, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Text } from '@/ui/Text';
import { counted, num } from '@shared/quran/arabicNumber';
import { countsBySurah, lemmasAtMushafWord, mushafPlacesOf, placesOf } from '@shared/quran/words';
import type { GharibPlaced } from '@shared/quran/gharib';
import { ayahOf, surahNames } from '@/lib/branches';
import { readAyah } from '@/lib/openReader';
import { bookState, useBooks } from '@/lib/books';
import { ayahMushafWords } from '@/lib/mushaf';
import { TOP } from '@/lib/scrollShrink';
import { appScroll } from '@/lib/chrome';
import { corpusText, words } from '@/lib/words';
import { washOf, type Palette } from '@/lib/theme';
import PageHead from '@/ui/PageHead';
import { useStuckLine } from '@/ui/UnderBar';
import AyahFlow, { AyahWords, QuranWord } from './quran/text/AyahFlow';
import AyahPlace from './quran/text/AyahPlace';
import LitAyat from './quran/text/LitAyat';
import Preserved from '@/ui/Preserved';
import { Mufradat, gharibSource } from './GharibSheet';
import MukhtarCard from './MukhtarCard';
import OpenButton from '@/ui/OpenButton';
import { goTo } from '@/lib/ways';
import { MUKHTAR_BOOK, mukhtarOfRoot } from '@shared/lexicon/mukhtar';
import { useMaqayis } from '@/lib/maqayis';
import MaqayisCard from '@/components/MaqayisCard';
import Sheet from '@/ui/Sheet';
import SurahStrip from './SurahStrip';
import Card from '@/ui/Card';
import { OpenCards } from '@/ui/cardContext';
import { NoShare, SharedCard, ShareHead } from '@/ui/CardShare';
import Chip from '@/ui/Chip';
import Tabs from '@/ui/Tabs';
import OpenPart from '@/ui/OpenPart';
import { FEATURE_ICON } from '@/components/featureIcons';
import PostHead from '@/ui/PostHead';
import WordFace, { WordCounts } from './WordFace';
import { useLater } from '@/lib/hooks/useLater';
import { useSheetHead } from '@/ui/SheetHead';
import { gharibAtPlaces, mufradatAtPlaces } from '@shared/quran/wordBooks';
import { SECTION_LINE } from '@/lib/sectionLines';

export const PLACES_STEP = 20;

type Section = 'places' | 'gharib' | 'mufradat' | 'mukhtar' | 'maqayis';
const SECTION_NAMES: Record<Section, string> = { places: 'المواضع', gharib: 'ابن قتيبة', mufradat: 'الراغب', mukhtar: MUKHTAR_BOOK, maqayis: 'ابن فارس' };

const SETTLE_MS = 150;

export default function WordSheet({ lemmas, onClose, palette }: { lemmas: number[] | null; onClose: () => void; palette: Palette }) {
  const [kept, setKept] = useState({ lemmas, opened: 0 });
  if (lemmas?.length && lemmas !== kept.lemmas) setKept({ lemmas, opened: kept.opened + 1 });
  return (
    <Sheet open={!!lemmas?.length} onClose={onClose} palette={palette} title="الكلمة في القرآن">
      <NoShare.Provider value>{kept.lemmas?.length ? <SheetWord key={kept.opened} lemmas={kept.lemmas} onOpen={onClose} palette={palette} /> : null}</NoShare.Provider>
    </Sheet>
  );
}

export function SheetWord({ lemmas, onOpen, palette }: { lemmas: number[]; onOpen: () => void; palette: Palette }) {
  return <WordView lemmas={lemmas} onOpen={onOpen} palette={palette} />;
}

// see docs/plans/word-counts-app.md
export function WordView({ lemmas, onOpen, onScroll, reveal, bottom = 16, full = false, palette }: {
  lemmas: number[]; onOpen?: () => void; onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; reveal?: () => void;
  bottom?: number;
  full?: boolean; palette: Palette;
}) {
  useBooks();
  const sheetHead = useSheetHead();
  const [picked, setPicked] = useState(0);
  const [section, setSection] = useState<Section>('places');
  const [shown, setShown] = useState(PLACES_STEP);
  const id = lemmas[picked];
  const places = useMemo(() => placesOf(words, id), [id]);
  const counts = useMemo(() => countsBySurah(places), [places]);
  const gharibOn = bookState('gharib') === 'on';
  const mufradatOn = bookState('mufradat') === 'on';
  const mushafPlaces = useMemo(() => mushafPlacesOf(words, id), [id]);
  const entries = useMemo(() => (gharibOn ? gharibAtPlaces(mushafPlaces) : []), [mushafPlaces, gharibOn]);
  const articles = useMemo(() => (mufradatOn && words.lemmas[id][2]
    ? mufradatAtPlaces(mushafPlaces.map(({ key, words: at }) => ({ key, words: at.filter(word => lemmasAtMushafWord(words, key, word).length === 1) })))
    : []), [id, mushafPlaces, mufradatOn]);
  const mukhtarOn = bookState('mukhtar') === 'on';
  const lexicon = useMemo(() => (mukhtarOn && words.lemmas[id][2] ? mukhtarOfRoot(words.lemmas[id][2]) : null), [id, mukhtarOn]);
  const [faris] = useMaqayis(words.lemmas[id][2] ? [words.lemmas[id][2]] : []);
  const found = { places: true, gharib: entries.length > 0, mufradat: articles.length > 0, mukhtar: !!lexicon, maqayis: !!faris };
  const sections = (['places', 'gharib', 'mufradat', 'mukhtar', 'maqayis'] as const).filter(at => found[at]);
  const showing = sections.includes(section) ? section : 'places';
  const [surah, setSurah] = useState<number | null>(null);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef(new Map<string, number>());
  const sectionsAt = useRef(0);
  const faceAt = useRef(0);
  const line = useStuckLine();
  const under = full ? line : 0;
  const pending = useRef<string | null>(null);
  const timer = useLater();
  const settled = () => { if (reveal) timer.after(SETTLE_MS, reveal); };
  const scrolled = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentSize, layoutMeasurement } = event.nativeEvent;
    if (contentSize.height - layoutMeasurement.height > TOP) onScroll?.(event);
  };
  const jump = (y: number) => { appScroll(() => scroll.current?.scrollTo({ y, animated: false }), false); settled(); };
  const onSlide = (now: boolean) => { if (!now) settled(); };
  const [name, count, root] = words.lemmas[id];
  const open = (key: string) => { onOpen?.(); readAyah(key); };
  const openEntry = (at: number) => { onOpen?.(); goTo({ pathname: '/lexicon-entry', params: { at: String(at) } }); };
  const restart = () => { setShown(PLACES_STEP); setSurah(null); tops.current.clear(); pending.current = null; };
  const pickSurah = (at: number) => {
    setSurah(at);
    const first = places.findIndex(place => place.key.startsWith(`${at + 1}:`));
    const key = places[first].key;
    const y = tops.current.get(key);
    if (first < shown && y !== undefined) jump(y - under);
    else { pending.current = key; if (first >= shown) setShown(first + PLACES_STEP); }
  };
  const total = showing === 'gharib' ? entries.length : places.length;
  const head = <ShareHead title={`«${name}»`} sub={root ? `جذرها «${root}»` : undefined} palette={palette} />;
  const lemmaTabs = (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {lemmas.map((lemma, i) => (
        <Chip key={lemma} role="tab" lit quran label={words.lemmas[lemma][0]} on={i === picked} palette={palette} onPress={() => { setPicked(i); restart(); scroll.current?.scrollTo({ y: 0, animated: false }); }} />
      ))}
    </View>
  );
  const sectionTabs = sections.length > 1 && <Tabs options={sections.map(at => ({ key: at, label: SECTION_NAMES[at] }))} value={showing}
    onChange={at => { setSection(at); restart(); }} label="أقسام الكلمة" palette={palette} />;
  const charted = showing === 'places' && counts.filter(Boolean).length > 1;
  const strip = charted && <SurahStrip word={name} counts={counts} picked={surah} onPick={setSurah} onLift={pickSurah} onSliding={onSlide} names={surahNames} palette={palette} />;
  return (
    <View style={{ flexShrink: 1, flexGrow: 1 }}>
      <ScrollView key={id} ref={scroll} onScroll={scrolled} scrollEventThrottle={16} style={{ flexShrink: 1 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: bottom }}>
        {!full && <View style={{ gap: 6 }}>
          {sheetHead}
          {lemmas.length > 1
            ? lemmaTabs
            : <QuranWord header look={{ color: palette.ink }} place={{ textAlign: 'right' }}>{name}</QuranWord>}
          <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>
            {`ترد في القرآن ${counted(count, ['مرة', 'مرتين', 'مرات'])} في ${counted(places.length, ['آية', 'آيتين', 'آيات'])}`}
            {showing === 'places' && surah !== null && <Text style={{ color: palette.ink, fontSize: 15 }}>{`، منها ${num(counts[surah])} في ${surahNames[surah + 1]}`}</Text>}
            {root ? `، وجذرها «${root}»` : ''}
          </Text>
          {sectionTabs}
          {strip}
        </View>}
        {full && <PageHead art="words" title="غريب القرآن" line={SECTION_LINE.words} palette={palette} />}
        {full && <View style={{ gap: 18, marginBottom: 8 }} onLayout={event => { faceAt.current = event.nativeEvent.layout.y; }}>
          {lemmas.length > 1 && lemmaTabs}
          <WordFace name={name} root={root || undefined} entries={entries} article={articles[0]}
            onOpen={open} onWhole={() => { setSection('mufradat'); setShown(PLACES_STEP); jump(faceAt.current + sectionsAt.current - under); }} palette={palette} />
          <View style={{ gap: 8 }} onLayout={event => { sectionsAt.current = event.nativeEvent.layout.y; }}>
            <PostHead Icon={FEATURE_ICON.mushaf} title="مواضعها" palette={palette} />
            {sectionTabs}
          </View>
        </View>}
        {full && showing === 'places' && <WordCounts count={count} ayat={places.length} counts={counts} palette={palette} />}
        {full && charted && <View style={{ paddingBottom: 4 }}>
          {strip}
          <Text style={{ color: palette.ink, fontSize: 15, lineHeight: 24, minHeight: 24, textAlign: 'right' }}>{surah !== null ? `منها ${num(counts[surah])} في ${surahNames[surah + 1]}` : ''}</Text>
        </View>}
        {showing === 'places' && places.slice(0, shown).map(({ key, words: marked }) => {
          const [s, number] = key.split(':').map(Number);
          const place = `${surahNames[s] ?? num(s)} ${num(number)}`;
          const text = corpusText(ayahOf(key)?.words ?? []);
          return (
            <Card key={key} palette={palette} pad={0} clip bleed={full} onPress={() => open(key)}
              onLayout={event => {
                const y = event.nativeEvent.layout.y;
                tops.current.set(key, y);
                if (pending.current === key) { pending.current = null; jump(y - under); }
              }} accessibilityRole="button" accessibilityLabel={`افتح ${place} في المصحف`}>
              <AyahPlace keys={[key]} read="cue" palette={palette} />
              <View style={{ paddingHorizontal: 14, paddingVertical: 7 }}>
                <AyahFlow color={palette.ink} menu={false}>
                  {text.map((word, i) => <AyahWords key={i} lit={marked.includes(i)}>{`${i ? ' ' : ''}${word}`}</AyahWords>)}
                </AyahFlow>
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
        {showing === 'mukhtar' && lexicon && <MukhtarCard found={lexicon} lead={<OpenButton what="المادة" label={`افتح المادة في ${MUKHTAR_BOOK}`} onPress={() => openEntry(lexicon.at)} />} head={head} palette={palette} />}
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
  const open = useContext(OpenCards);
  const [surah, number] = entry.key.split(':').map(Number);
  const place = `${surahNames[surah] ?? num(surah)} ${num(number)}`;
  const ayah = useMemo(() => ayahMushafWords(entry.key), [entry.key]);
  return (
    <SharedCard uncapped="home" palette={palette} pad={0} clip bleed={open} source={gharibSource(entry)} shareHead={head} shareLabel={`شارك كلام ابن قتيبة في ${place}`}
      saves={{ kind: 'gharib', item: String(entry.at), text: `ابن قتيبة في ${place}` }}>
      <AyahPlace keys={[entry.key]} onRead={onOpen} label={`افتح ${place} في المصحف`} palette={palette} />
      <OpenPart onPress={() => onOpen(entry.key)} hint={`يفتح ${place} في المصحف`} style={{ paddingHorizontal: 14, paddingVertical: 10 }}>
        <LitAyat ayat={[{ words: ayah, lit: entry.words }]} menu={false} palette={palette} />
        <View style={{ height: 1, backgroundColor: washOf(palette, 'rule'), marginVertical: 6 }} />
        <Preserved passage={entry.passage} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
      </OpenPart>
    </SharedCard>
  );
}
