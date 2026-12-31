import { storyItem } from '@shared/feedItems';
import { memo, useMemo, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Bookmark, BookOpenText, EyeOff, Lightbulb, LightbulbOff, NotebookPen, ScrollText, Send, TableOfContents } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { CopyWords } from '@/ui/copySlot';
import { setCompact } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePageScroll, usePicturePage } from '@/ui/PicturePage';
import TopBar, { useTopBarSpace } from '@/ui/TopBar';
import Pager, { HoldPagerWhileTouched } from '@/ui/Pager';
import { AYAH_INDEX, AYAH_ORDER } from '@/lib/ayahOrder';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import PostHead from '@/ui/PostHead';
import { CardWithRow } from '@/ui/Card';
import FactCells from '@/ui/FactCells';
import OpenPart from '@/ui/OpenPart';
import QuoteBar from '@/ui/QuoteBar';
import { sourcesOf } from '@/ui/SourceLine';
import type { Source } from '@/ui/sourceSlot';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { readBookmarks, subscribeBookmarks } from '@shared/bookmarks';
import { savedMarks, toggleAyahBookmark } from '@shared/ayahBookmarks';
import { ayahBookmarkId, ayahHref, forgotWord, readAyahMarks, subscribeAyahMarks, toggleForgotten } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { noteBody } from '@shared/quran/ayahNoteBody';
import { sectionsWord, surahTopicsOf, surahTopicsSource } from '@shared/quran/surahTopics';
import { juzOf } from '@shared/quran/juz';
import { plainName } from '@shared/quran/balaghaTerms';
import { lemmasAtMushafWord, mushafWords } from '@shared/quran/words';
import { words } from '@/lib/words';
import { citeSource, mushafSource } from '@shared/quiz/sources';
import { oathSources, openingSources, quoteSources } from '@shared/drawingCards';
import type { AyahSection } from '@/lib/ayahPage';
import { useAyahSections } from '@/lib/ayahFeatures';
import { useMoreOnScroll } from '@/lib/hooks/useMoreOnScroll';
import { PREVIEW_MAX, treePiecesOfAyah } from '@/lib/ayahPreview';
import { BOTH_KINDS_LIST } from '@/lib/branchList';
import TreePost from '@/components/TreePost';
import { findPerson, personName, sentenceName } from '@/lib/tarajim';
import { People, PlaceQuotes } from '@/components/battles/BattleParts';
import { drawnReport, reportHadith, revealedIn } from '@shared/stories/story';
import { factSources } from '@shared/tarajim';
import { placeOf } from '@shared/history';
import { contested, uniqueCitations } from '@shared/placeTies';
import { bookState } from '@/lib/books';
import { ayahCounts, ayahMushafWords, ayahText, pageOfAyah } from '@/lib/mushaf';
import { openBookAt, openIntent, openMushaf, openProphetScene, openProphetStory, openSahih, openTreesOf, goTo, openPerson, openPlace, openStory } from '@/lib/ways';
import { type Palette } from '@/lib/theme';
import LitAyat from '@/components/quran/text/LitAyat';
import OathWords from '@/components/OathWords';
import { OathScholarWords, readingOf } from '@/components/OathScholars';
import { isOathScholar, type OathScholar } from '@shared/quran/oathReadings';
import SceneLinkCard from '@/components/scenes/SceneLinkCard';
import PictureBand from '@/components/prophets/PictureBand';
import { scenePicture } from '@/components/prophets/pictures';
import { Explained, explainName, sceneSources } from '@/components/prophets/SceneText';
import { OpeningRows } from '@/components/OpeningRows';
import { savable, SiraBody, storyHead } from '@/components/HomeFeed';
import SaveButton, { type Saves } from '@/ui/SaveButton';
import { reportSource, witnessSources } from '@/components/stories/StoryParts';
import { oathList, openingList } from '@/lib/quranViews';
import { findProphet } from '@shared/quran/prophets';
import { storyName } from '@/lib/prophets';
import { PICTURE_SHAPE } from '@shared/stories/chapterPictures';
import { CompareBody, TafsirPassage, tafsirSources } from '@/components/AyahPreviewSheet';
import { BalaghaBody, type BalaghaBook } from '@/components/BalaghaSheet';
import { WordMeanings, useWordMeanings } from '@/components/GharibSheet';
import { IrabBody } from '@/components/IrabSheet';
import NoteSheet from '@/components/NoteSheet';
import TopicSheet, { type TopicOpen } from '@/components/TopicSheet';
import QiraatPlace from '@/components/QiraatPlace';
import SurahTopics from '@/components/SurahTopics';
import { FEATURE_ICON } from '@/components/featureIcons';
import { shareAyah } from '@/components/AyahShare';

