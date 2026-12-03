import { memo, useMemo, useRef, useState, useSyncExternalStore, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Bookmark, EyeOff, Lightbulb, LightbulbOff, NotebookPen, ScrollText, Send, TableOfContents } from 'lucide-react-native';
import { Text } from '@/ui/Text';
import { setCompact, useShrinkOnScroll } from '@/lib/chrome';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import TopBar from '@/ui/TopBar';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import OpenButton from '@/ui/OpenButton';
import PostHead from '@/ui/PostHead';
import { CardWithRow } from '@/ui/Card';
import FactCells from '@/ui/FactCells';
import QuoteBar from '@/ui/QuoteBar';
import { sourcesOf } from '@/ui/SourceLine';
import type { Source } from '@/ui/sourceSlot';
import { num } from '@shared/quran/arabicNumber';
import { surahName } from '@shared/quran/surahNames';
import { readBookmarks, subscribeBookmarks, toggleBookmark } from '@shared/bookmarks';
import { ayahBookmarkId, ayahHref, forgotWord, readDueMarks, subscribeDueMarks, toggleForgotten } from '@shared/ayahMarks';
import { readAyahNotes, subscribeAyahNotes } from '@shared/ayahNotes';
import { noteBody } from '@shared/quran/ayahNoteBody';
import { ayahPlaces } from '@shared/quran/ayahPlaces';
import { surahTopicsCredit, surahTopicsOf } from '@shared/quran/surahTopics';
import { juzOf } from '@shared/quran/juz';
import { mushafWords } from '@shared/quran/words';
import { citeSource, mushafSource } from '@shared/quiz/sources';
import { eventSources, oathSources, openingSources } from '@shared/drawingCards';
import type { AyahSection } from '@/lib/ayahPage';
import { useAyahSections } from '@/lib/ayahFeatures';
import { treePiecesOfAyah } from '@/lib/ayahPreview';
import { prophetStory } from '@/lib/prophets';
import { findPerson, personName } from '@/lib/tarajim';
import { People } from '@/components/battles/BattleParts';
import { drawnReport, reportHadith, revealedIn } from '@shared/stories/story';
import { factSources, pageSources, saidBy } from '@shared/tarajim';
import { bookState } from '@/lib/books';
import { ayahCounts, ayahMushafWords, ayahText, pageOfAyah } from '@/lib/mushaf';
import { openIntent, openProphetStory, toTab, openSahih } from '@/lib/ways';
import { usePalette, type Palette } from '@/lib/theme';
import LitAyat from '@/components/quran/text/LitAyat';
import OathWords from '@/components/OathWords';
import StoryMap from '@/components/StoryMap';
import { OpeningRows } from '@/components/OpeningRows';
import { SiraBody } from '@/components/HomeFeed';
import { reportSource } from '@/components/stories/StoryParts';
import { oathList, openingList } from '@/lib/quranViews';
import { storyMap } from '@shared/quran/prophets/story';
import AyahPreviewSheet, { CompareBody, TafsirPassage, type Preview } from '@/components/AyahPreviewSheet';
import BalaghaSheet, { BalaghaBody } from '@/components/BalaghaSheet';
import GharibSheet, { WordMeanings, useWordMeanings, type GharibTarget } from '@/components/GharibSheet';
import IrabSheet, { IrabBody, type IrabTarget } from '@/components/IrabSheet';
import NoteSheet from '@/components/NoteSheet';
import TopicSheet, { type TopicOpen } from '@/components/TopicSheet';
import QiraatPlace from '@/components/QiraatPlace';
import SurahTopics from '@/components/SurahTopics';
import { FEATURE_ICON } from '@/components/featureIcons';
import { shareAyah } from '@/components/AyahShare';

type Icon = React.ComponentProps<typeof PostHead>['Icon'];