type Icon = React.ComponentProps<typeof PostHead>['Icon'];

export default function AyahScreen() {
  const params = useLocalSearchParams<{ key?: string; at?: string; word?: string; scholar?: string }>();
  const key = params.key ?? '1:1';
  const { palette, pages, atHead } = usePicturePage('mushaf', key);
  const [noting, setNoting] = useState<string | null>(null);
  const [topic, setTopic] = useState<TopicOpen | null>(null);
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={() => (router.canGoBack() ? router.back() : goTo('/'))} />
      <Pager data={AYAH_ORDER} index={AYAH_INDEX.get(key) ?? 0} keyOf={each => each}
        onIndex={i => router.setParams({ key: AYAH_ORDER[i], at: undefined, word: undefined, scholar: undefined })}
        renderPage={ayah => (
          <AyahPage ayah={ayah} current={ayah === key} at={ayah === key ? params.at : undefined} word={ayah === key ? params.word : undefined} scholar={ayah === key && isOathScholar(params.scholar) ? params.scholar : undefined} palette={palette} pages={pages} onNote={setNoting} onTopic={setTopic} />
        )} />
      <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
      <TopicSheet open={topic} onClose={() => setTopic(null)} onJump={(s, from, to) => openMushaf(`${s}:${from}`, undefined, `${s}:${to}`)} palette={palette} />
    </PicturePage>
  );
}

const AyahPage = memo(function AyahPage({ ayah: key, current, at, word: wordParam, scholar, palette, pages, onNote, onTopic }: { ayah: string; current: boolean; at?: string; word?: string; scholar?: OathScholar; palette: Palette; pages: ReturnType<typeof usePicturePage>['pages'];
  onNote: (ayah: string) => void; onTopic: (open: TopicOpen) => void }) {
  const onScroll = usePageScroll(pages, key);
  const bottom = useTabBarSpace();
  const topSpace = useTopBarSpace();
  const [surah, number] = key.split(':').map(Number);
  const sections = useAyahSections(key);
  const more = useMoreOnScroll(sections.length, key, { first: 1, open: current, ahead: Infinity });
  const shown = Math.max(more.shown, sections.findIndex(({ id }) => id === at) + 1);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const due = useSyncExternalStore(subscribeAyahMarks, readAyahMarks);
  const saved = bookmarks.some(item => item.id === ayahBookmarkId(key));
  const forgot = !!due[key];
  const note = notes[key]?.text;
  const word = wordParam === undefined ? 0 : Number(wordParam);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const moved = useRef(false);
  const reachAt = (id: string) => (id === at
    ? (y: number) => { if (!moved.current) scroller.current?.scrollTo({ y: Math.max(0, y - topSpace - 8), animated: false }); }
    : undefined);
  const title = `${surahName(surah)} ${num(number)}`;
  return (
    <ScrollView ref={scroller} onLayout={more.onLayout} onContentSizeChange={more.onContentSizeChange} onScroll={event => { onScroll(event); more.onScroll(event); if (!moved.current) setCompact(false); }} onScrollBeginDrag={() => { moved.current = true; }} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
      <PageHead art="mushaf" title={title} palette={palette} />
      <CardWithRow uncapped="home" palette={palette} pad={0} gap={0} clip bleed source={sourcesOf([mushafSource(key, pageOfAyah(key))])}
        lead={<IconButton tone="ink" name="المصحف" Icon={FEATURE_ICON.mushaf} label={`افتح ${title} في المصحف`} onPress={() => openMushaf(key)} />}
        row={<>
          <IconButton name="سمّع" Icon={EyeOff} label="سمّع من هذه الآية" onPress={() => openIntent({ tab: 'read', at: key, recite: true })} />
          <IconButton name="نسيت" Icon={forgot ? LightbulbOff : Lightbulb} label={forgot ? 'تذكّرتها' : 'نسيت الآية'} on={forgot} onPress={() => toggleForgotten(key)} />
          <IconButton name={saved ? 'محفوظة' : 'احفظ'} Icon={Bookmark} label={saved ? 'أزلها من المحفوظات' : 'احفظ الآية'} on={saved} fill onPress={() => toggleAyahBookmark(key, ayahText(key), ayahHref(key), savedMarks(bookmarks))} />
          <IconButton name={note ? 'تدوينتك' : 'دوّن'} Icon={NotebookPen} label={note ? 'ما دوّنته عن الآية' : 'دوّن عن الآية'} on={!!note} onPress={() => onNote(key)} />
          <IconButton name="شارك" Icon={Send} label="شارك" onPress={() => shareAyah(key, palette, note)} />
        </>}>
        <OpenPart onPress={() => openMushaf(key)} hint={`يفتح ${title} في المصحف`} style={{ padding: 14 }}><LitAyat ayat={[{ key, words: ayahMushafWords(key), lit: [], number, forgot: at => forgotWord(due, key, at), saved }]} menu={key} palette={palette} /></OpenPart>
        <OpenPart onPress={() => openMushaf(key)} hint={`يفتح ${title} في المصحف`}>
          <FactCells palette={palette} bottom={false} cells={[
            { key: 'ayat', label: 'آيات السورة', readings: [{ value: num(ayahCounts.get(surah) ?? number) }] },
            { key: 'juz', label: 'الجزء', readings: [{ value: num(juzOf(key)) }] },
            { key: 'page', label: 'الصفحة', readings: [{ value: num(pageOfAyah(key) ?? 0) }] },
          ]} />
        </OpenPart>
      </CardWithRow>
      {note ? (
        <Part Icon={NotebookPen} title="ما دوّنته" palette={palette} open={() => onNote(key)} label="عدّل ما دوّنته" press>
          <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{note}</Text>
        </Part>
      ) : null}
      {sections.slice(0, shown).map((section, i) => (
        <SidewaysSection key={`${key}/${section.id}/${sections.slice(0, i).filter(each => each.id === section.id).length}`} id={section.id}>
          <SectionPart section={section} ayah={key} word={word} scholar={scholar} tapped={wordParam === undefined ? undefined : word} palette={palette} onAt={reachAt(section.id)} onTopic={onTopic} />
        </SidewaysSection>
      ))}
    </ScrollView>
  );
});

const SWIPES_ITSELF: ReadonlySet<AyahSection['id']> = new Set(['trees', 'compare']);

function SidewaysSection({ id, children }: { id: AyahSection['id']; children: React.ReactNode }) {
  return SWIPES_ITSELF.has(id) ? <HoldPagerWhileTouched>{children}</HoldPagerWhileTouched> : children;
}

function Part({ Icon, title, sub, open, label, press = false, pictured = false, wordless = false, source, saves, onAt, palette, flush = false, row, children }: { Icon: Icon; title: string; flush?: boolean; row?: React.ReactNode; sub?: string; open?: () => void; label: string;
  press?: boolean; pictured?: boolean; wordless?: boolean; source?: Source[]; saves?: Saves; onAt?: (y: number) => void; palette: Palette; children: React.ReactNode }) {
  const button = open && <OpenButton label={label} onPress={open} />;
  const saved = saves && savable(saves.kind, saves.item);
  const buttons = saved || row ? <>{saved ? <SaveButton saves={saves} /> : null}{row}</> : undefined;
  return (
    <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      <PostHead Icon={Icon} title={title} sub={sub} palette={palette} />
      <CardWithRow palette={palette} pad={flush ? 0 : [10, 14]} clip={flush} bleed={flush} gap={6} uncapped={open ? undefined : 'later'} onPress={press ? open : undefined} accessibilityLabel={wordless ? label : undefined} accessibilityHint={press ? label : undefined} lead={pictured ? undefined : button} row={buttons} whole={button} source={source}>{children}</CardWithRow>
    </View>
  );
}