export default function AyahScreen() {
  const palette = usePalette();
  const onScroll = useShrinkOnScroll();
  const bottom = useTabBarSpace();
  const params = useLocalSearchParams<{ key?: string; at?: string; word?: string }>();
  const key = params.key ?? '1:1';
  const [surah, number] = key.split(':').map(Number);
  const sections = useAyahSections(key);
  const notes = useSyncExternalStore(subscribeAyahNotes, readAyahNotes);
  const bookmarks = useSyncExternalStore(subscribeBookmarks, readBookmarks);
  const due = useSyncExternalStore(subscribeDueMarks, readDueMarks);
  const saved = bookmarks.some(item => item.id === ayahBookmarkId(key));
  const forgot = !!due[key];
  const note = notes[key]?.text;
  const [preview, setPreview] = useState<Preview | null>(null);
  const [balagha, setBalagha] = useState<string | null>(null);
  const [gharib, setGharib] = useState<GharibTarget | null>(null);
  const [irab, setIrab] = useState<IrabTarget | null>(null);
  const [noting, setNoting] = useState<string | null>(null);
  const [topic, setTopic] = useState<TopicOpen | null>(null);
  const open = useMemo<Openers>(() => ({ preview: setPreview, balagha: setBalagha, gharib: setGharib, irab: setIrab, topic: setTopic }), []);
  const word = params.word === undefined ? 0 : Number(params.word);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const moved = useRef(false);
  const reachAt = (id: string) => (id === params.at
    ? (y: number) => { if (!moved.current) scroller.current?.scrollTo({ y: Math.max(0, y - 8), animated: false }); }
    : undefined);
  const title = `${surahName(surah)} ${num(number)}`;
  return (
    <View style={{ flex: 1, backgroundColor: palette.paper }}>
      <TopBar back={() => (router.canGoBack() ? router.back() : toTab('/'))} />
      <ScrollView ref={scroller} onScroll={event => { onScroll(event); if (!moved.current) setCompact(false); }} onScrollBeginDrag={() => { moved.current = true; }} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingBottom: bottom, gap: 18 }}>
        <CardWithRow palette={palette} pad={0} gap={0} clip source={sourcesOf([mushafSource(key, pageOfAyah(key))])}
          lead={<IconButton framed tone="ink" name="في المصحف" Icon={FEATURE_ICON.mushaf} label={`افتح ${title} في المصحف`} onPress={() => openIntent({ tab: 'read', at: key })} />}
          row={<>
            <IconButton name="سمّع" Icon={EyeOff} label="سمّع من هذه الآية" onPress={() => openIntent({ tab: 'read', at: key, recite: true })} />
            <IconButton name="نسيتها" Icon={forgot ? LightbulbOff : Lightbulb} label={forgot ? 'تذكّرتها' : 'نسيت الآية'} on={forgot} onPress={() => toggleForgotten(key)} />
            <IconButton name={saved ? 'محفوظة' : 'احفظ'} Icon={Bookmark} label={saved ? 'أزلها من المحفوظات' : 'احفظ الآية'} on={saved} fill onPress={() => toggleBookmark({ id: ayahBookmarkId(key), text: ayahText(key), href: ayahHref(key) })} />
            <IconButton name={note ? 'تدوينتك' : 'دوّن'} Icon={NotebookPen} label={note ? 'ما دوّنته عن الآية' : 'دوّن عن الآية'} on={!!note} onPress={() => setNoting(key)} />
            <IconButton name="شارك" Icon={Send} label="مشاركة" onPress={() => shareAyah(key, palette, note)} />
          </>}>
          <View style={{ padding: 12 }}><LitAyat ayat={[{ key, words: ayahMushafWords(key), lit: [], number, forgot: at => forgotWord(due, key, at), saved }]} menu={key} palette={palette} /></View>
          <FactCells palette={palette} cells={[
            { key: 'surah', label: 'السورة', readings: [{ value: surahName(surah) }] },
            { key: 'ayah', label: 'الآية', readings: [{ value: num(number), by: `من ${num(ayahCounts.get(surah) ?? number)}` }] },
            { key: 'juz', label: 'الجزء', readings: [{ value: num(juzOf(key)) }] },
            { key: 'page', label: 'الصفحة', readings: [{ value: num(pageOfAyah(key) ?? 0) }] },
          ]} />
        </CardWithRow>
        {note ? (
          <Part Icon={NotebookPen} title="ما دوّنته" palette={palette} open={() => setNoting(key)} label="عدّل ما دوّنته">
            <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{note}</Text>
          </Part>
        ) : null}
        {sections.map((section, i) => (
          <SectionPart key={`${key}/${section.id}/${sections.slice(0, i).filter(each => each.id === section.id).length}`} section={section} ayah={key} word={word} tapped={params.word === undefined ? undefined : word} palette={palette} onAt={reachAt(section.id)} open={open} />
        ))}
      </ScrollView>
      <AyahPreviewSheet preview={preview} onClose={() => setPreview(null)} palette={palette} />
      <BalaghaSheet ayah={balagha} onClose={() => setBalagha(null)} palette={palette} />
      <GharibSheet target={gharib} onClose={() => setGharib(null)} palette={palette} />
      <IrabSheet target={irab} onClose={() => setIrab(null)} palette={palette} />
      <NoteSheet ayah={noting} onClose={() => setNoting(null)} palette={palette} />
      <TopicSheet open={topic} onClose={() => setTopic(null)} onJump={(s, a) => openIntent({ tab: 'read', at: `${s}:${a}` })} palette={palette} />
    </View>
  );
}