function TreesPart({ ayah, count, palette, onAt }: { ayah: string; count: number; palette: Palette; onAt?: (y: number) => void }) {
  const pieces = useMemo(() => treePiecesOfAyah(ayah), [ayah]);
  const open = useMemo(() => ({ label: 'افتح متشابهات الآية', onPress: () => openTreesOf(ayah) }), [ayah]);
  if (!pieces.length) return null;
  return (
    <View onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      <TreePost pieces={pieces} list={BOTH_KINDS_LIST} open={open} palette={palette}
        head={<PostHead Icon={FEATURE_ICON.trees} title="المتشابهات" sub={count > 1 ? `في ${num(count)} أشجار` : 'في شجرة'} palette={palette} />} />
    </View>
  );
}

const SectionPart = memo(function SectionPart({ section, ayah, word, tapped, scholar, palette, onTopic, onAt }: {
  section: AyahSection; ayah: string; word: number; tapped?: number; scholar?: OathScholar; palette: Palette; onTopic: (open: TopicOpen) => void; onAt?: (y: number) => void;
}) {
  const [surah] = ayah.split(':').map(Number);
  const common = { palette, onAt };
  switch (section.id) {
    case 'tafsir': {
      const { passage } = section;
      const run = passage.from === passage.to ? num(passage.from) : `${num(passage.from)}–${num(passage.to)}`;
      return (
        <Part {...common} Icon={FEATURE_ICON.tafsir} title="التفسير" sub={`تفسير السعدي، ${surahName(surah)} ${run}`} label="التفسير في الكتاب" press source={tafsirSources(passage)}
          open={() => openBookAt('sadi', ayah)} saves={{ kind: 'note-tafsir', item: ayah, text: `تفسير السعدي: ${surahName(surah)} ${run}` }}>
          <QuoteBar palette={palette}><TafsirPassage inline ayah={ayah} palette={palette} selectable={false} /></QuoteBar>
        </Part>
      );
    }
    case 'gharib':
      return <WordsPart {...common} ayah={ayah} tapped={tapped} />;
    case 'irab':
      return <IrabPart {...common} section={section} ayah={ayah} word={word} />;
    case 'balagha':
      return <BalaghaPart {...common} section={section} ayah={ayah} />;
    case 'qiraat':
      return (
        <Part {...common} Icon={FEATURE_ICON.qiraat} title="القراءات" sub="القراءات العشر" label="القراءات في صفحتها" open={() => goTo({ pathname: '/qiraat', params: { ayah } })}
          saves={{ kind: 'note-qiraat', item: ayah, text: `القراءات: ${ayahName(ayah)}` }}>
          <QiraatPlace ayah={ayah} named={false} palette={palette} onOpen={() => goTo({ pathname: '/qiraat', params: { ayah } })} hint="يفتح القراءات في صفحتها" />
        </Part>
      );
    case 'trees':
      return <TreesPart ayah={ayah} count={section.count} palette={palette} onAt={onAt} />;
    case 'compare':
      return (
        <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
          <PostHead Icon={FEATURE_ICON.compare} title="المقارنة" sub={section.count > 1 ? `في ${num(section.count)} مقارنات` : 'في مقارنة واحدة'} palette={palette} />
          <CompareBody ayah={ayah} palette={palette} />
          {section.count > PREVIEW_MAX && <View style={{ alignItems: 'flex-start', marginTop: 10 }}>
            <OpenButton label={`كل مقارنات ${surahName(surah)}، ${num(section.count)}`} onPress={() => openIntent({ tab: 'compare', lead: surah })} />
          </View>}
        </View>
      );
    case 'opening': {
      const card = openingList().find(each => each.id === section.card);
      return (
        <Part {...common} flush={!!card} Icon={FEATURE_ICON.openings} title="فاتحة السورة" sub={section.title} label={`افتح «${section.title}» في فواتح السور`}
          open={() => goTo({ pathname: '/opening-kind', params: { at: section.card } })} source={card ? sourcesOf(openingSources(card)) : undefined}
          saves={{ kind: 'opening', item: section.card, text: `فاتحة السورة: ${section.title}` }}>
          {card ? <View style={{ paddingHorizontal: 14 }}><OpeningRows card={card} palette={palette} edge={14} /></View> : <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{section.title}</Text>}
        </Part>
      );
    }
    case 'oath':
      return <OathPart {...common} section={section} surah={surah} scholar={scholar} />;
    case 'prophet':
      return <ProphetPart {...common} section={section} />;
    case 'sira': {
      const told = section.ayat;
      const openTold = () => openStory(section.story.slug);
      const saves = { kind: 'sira' as const, item: section.story.slug, text: section.story.name };
      const entry = told.about && findPerson(told.about.slug)?.ayat.filter(fact => fact.value === ayah);
      const source = sourcesOf([...told.refs.map(citeSource), ...(entry?.length ? factSources(entry, true) : [])]);
      if (revealedIn(told)) {
        const ref = told.refs[0];
        const hadith = ref && reportHadith(ref);
        return (
          <Part {...common} Icon={ScrollText} title="فيمن نزلت" sub={section.story.name} label={`افتح ${section.story.name}`} open={openTold} source={source} saves={saves}>
            {ref ? <OpenPart onPress={openTold} hint={`يفتح ${section.story.name}`}><Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{`«${ref.text}»`}</Text><CopyWords>{`«${ref.text}»`}</CopyWords></OpenPart> : null}
            {hadith ? <Button variant="plain" Icon={FEATURE_ICON.hadith} label={ref.cite} onPress={() => openSahih(hadith.book, hadith.n)} /> : null}
            <People people={told.about ? [told.about] : section.story.people} palette={palette} />
          </Part>
        );
      }
      const reports = told.reports.flatMap(report => {
        const cited = told.refs.some(ref => ref.cite === report.cite && ref.url === report.url);
        if (!cited) return reportSource(report, drawnReport(report));
        return drawnReport(report) ? sourcesOf(witnessSources(report)) : [];
      });
      return (
        <Part {...common} Icon={ScrollText} title="من قصص السيرة" sub={storyHead(section.story)} label={`افتح ${section.story.name}`} open={openTold} saves={saves}
          source={[...source, ...reports]}>
          <SiraBody story={section.story} ayat={told} palette={palette} inset={0} onOpen={openTold} />
        </Part>
      );
    }
    case 'person': {
      const person = findPerson(section.slug);
      const facts = person?.ayat.filter(each => each.value === ayah) ?? [];
      if (!person || !facts.length) return null;
      return (
        <Part {...common} Icon={FEATURE_ICON.person} title={section.kind === 'REVEALED_ABOUT' ? 'فيمن نزلت' : 'في التراجم'} sub={personName(person)} press
          label={`افتح ${sentenceName(person)}`} open={() => openPerson(person.slug)} source={sourcesOf(factSources(facts, true))}
          saves={{ kind: 'person', item: person.slug, text: sentenceName(person) }}>
          {facts.map(fact => (
            <QuoteBar key={fact.text} pieces={[{ text: fact.text }]} size={17} palette={palette} />
          ))}
        </Part>
      );
    }
    case 'place': {
      const { ties } = section;
      const places = [...new Set(ties.flatMap(tie => tie.place ?? []))].flatMap(slug => placeOf(slug) ?? []);
      const events = [...new Map(ties.flatMap(tie => (tie.event ? [[tie.event.slug, tie.event] as const] : []))).values()];
      const refs = uniqueCitations(ties.flatMap(tie => tie.refs));
      const [place] = places;
      return (
        <Part {...common} Icon={FEATURE_ICON.place} title={places.length ? 'أين نزلت' : 'متى نزلت'} sub={[...[...places, ...events].map(each => each.name), ...(contested(ties) ? ['على خلاف'] : [])].join('، ')} press
          label={place ? `افتح ${place.name}` : ''} open={place && (() => openPlace(place.name))} source={sourcesOf(refs.map(citeSource))}>
          <PlaceQuotes refs={refs} palette={palette} />
        </Part>
      );
    }
    case 'scene':
      return <SceneLinkCard id={section.scene} {...common} />;
    case 'topic': {
      const topics = surahTopicsOf(surah);
      const at = Number(ayah.split(':')[1]);
      const count = topics?.sections.length ?? 0;
      return (
        <Part {...common} Icon={TableOfContents} title="مسار السورة" sub={`${surahName(surah)}، ${sectionsWord(count)}`} label={`موضوعات سورة ${surahName(surah)}`}
          open={() => onTopic({ surah, section: section.section, ayah: at })}
          saves={{ kind: 'surah-topics', item: String(surah), text: `مسار السورة: ${surahName(surah)}` }} source={topics ? surahTopicsSource(topics) : undefined}>
          <SurahTopics surah={surah} section={section.section} ayah={at} surface={palette.card} palette={palette} onJump={(from, to) => openMushaf(`${surah}:${from}`, undefined, `${surah}:${to}`)} />
        </Part>
      );
    }
  }
});

function OathPart({ section, surah, scholar, palette, onAt }: { section: Extract<AyahSection, { id: 'oath' }>; surah: number; scholar?: OathScholar; palette: Palette; onAt?: (y: number) => void }) {
  const [picked, setPicked] = useState<OathScholar>(scholar ?? 'suyuti');
  const place = `${surahName(surah)} ${num(section.range[0])}${section.range[1] > section.range[0] ? `–${num(section.range[1])}` : ''}`;
  const oath = oathList().find(each => each.id === section.oath);
  const reading = section.oath === `${surah}:1` ? readingOf(surah, picked) : undefined;
  const open = () => goTo({ pathname: '/oath-part', params: { at: section.oath } });
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.oaths} title="القسم" sub={[place, oath?.who].filter(Boolean).join('، ')} label={`افتح ${place} في الأقسام`}
      open={open} source={sourcesOf(reading ? quoteSources(reading.quotes) : oathSources(section.oath))}
      saves={{ kind: 'oath', item: section.oath, text: `القسم: ${place}` }}>
      <OpenPart onPress={open} hint={`يفتح ${place} في الأقسام`}>
        {oath ? <OathWords oath={oath} palette={palette} /> : <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{`المُقسَم به: ${section.by.join('، ')}`}</Text>}
      </OpenPart>
      {reading ? <OathScholarWords surah={surah} scholar={reading.scholar} onScholar={setPicked} palette={palette} /> : null}
    </Part>
  );
}