function Part({ Icon, title, sub, open, label, more = true, source, onAt, palette, children }: { Icon: Icon; title: string; sub?: string; open: () => void; label: string;
  more?: boolean; source?: Source[]; onAt?: (y: number) => void; palette: Palette; children: React.ReactNode }) {
  const button = <OpenButton label={label} onPress={open} />;
  return (
    <View style={{ gap: 4 }} onLayout={onAt ? event => onAt(event.nativeEvent.layout.y) : undefined}>
      <PostHead Icon={Icon} title={title} sub={sub} palette={palette} />
      <CardWithRow palette={palette} pad={[10, 14]} gap={6} cap lead={more ? button : undefined} whole={button} source={source}>{children}</CardWithRow>
    </View>
  );
}

type Openers = {
  preview: (preview: Preview) => void; balagha: (key: string) => void; gharib: (target: GharibTarget) => void; irab: (target: IrabTarget) => void;
  topic: (open: TopicOpen) => void;
};

const SectionPart = memo(function SectionPart({ section, ayah, word, tapped, palette, open, onAt }: {
  section: AyahSection; ayah: string; word: number; tapped?: number; palette: Palette; open: Openers; onAt?: (y: number) => void;
}) {
  const [surah] = ayah.split(':').map(Number);
  const common = { palette, onAt };
  switch (section.id) {
    case 'tafsir': {
      const { passage } = section;
      const run = passage.from === passage.to ? num(passage.from) : `${num(passage.from)}–${num(passage.to)}`;
      return (
        <Part {...common} Icon={FEATURE_ICON.tafsir} title="التفسير" sub={`تفسير السعدي · ${surahName(surah)} ${run}`} label="التفسير كاملًا" more={false}
          open={() => open.preview({ kind: 'tafsir', key: ayah })}>
          <TafsirPassage ayah={ayah} passage={passage} palette={palette} onClose={stay} />
        </Part>
      );
    }
    case 'gharib':
      return <WordsPart {...common} ayah={ayah} tapped={tapped} open={open} />;
    case 'irab':
      return <IrabPart {...common} section={section} ayah={ayah} word={word} open={open} />;
    case 'balagha': {
      const books = [section.itqan.length > 0 && bookState('itqan') === 'on' && 'الإتقان للسيوطي', !!section.kashshaf && bookState('kashshaf') === 'on' && 'الكشاف للزمخشري'];
      const both = books.every(Boolean);
      return (
        <Part {...common} Icon={FEATURE_ICON.balagha} title="البلاغة" sub={books.filter(Boolean).join(' · ')} label="البلاغة في الآية" open={() => open.balagha(ayah)}>
          <BalaghaBody inline both={both} ayah={ayah} palette={palette} onClose={stay} />
        </Part>
      );
    }
    case 'qiraat':
      return (
        <Part {...common} Icon={FEATURE_ICON.qiraat} title="القراءات" sub="القراءات العشر" label="القراءات كاملة" more={false} open={() => open.preview({ kind: 'readings', key: ayah })}>
          <QiraatPlace ayah={ayah} palette={palette} />
        </Part>
      );
    case 'trees': {
      const others = [...new Set(treePiecesOfAyah(ayah).flatMap(piece => piece.keys))].filter(each => each !== ayah);
      return (
        <Part {...common} Icon={FEATURE_ICON.trees} title="المتشابهات" sub={section.count > 1 ? `في ${num(section.count)} أشجار` : 'في شجرة'} label="متشابهات الآية"
          open={() => open.preview({ kind: 'trees', key: ayah })}>
          <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>
            {others.length ? `تشبه: ${ayahPlaces(others, PLACE_NAMES)}` : 'تتشابه مواضع في الآية نفسها'}
          </Text>
        </Part>
      );
    }
    case 'compare':
      return (
        <Part {...common} Icon={FEATURE_ICON.compare} title="المقارنة" sub={section.count > 1 ? `في ${num(section.count)} مقارنات` : 'في مقارنة واحدة'} label="الآية في المقارنة" open={() => open.preview({ kind: 'compare', key: ayah })}>
          <CompareBody ayah={ayah} palette={palette} onClose={stay} />
        </Part>
      );
    case 'opening': {
      const card = openingList().find(each => each.id === section.card);
      return (
        <Part {...common} Icon={FEATURE_ICON.openings} title="فاتحة السورة" sub={section.title} label={`افتح «${section.title}» في فواتح السور`}
          open={() => toTab({ pathname: '/openings', params: { at: section.card } })} source={card ? sourcesOf(openingSources(card)) : undefined}>
          {card ? <OpeningRows card={card} palette={palette} /> : <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{section.title}</Text>}
        </Part>
      );
    }
    case 'oath': {
      const place = `${surahName(surah)} ${num(section.range[0])}${section.range[1] > section.range[0] ? `–${num(section.range[1])}` : ''}`;
      const oath = oathList().find(each => each.id === section.oath);
      return (
        <Part {...common} Icon={FEATURE_ICON.oaths} title="القسم" sub={[place, oath?.who].filter(Boolean).join(' · ')} label={`افتح ${place} في الأقسام`}
          open={() => toTab({ pathname: '/oaths', params: { at: section.oath } })} source={sourcesOf(oathSources(section.oath))}>
          {oath ? <OathWords oath={oath} palette={palette} /> : <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{`المُقسَم به: ${section.by.join('، ')}`}</Text>}
        </Part>
      );
    }
    case 'prophet':
      return <ProphetPart {...common} section={section} surah={surah} />;
    case 'sira': {
      const told = section.ayat;
      const story = section.story.reports[0];
      const openStory = () => toTab({ pathname: '/story', params: { slug: section.story.slug } });
      const entry = told.about && findPerson(told.about.slug)?.ayat.filter(fact => fact.value === ayah);
      const source = sourcesOf([...told.refs.map(citeSource), ...(entry?.length ? factSources(entry, true) : [])]);
      if (revealedIn(told)) {
        const ref = told.refs[0];
        const hadith = ref && reportHadith(ref);
        return (
          <Part {...common} Icon={ScrollText} title="فيمن نزلت" sub={section.story.name} label={`افتح ${section.story.name}`} open={openStory} source={source}>
            {ref ? <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{`«${ref.text}»`}</Text> : null}
            {hadith ? <Button variant="plain" Icon={FEATURE_ICON.hadith} label={ref.cite} onPress={() => openSahih(hadith.book, hadith.n)} /> : null}
            <People people={told.about ? [told.about] : section.story.people} palette={palette} />
          </Part>
        );
      }
      return (
        <Part {...common} Icon={ScrollText} title="من قصص السيرة" sub={section.story.name} label={`افتح ${section.story.name}`} open={openStory}
          source={[...sourcesOf(entry?.length ? factSources(entry, true) : []), ...(story ? reportSource(story, drawnReport(story)) : [])]}>
          <SiraBody story={section.story} palette={palette} inset={0} />
        </Part>
      );
    }
    case 'person': {
      const person = findPerson(section.slug);
      const facts = person?.ayat.filter(each => each.value === ayah) ?? [];
      if (!person || !facts.length) return null;
      return (
        <Part {...common} Icon={FEATURE_ICON.person} title={section.kind === 'REVEALED_ABOUT' ? 'فيمن نزلت' : 'في التراجم'} sub={personName(person)}
          label={`افتح ${personName(person)}`} open={() => toTab({ pathname: '/person', params: { slug: person.slug } })} source={sourcesOf(factSources(facts, true))}>
          {facts.map(fact => (
            <QuoteBar key={fact.text} by={saidBy(fact) ?? `قال ${pageSources(fact.refs)[0]?.author ?? 'الذهبي'}:`} palette={palette}>
              <Text style={{ color: palette.ink, fontSize: 17, lineHeight: 30, textAlign: 'right' }}>{fact.text}</Text>
            </QuoteBar>
          ))}
        </Part>
      );
    }
    case 'topic': {
      const topics = surahTopicsOf(surah);
      const at = Number(ayah.split(':')[1]);
      const count = topics?.sections.length ?? 0;
      return (
        <Part {...common} Icon={TableOfContents} title="مسار السورة" sub={`${surahName(surah)} · ${sectionsWord(count)}`} label={`موضوعات سورة ${surahName(surah)}`}
          open={() => open.topic({ surah, section: section.section, ayah: at })}
          source={topics ? [{ line: 'التفسير الموضوعي لسور القرآن الكريم', quotes: [{ text: '', cite: surahTopicsCredit(topics) }] }] : undefined}>
          <SurahTopics surah={surah} section={section.section} ayah={at} surface={palette.card} palette={palette} />
        </Part>
      );
    }
  }
});