const stay = () => {};

const ayahName = (key: string) => {
  const [surah, number] = key.split(':').map(Number);
  return `${surahName(surah)} ${num(number)}`;
};


function ProphetPart({ section: { slug, at, scene }, palette, onAt }: { section: Extract<AyahSection, { id: 'prophet' }>; palette: Palette; onAt?: (y: number) => void }) {
  const title = storyName(findProphet(slug)!);
  const told = scene.explain.length > 0;
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.prophets} title={title} sub={told ? explainName(scene) : undefined} label={`افتح مشهد الآية في ${title}`} press flush pictured={scene.drawn} wordless={!told} open={() => openProphetScene(slug, at)} saves={{ kind: 'prophets', item: storyItem(slug, 0), text: `من قصص الأنبياء، ${title}` }} source={sceneSources(scene)}
      row={<IconButton tone="ink" Icon={BookOpenText} name="القصة كاملة" label={`${title} كاملة`} onPress={() => openProphetStory(slug)} />}>
      {scene.drawn ? <PictureBand picture={scenePicture(slug, scene)} shape={PICTURE_SHAPE} /> : null}
      {told ? <View style={{ paddingVertical: 10, paddingHorizontal: 14 }}><QuoteBar palette={palette}><Explained scene={scene} palette={palette} /></QuoteBar></View> : null}
    </Part>
  );
}