const stay = () => {};

const sectionsWord = (n: number) => (n === 1 ? 'قسم واحد' : n === 2 ? 'قسمان' : n <= 10 ? `${num(n)} أقسام` : `${num(n)} قسمًا`);

function ProphetPart({ section, surah, palette, onAt }: { section: Extract<AyahSection, { id: 'prophet' }>; surah: number; palette: Palette; onAt?: (y: number) => void }) {
  const story = prophetStory(section.slug);
  const map = useMemo(() => (story ? storyMap(story.events) : null), [story]);
  if (!story || !map) return null;
  const go = (event: number) => openProphetStory(section.slug, event);
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.prophets} title={story.title} sub={story.story.phases[section.event.phase]} label={`افتح ${section.event.title} في القصة`}
      open={() => go(section.at)} source={sourcesOf(eventSources(section.event))}>
      <StoryMap map={map} events={story.events} phases={story.story.phases} at={section.event.phase} picked={{ event: section.at, surah }} palette={palette} onPick={go} onTitle={go} />
    </Part>
  );
}

function IrabPart({ section, ayah, word, palette, open, onAt }: { section: Extract<AyahSection, { id: 'irab' }>; ayah: string; word: number; palette: Palette; open: Openers; onAt?: (y: number) => void }) {
  const short = section.short && bookState('irab-words') === 'on';
  const body = short ? noteBody('irab', ayah, word, ayahMushafWords(ayah)) : null;
  const said = bookState('ukbari') === 'on' ? section.ukbari.find(each => each.from >= 0) : undefined;
  const start = body && 'word' in body ? body.word : said ? mushafWords(ayah, said.from)[0] : 0;
  const [picked, setPicked] = useState(start);
  const books = [short && 'إعراب الكلمات', section.ukbari.length > 0 && bookState('ukbari') === 'on' && 'التبيان للعكبري'];
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.irab} title="الإعراب" sub={books.filter(Boolean).join(' · ')} label="إعراب الآية" more={false}
      open={() => open.irab({ key: ayah, word: picked })} source={body ? sourcesOf(body.sources) : undefined}>
      <IrabBody inline target={{ key: ayah, word: picked }} onPick={setPicked} palette={palette} onClose={stay} />
    </Part>
  );
}

function WordsPart({ ayah, tapped, palette, open, onAt }: { ayah: string; tapped?: number; palette: Palette; open: Openers; onAt?: (y: number) => void }) {
  const meanings = useWordMeanings(ayah, tapped);
  if (!meanings.any) return null;
  return (
    <Part palette={palette} onAt={onAt} Icon={FEATURE_ICON.words} title="كلماتها" sub={meanings.books} label="معاني كلمات الآية" more={false}
      open={() => open.gharib(meanings.target)} source={meanings.source.length ? meanings.source : undefined}>
      <WordMeanings meanings={meanings} palette={palette} />
    </Part>
  );
}

const PLACE_NAMES: Record<number, string> = Object.fromEntries(Array.from({ length: 114 }, (_, i) => [i + 1, surahName(i + 1)]));