function BalaghaPart({ section, ayah, palette, onAt }: { section: Extract<AyahSection, { id: 'balagha' }>; ayah: string; palette: Palette; onAt?: (y: number) => void }) {
  const itqanOn = section.itqan.length > 0;
  const kashshafOn = !!section.kashshaf && bookState('kashshaf') === 'on';
  const [shown, setShown] = useState<BalaghaBook>(itqanOn ? 'itqan' : 'kashshaf');
  const [term, setTerm] = useState<string | null>(null);
  const books = [itqanOn && 'الإتقان للسيوطي', kashshafOn && 'الكشاف للزمخشري'];
  const inItqan = itqanOn && shown === 'itqan';
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.balagha} title="البلاغة" sub={books.filter(Boolean).join('، ')}
      label={inItqan && term ? `${plainName(term)}: تعريفه وأمثلته` : 'الكشاف في الكتاب'}
      open={inItqan ? (term ? () => goTo({ pathname: '/term', params: { name: term } }) : undefined) : kashshafOn ? () => openBookAt('kashshaf', ayah) : undefined}
      saves={itqanOn ? { kind: 'note-balagha', item: ayah, text: `البلاغة: ${ayahName(ayah)}` } : undefined}>
      <BalaghaBody inline both={itqanOn && kashshafOn} ayah={ayah} palette={palette} onClose={stay} onShown={setShown} onTerm={setTerm} />
    </Part>
  );
}

function IrabPart({ section, ayah, word, palette, onAt }: { section: Extract<AyahSection, { id: 'irab' }>; ayah: string; word: number; palette: Palette; onAt?: (y: number) => void }) {
  const short = section.short && bookState('irab-words') === 'on';
  const body = short ? noteBody('irab', ayah, word, ayahMushafWords(ayah)) : null;
  const said = bookState('ukbari') === 'on' ? section.ukbari.find(each => each.from >= 0) : undefined;
  const start = body && 'word' in body ? body.word : said ? mushafWords(ayah, said.from)[0] : 0;
  const [picked, setPicked] = useState(start);
  const books = [short && 'إعراب الكلمات', section.ukbari.length > 0 && bookState('ukbari') === 'on' && 'التبيان للعكبري'];
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.irab} title="الإعراب" sub={books.filter(Boolean).join('، ')} label="العكبري في الكتاب"
      open={books[1] ? () => openBookAt('ukbari', ayah) : undefined} saves={short ? { kind: 'irab-word', item: `${ayah}:${picked}`, text: `الإعراب: ${ayahName(ayah)}` } : undefined} source={body ? sourcesOf(body.sources) : undefined}>
      <IrabBody inline target={{ key: ayah, word: picked }} onPick={setPicked} palette={palette} />
    </Part>
  );
}

function WordsPart({ ayah, tapped, palette, onAt }: { ayah: string; tapped?: number; palette: Palette; onAt?: (y: number) => void }) {
  const meanings = useWordMeanings(ayah, tapped);
  if (!meanings.any) return null;
  const lemmas = meanings.word === undefined ? [] : lemmasAtMushafWord(words, ayah, meanings.word);
  const said = meanings.meaning.gharib[0] ?? meanings.whole[0];
  const article = meanings.meaning.mufradat;
  const saves: Saves | undefined = said ? { kind: 'gharib', item: String(said.at), text: `ابن قتيبة في ${ayahName(ayah)}` }
    : article ? { kind: 'mufradat', item: String(article.at), text: `الراغب: ${article[0]}` } : undefined;
  const open = lemmas.length ? () => goTo({ pathname: '/word', params: { ids: lemmas.join(',') } }) : undefined;
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.words} title="كلماتها" sub={meanings.books} label="الكلمة في القرآن"
      open={open} saves={saves} source={meanings.source.length ? meanings.source : undefined}>
      <WordMeanings meanings={meanings} palette={palette} onOpen={open} />
    </Part>
  );
}

