import { once } from '@shared/once';
import { type ComponentRef, createContext, isValidElement, memo, useContext, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AppState, Dimensions, useWindowDimensions, View } from 'react-native';
import { drawingWidth, pageRoom, useCardCap, useDrawingWidth, useMapAspect, usePageWidth } from '@/ui/column';
import type { Href } from 'expo-router';
import { useReadingPlace } from '@/components/MushafCard';
import { CalendarDays, MapPin, Bookmark, Check, Circle, CircleMinus, Clock, Compass, LibraryBig, Plus, RotateCcw, LightbulbOff, Scale, Swords, TableOfContents, Users, type LucideProps } from 'lucide-react-native';
import { markOnce } from '@shared/startupTiming';
import { readBookmarks, subscribeBookmarks, type Bookmark as SavedItem } from '@shared/bookmarks';
import { compareBookmarkAyat, savedAs } from '@shared/compareBookmarks';
import { ayahHref, markAyah, markWord, markForgotten, toggleForgotten, mostForgotten, readAyahMarks, rememberAyah, marksOfAyah, restoreMarks, subscribeAyahMarks, type AyahMarks } from '@shared/ayahMarks';
import { readGestures, type GestureAction } from '@shared/readerGestures';
import { isMemorized, type Memorized, memorizedPrefer, memorizedQuestions, questionScope, recallOfDay, touchesMemorized, withMemorizedScope } from '@shared/memorized';
import { FEED_QUIZ_KINDS, FEED_QUIZ_NAMES, feedQuizSeed, OPENINGS, openingSurah, seededRandom, type FeedKind, type FeedQuizKind } from '@shared/quiz/feedQuiz';
import { openAnswerPage } from '@/lib/answerPage';
import { gradedTree } from '@shared/quiz/feedback';
import { compareCorrections } from '@shared/quiz/compareAnswers';
import { answerFeedback } from '@/lib/hooks/useAnswerFeel';
import { answeredQuestion, dueQuestions, readMissed } from '@shared/quiz/missedQuestions';
import { INTERESTS, interestById, interestOf, itemsOfInterest, narrowedInterests, pickedItems, surpriseMe, withItems, withoutItems, dailyOn, type DailyKind, type FeedCardKind, type Interest, type ItemKind } from '@shared/interests';
import { bookmarkKind, cardOfBookmark, isCardBookmark } from '@shared/bookmarkKind';
import { FORGOT, questionAyat, recited, RECITED, RECITE_SNIPPET, type ChoiceQuestion } from '@shared/quiz/choiceKinds';
import { PROPHET_NAMES } from '@shared/quiz/tarajim';
import { CALIPHS, TARAJIM_GROUP } from '@shared/quiz/groups';
import InTurn from '@/ui/InTurn';
import { pool as quizPool } from '@shared/quiz/poolReader';
import { lexiconEntryOf } from '@shared/feedLists';
import type { QuizTopic } from '@shared/quiz/settings';
import { backToVisit, continueAfter, freshPicks, growPicks, partsInTurn, type Seen, savedOfSlot, leftVisit, markFeedSeen, markShown, readFeedSeen, readOpened, readShown, subscribeOpened, subscribeVisit, visitStart, serverVisit, type Picks } from '@shared/feedSeen';
import { allVirtues, feedBooks, isListKind, LIST_KINDS, listStart, type ListKind, hasBooksCard, inMinutes, insertAt, isKahfDay, placeLate, type Placed, KAHF_HADITH, QURAN_VIRTUES, prayerSoon } from '@shared/homeFeed';
import { feedRounds, RECALL, virtuePlace, type FeedSlot } from '@shared/feedPlan';
import { dhikrFits, occasionToSay } from '@shared/adhkarTime';
import { isCounted, saidCount, saidDone, saidKey } from '@shared/adhkarCount';
import { factSources, pageSources, sahihSources, saidBy } from '@shared/tarajim';
import { briefFacts, PersonBrief, PersonHero, PersonNames } from '@/components/PersonView';
import type { DrawingOrText } from '@shared/drawingText';
import DrawingSwap from '@/ui/DrawingSwap';
import Chip from '@/ui/Chip';
import { findPerson, tiesGraph, ofName, allPeople, nasabSlugs, personName, sentenceName, tiePairs, tiePair } from '@/lib/tarajim';
import { useSettledMemorized } from './Memorized';
import { useSettledPicked } from './Interests';
import TieLine from './TieLine';
import { kunyaFacts, kunyasOf, laqabFacts, laqabsOf, namePassages, quotesFullName, type NameFact } from '@shared/tarajimNames';
import { groupWord } from '@shared/tarajimGraph';
import { tieLines } from '@shared/tieLines';
import TieText from '@/components/TieText';
import TiesChain from './TiesChain';
import { kindColor } from '@/lib/tieColours';
import LifeTimeline, { LifeSheet } from './LifeTimeline';
import { personLife } from '@/lib/life';
import { drawsLine } from '@shared/events/lifeTimeline';
import { exampleLead, exampleSource, plainName, termPassage, termSource } from '@shared/quran/balaghaTerms';
import { BookWords, bookLine, ExampleView, Said, ayatName } from './BalaghaTerm';
import { clock, FIVE, PRAYER_NAMES, type PrayerDay, type PrayerKey } from '@shared/prayer';
import { BOOKS, bookOf } from '@shared/books';
import { BOOK_COVERS } from '@shared/covers';
import { isReaderBook, pageName } from '@shared/readerBooks';
import { hijriDate, todaysJuz } from '@shared/hijri';
import { JUZ_INDEX } from '@shared/quran/juzIndex';
import { counted, num } from '@shared/quran/arabicNumber';
import { dayNumber } from '@shared/dailyPick';
import type { PairCard } from '@shared/quran/compareCards';
import type { BranchPiece } from '@shared/quran/branchInventory';
import { pageStart } from '@shared/quran/readerPage';
import { readFasilas, readMemorizePage, serverFasilas, serverMemorizePage, subscribeFasilas, subscribeMemorizePage } from '@shared/readingMarks';
import { Text } from '@/ui/Text';
import type { AppMomentBattle } from '@shared/battles/battle';
import { battleLine, CountRow, Counts, People, Readings, SidesHead } from './battles/BattleParts';
import { BattleYears } from './battles/BattleTimeline';
import { yearTitle } from '@shared/battles/timeline';
import TapRow from '@/ui/TapRow';
import OpenPart from '@/ui/OpenPart';
import { allStories, BATTLES } from '@shared/history';
import { fortyCollection, fortyEntry, hadithUnits, rajabFeed } from '@/lib/hadith';
import { bookRecords, compilerOf, fromSahihayn, recordName } from '@shared/hadith';
import { RecordText } from '@/components/FortyHadith';
import IbnRajab from '@/components/IbnRajab';
import { ReportScene, Report, reportSource, StoryAyat, StoryShare } from './stories/StoryParts';
import ChapterAvatar from './stories/ChapterAvatar';
import { BattleHero, StoryHero } from './Hero';
import FactCells, { type FactCell } from '@/ui/FactCells';
import QuoteBar from '@/ui/QuoteBar';
import FadeCut, { CutWindow } from '@/ui/FadeCut';
import { momentWords, openingWords } from '@shared/hadith/reportText';
import { isPictured } from '@shared/stories/chapterPictures';
import type { AppStory, AppStoryAyat, StoryPage } from '@shared/stories/story';
import { drawnReport, storyReportAt } from '@shared/stories/story';
import { armiesBattles, armiesItems, armiesSides, armiesSources, battleCardSources, battleItems, battleOnCard, battleYearItems, battleYearSlice, battleYearSources, atlasSources, type ArmiesTab, nasabSources, oathItems, oathSources, openingItems, openingSources, sceneItems, sceneOf, sceneSources, tiesPeople, tiesSources } from '@shared/drawingCards';
import { NasabTree } from '@/components/NasabTree';
import { OpeningRows } from './OpeningRows';
import MarkLegend from './MarkLegend';
import { likenessesIn } from '@shared/quran/wordMatch';
import { BalaghaBody } from './BalaghaSheet';
import { IrabBody } from './IrabSheet';
import { TafsirPassage, tafsirSources } from './AyahPreviewSheet';
import { oathList, openingList } from '@/lib/quranViews';
import TiesRing, { foldedKinds, personNode, RoundRing, ringName, ringRoom, roundLayout, TieSheet, tiesOf, DoubtedSheet } from './TiesRing';
import { LivesGlance } from './LivesTogether';
import { CALIPHS_MEET, groupItems, groupOf, groupSources, kinOf, meetSources, meetTies, ringList, stepSources, type GroupSource, type Ring } from '@shared/peopleCards';
import { lifeSources, type LifeItem } from '@shared/events/lifeTimeline';
import type { Tie } from '@shared/tarajimGraph';
import BattleMap, { FEED_MAP_ASPECT, type MapPlace } from './battles/BattleMap';
import { PLACES } from '@shared/battles/places';
import { atlasPins, layerOf } from '@shared/battles/atlas';
import { battleOf } from '@/lib/battles';
import { DrawnReport } from './HadithScene';
import HadithPlays, { FeedWindowContext, FilmPlace, useHadithPlays } from './HadithPlays';
import IsnadText from '@/ui/IsnadText';
import { forPhone, nowQuiz } from '@/lib/later';
import { treeList, surahNames as shortNames } from '@/lib/branches';
import OathWords from './OathWords';
import { oathPlace } from '@shared/quran/oaths';
import PairPost, { openPair } from './PairPost';
import TreePost from './TreePost';
import { aliasesOf } from '@/lib/branchList';
import { shownBookmarks } from '@/lib/home';
import { reviewPosition, type RecitePosition } from '@shared/quran/recite';
import { pageModel } from '@shared/quran/recitePage';
import { useVoiceRecite } from './recite/useVoiceRecite';
import VoiceRecall from './recite/VoiceRecall';
import CardStrip, { StripHalf } from '@/ui/CardStrip';
import { useRecite } from './recite/useRecite';
import { usePageTouch } from '@/lib/usePageTouch';
import AyahLines, { pageWords, PageTop } from './AyahLines';
import { shownCut } from '@shared/quran/writeAyah';
import QiraatPlace from './QiraatPlace';
import { pairOfDayNumber, treeOfDay } from '@/lib/daily';
import { cardsFor, sideKeys } from '@/lib/compare';
import { ayahMushafWords, pageData, pageOfAyah, surahBefore } from '@/lib/mushaf';
import { isNumberIn, readJson, writeJson } from '@/lib/storage';
import { openIntent, openTreesOf, openTitleHolders, openUtility, goTo, openAyahPage, openAyahPart, openBookAt, openProphetStory, openPerson, openBattle, openScene, openStory, openNasab, openSahih, openKitab, openMushaf, personWay, ayahWay, babWay, battleReportWay, battleWay, sahihWay, openWay, storyWay, watchStory, watchUnit, type Way } from '@/lib/ways';
import { askedNow } from '@/lib/openOnce';
import ZoomOpen from '@/ui/ZoomOpen';
import OpenButton from '@/ui/OpenButton';
import { allScenes, storyPassage } from '@/lib/links';
import { ScenePicture, sceneOf as listedScene } from './scenes/SceneCard';
import { StoryCover } from './prophets/StoryCard';
import { SCENES_NEWEST_FIRST } from '@shared/scenes/added';
import { FEATURE_ICON, QUIZ_FEATURE, QUIZ_ICON } from './featureIcons';
import { HeadPictures, usePictured, type PostArt } from '@/ui/headArt';
import { juzLabel, openJuz } from '@/lib/juz';
import { prayerPlace, prayerSettings, recallShown } from '@/lib/settings';
import { timesFor, useMinute } from '@/lib/prayer';
import { bookState, useBooks } from '@/lib/books';
import { SAHIH_SLUGS, sahihIndex, useLinkedHadith } from '@/lib/sahih';
import { bookDirectory } from '@/lib/bookDirectory';
import { SahihHadithView } from '@/components/Sahih';
import { kitabOf, placeOf, type SahihSlug } from '@shared/sahih';
import type { BookId } from '@shared/books';
import { BookCard, SHELF_GAP, Shelf, TUHFA, useShelfRow } from '@/components/BookShelf';
import { gharibPlace, gharibWordsAt, mufradatArticle } from '@shared/quran/wordBooks';
import { lemmasAtMushafWord, mushafWords } from '@shared/quran/words';
import { MUKHTAR_BOOK, mukhtarEntry, mukhtarHeading, mukhtarSize } from '@shared/lexicon/mukhtar';
import CellRow, { Cell } from '@/ui/CellRow';
import RootLetters from '@/ui/RootLetters';
import MukhtarCard, { mukhtarSource } from './MukhtarCard';
import MaqayisCard from './MaqayisCard';
import { useMaqayisEntry } from '@/lib/maqayis';
import { MAQAYIS_BOOK } from '@shared/lexicon/maqayis';
import { isPageKind, type PageKind, type SaveKind } from '@shared/savedIds';
import Preserved from '@/ui/Preserved';
import { CopyWords, NoCopy } from '@/ui/copySlot';
import { words as wordCounts } from '@/lib/words';
import { gharibSource, Mufradat } from './GharibSheet';
import { MUFRADAT_BOOK } from '@shared/quran/gharib';
import AyahPlace from './quran/text/AyahPlace';
import LitAyat from './quran/text/LitAyat';
import { TUHFA_PASSAGES, tuhfaPassage } from '@shared/tajwid/passages';
import { TuhfaVerses } from '@/components/TuhfaVerse';
import { PROPHET_STORY } from '@shared/quiz/prophetStory';
import { ayahPlaces } from '@shared/quran/ayahPlaces';
import surahCounts from '@shared/data/quran/surahs.json';
import { allAyat, type AyahNote } from '@shared/quran/ayahNotes';
import { noteBody } from '@shared/quran/ayahNoteBody';
import { qiraatAyat } from '@shared/quran/qiraatData';
import { sadiQuotesWhole, singleAyahPassages, tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { momentItem, nameItem, storyItem, virtueItem } from '@shared/feedItems';
import { toldPage, toldSlugs } from '@shared/quran/prophets/told';
import { storyName } from '@/lib/prophets';
import { coverScene } from './prophets/pictures';
import { check, DEFAULT_LIST, DEFAULT_SOLO, isCompare, isTree, pick, questionState, reveal, startSolo, typeAnswer, type SoloQuestion, type SoloRun } from '@/lib/quiz';
import { readAyah } from '@/lib/openReader';
import QuizChoice, { QuizPrompt } from './QuizChoice';
import QuizVideo from './QuizVideo';
import { filmable } from '@shared/video/quizFilm';
import { orderJuz } from '@shared/quiz/orderAnswer';
import { aimItems, aimSources, linkItems, linkSources, type OrderSurah } from '@shared/quran/surahOrder';
import { BookWords as OrderWords, LinkWords, orderSurahList, SurahCard } from '@/components/OrderSurah';
import { CompareFeedback, CompareInputs } from './QuizCompare';
import QuizResult from './QuizResult';
import { QuizFeedback, QuizInputs } from './QuizTree';
import { PAGE_GUTTER, type Palette } from '@/lib/theme';
import IconButton from '@/ui/IconButton';
import SaveButton, { type Saves } from '@/ui/SaveButton';
import PostHead, { HEAD_CIRCLE, PostGround, UNDER_PICTURE } from '@/ui/PostHead';
import Card, { CardWithRow, CARD_FADE } from '@/ui/Card';
import MoreMenu, { type MoreItem } from '@/ui/MoreMenu';
import SourceLine, { sourcesOf } from '@/ui/SourceLine';
import CardShare from '@/ui/CardShare';
import type { Source } from '@/ui/sourceSlot';
import { citeSource, mushafSource, uniqueSources, withNote } from '@shared/quiz/sources';
import { lineOf, nasabNote } from '@shared/tarajimLine';
import { compiledSource, recordSource } from '@shared/quiz/hadith';
import { surahName } from '@shared/quran/surahNames';
import { sectionsWord, surahTopicsOf, surahTopicsSource, topicSurahs } from '@shared/quran/surahTopics';
import SurahTopics from './SurahTopics';
import { METHODS } from '@shared/prayer';
import Button from '@/ui/Button';
import { ADHKAR, stepAt, type Dhikr } from '@shared/adhkar';
import { adhkarSource } from '@shared/adhkarCite';
import { adhkarTimes, askedDhikr } from '@shared/quiz/adhkar';
import { adhkarNow, openDhikr, useDhikrCounter } from '@/lib/adhkar';
import { FEED_TERMS, termNamed, termsOfVerse, termsSharingVerses } from '@shared/hadith/bayquniyya';
import { TermVerses, bayquniyyaSource } from './Bayquniyya';
import { DhikrBody, DhikrCounterRow } from './Adhkar';
import { useCarried } from '@/lib/hooks/useCarried';
import { useOnChange } from '@/lib/hooks/useOnChange';
import { useLater } from '@/lib/hooks/useLater';
import { useLatest } from '@/lib/hooks/useLatest';
import { useOutOfSight } from '@/lib/hooks/useOutOfSight';
import { useWhileOpen } from '@/lib/hooks/useWhileOpen';
import { useNow } from '@/lib/hooks/useNow';
import { gate, runWhenIdle, turnGroup, whenAllCome } from '@/lib/idle';
import { type Signal, useSeenOnScreen } from '@/lib/hooks/useSeenOnScreen';
import { ayahBookmarkOf, savedMarks, toggleAyahBookmark } from '@shared/ayahBookmarks';
import { balaghaExampleAt, balaghaExamples, balaghaTerms, itqanAyat } from '@shared/quran/balaghaBooks';
import { tuhfaPart } from '@shared/tajwid/tuhfaText';


type IconType = (props: LucideProps) => React.ReactNode;

function Action({ Icon, name, label, on, onPress, tone, disabled }: { Icon: IconType; name: string; label: string; on?: boolean; onPress: () => void; palette: Palette; tone?: 'green'; disabled?: boolean }) {
  return <IconButton Icon={Icon} name={name} label={label} onPress={onPress} on={on} disabled={disabled} tone={tone} />;
}

const ARMIES_ICONS: Record<ArmiesTab, IconType> = { field: Users, killed: Swords };

const HEAD_GAP = 4;

function Post({ head, name, place, way, open, opens, press, actions, last, share, picture, video, source, saves, palette, whole = false, bleed = false, foot, under, after, children }: { head?: React.ReactNode;
  name?: string;
  place?: string;
  way?: React.ReactNode;
  open?: React.ReactNode;
  opens?: { label: string; way: Way; first?: () => void; hint?: string };
  press?: { onPress: () => void; label?: string; hint?: string };
  actions?: React.ReactNode;
  last?: React.ReactNode;
  share?: React.ReactNode | false;
  picture?: { head?: React.ReactNode; body: React.ReactNode | ((inner: number) => React.ReactNode) };
  video?: () => void;
  source?: Source[];
  saves?: Omit<Saves, 'text'>;
  whole?: boolean;
  bleed?: boolean;
  foot?: React.ReactNode;
  under?: React.ReactNode;
  after?: React.ReactNode;
  palette: Palette; children: React.ReactNode | ((open: () => void) => React.ReactNode) }) {
  const named = isValidElement<{ title?: string; sub?: string }>(head) ? [head.props.title, place, head.props.sub].filter(Boolean).join('، ') : name ?? '';
  const [expanded, setExpanded] = useState(false);
  const menu = useNotMine();
  const pictures = useContext(HeadPictures);
  const body = (openIt: () => void) => (typeof children === 'function' ? children(openIt) : children);
  const card = (lead: React.ReactNode, openIt: () => void, cardPress = press) => (
      <CardWithRow palette={palette} pad={0} clip bleed={bleed} frameless={pictures} uncapped={whole ? 'task' : expanded ? 'opened' : undefined} onPress={cardPress?.onPress} accessibilityLabel={cardPress?.label} accessibilityHint={cardPress?.hint}
        whole={<OpenButton label="افتحها كاملة" onPress={() => setExpanded(true)} />}
        lead={way ? <>{way}{lead}</> : lead} row={<>{actions}{saves ? <SaveButton saves={{ ...saves, text: named }} /> : <SaveAction text={named} />}{share === undefined
          ? <CardShare head={picture?.head ?? head} sources={source} bleed={bleed} palette={palette} onVideo={video}>{picture?.body ?? body(() => {})}</CardShare>
          : share || null}{last}</>} menu={menu} source={source} sourceLine={sourceLine(palette)} foot={foot} under={under}>{body(openIt)}</CardWithRow>
  );
  const shown = opens ? <ZoomOpen way={opens.way} bleed={bleed}>{go => {
      const openIt = () => { opens.first?.(); go(); };
      return card(<OpenButton label={opens.label} onPress={openIt} />, openIt,
        opens.hint ? { onPress: openIt, hint: opens.hint } : press);
    }}</ZoomOpen> : card(open, press?.onPress ?? (() => {}));
  return (
    <PostGround gap={HEAD_GAP} palette={palette}>
      {pictures && bleed && head ? <View style={{ marginBottom: -HEAD_GAP - UNDER_PICTURE }}>{head}</View> : head}{shown}
      {after}
    </PostGround>
  );
}

type CardMenu = { kind: FeedCardKind | FeedQuizKind; item?: string; interest: string; surprise?: boolean;
  notMine?: () => void;
  savedOnly?: boolean };
const CardMenuContext = createContext<CardMenu | null>(null);

function SaveAction({ text }: { text: string }) {
  const menu = useContext(CardMenuContext);
  return menu && menu.item !== undefined && isListKind(menu.kind) ? <SaveButton saves={{ kind: menu.kind, item: menu.item, text }} /> : null;
}

function useNotMine(): MoreItem[] {
  const menu = useContext(CardMenuContext);
  const notMine = menu && !menu.savedOnly && !menu.surprise ? menu.notMine : undefined;
  return notMine ? [{ Icon: CircleMinus, name: 'ليس من اهتماماتي', label: `«${interestById(menu!.interest)?.name ?? ''}» ليس من اهتماماتي`, onPress: notMine }] : [];
}

function NotMineMenu() {
  return <MoreMenu items={useNotMine()} />;
}

const sourceLine = (palette: Palette) => function SourceLineOf(named: Source[], all: Source[]) { return <SourceLine named={named} sources={all} palette={palette} />; };

const topic = (href: Href, label: string) => ({ onPress: () => goTo(href), label });
const opensNamed = (onPress: () => void, ...title: string[]) => ({ onPress, label: title.filter(Boolean).join('، ') });
const personTopic = (slug: string) => ({ onPress: () => openPerson(slug), label: `افتح ترجمة ${ofName(tiesGraph().nodes.get(slug)!)}` });
const fortyTopic = () => topic({ pathname: '/hadith-book', params: { book: 'forty' } }, 'افتح الأربعين النووية');

const placesOf = (keys: string[]) => ayahPlaces(keys, shortNames);

const mushafOf = (...keys: string[]) => sourcesOf(keys.map(key => mushafSource(key, pageOfAyah(key))));

function useToday() {
  const now = useMinute();
  const day = dayNumber(now);
  const date = useMemo(() => hijriDate(now), [day]); // eslint-disable-line react-hooks/exhaustive-deps
  const juz = useMemo(() => todaysJuz(now), [day]); // eslint-disable-line react-hooks/exhaustive-deps
  return { day, date, juz };
}


const TALL_SCREEN = 900;
const continueLines = (height: number) => (height >= TALL_SCREEN ? 3 : 2);

const JUZ_READ = 'juz-read';
const juzRead = (day: number) => readJson(JUZ_READ, isNumberIn(0, Infinity)) === day;
const KAHF_START = '18:1';

function MemorizeCell({ page, palette }: { page: number; palette: Palette }) {
  const { surah } = pageStart(pageData(page), surahBefore(page));
  const line = `${shortNames[surah] ?? ''}، ص ${num(page)}`;
  return <Cell title="تابع الحفظ" line={line} label={`تابع الحفظ، سورة ${line}`} onPress={() => openIntent({ tab: 'read', page, memorize: true })} palette={palette} />;
}

function KahfCell({ palette }: { palette: Palette }) {
  return <Cell title="الكهف" line={`اليوم، ص ${num(pageOfAyah(KAHF_START) ?? 1)}`} label="اقرأ سورة الكهف" onPress={() => openIntent({ tab: 'read', at: KAHF_START })} palette={palette} />;
}

function JuzCell({ juz, day, palette }: { juz: number[]; day: number; palette: Palette }) {
  const [read, setRead] = useState(() => juzRead(day));
  const start = JUZ_INDEX[juz[0] - 1];
  const page = pageOfAyah(`${start.surah}:${start.ayah}`) ?? 1;
  const toggle = () => setRead(on => { writeJson(JUZ_READ, on ? 0 : day); return !on; });
  return <Cell title={`جزء ${juz.map(num).join('–')}`} line={`اليوم، ص ${num(page)}`} label={`اقرأ ${juzLabel(juz)}، جزء اليوم`} onPress={() => openJuz(juz[0])} palette={palette}
    action={read
      ? <IconButton Icon={Check} render={({ color }) => <Check size={16} color={color} strokeWidth={2.5} />} name="تمّ" label="تمّ، اضغط للتراجع عن قراءته" tone="green" onPress={toggle} />
      : <Action Icon={Circle} name="قرأته" label="قرأته" onPress={toggle} palette={palette} />} />;
}

export function ReadingCard({ palette: base }: { palette: Palette }) {
  const palette = usePictured(base, 'mushaf');
  const picked = useSettledPicked();
  const visit = useSyncExternalStore(subscribeVisit, visitStart, serverVisit);
  const { day, date, juz } = useToday();
  const memorize = useSyncExternalStore(subscribeMemorizePage, readMemorizePage, serverMemorizePage);
  const unread = useMemo(() => !juzRead(day), [visit, day]); // eslint-disable-line react-hooks/exhaustive-deps -- read once a visit
  const friday = isKahfDay(useMinute());
  const kahf = friday && dailyOn(picked, 'kahf');
  const today = dailyOn(picked, 'juz') && unread ? juz : null;
  const cells = memorize || kahf || today ? <CellRow>
    {memorize && <MemorizeCell page={memorize} palette={palette} />}
    {kahf && <KahfCell palette={palette} />}
    {today && <JuzCell key={day} juz={today} day={day} palette={palette} />}
  </CellRow> : null;
  if (dailyOn(picked, 'continue')) return <ContinueReading cells={cells} date={date} palette={palette} />;
  if (!cells) return null;
  return (
    <Post palette={palette} share={false} head={<PostHead Icon={FEATURE_ICON.mushaf} art="mushaf" title="قراءة اليوم" sub={date?.replace(/ هـ$/, '')} open={topic('/quran', 'افتح القرآن')} palette={palette} />}>{cells}</Post>
  );
}


function ContinueReading({ cells, date, palette }: { cells: React.ReactNode; date: string | null; palette: Palette }) {
  const { page, fasila } = useReadingPlace();
  const { height } = useWindowDimensions();
  const { surah } = useMemo(() => pageStart(pageData(page), surahBefore(page)), [page]);
  const juz = pageData(page).juz;
  const read = () => openIntent({ tab: 'read', page });
  const title = fasila || page > 1 ? 'تابع القراءة في المصحف' : 'ابدأ القراءة في المصحف';
  const where = [[shortNames[surah], juzLabel([juz]), `ص ${num(page)}`].filter(Boolean).join('، '), date?.replace(/ هـ$/, '')].filter(Boolean).join('\n');
  return (
    <Post palette={palette} bleed head={<PostHead Icon={FEATURE_ICON.mushaf} art="mushaf" wide title={title} sub={where} open={opensNamed(read, title)} palette={palette} />}
      press={{ onPress: read, label: `افتح المصحف ${fasila ? 'عند فاصلتك' : 'حيث توقفت'}، سورة ${shortNames[surah] ?? ''}، الصفحة ${num(page)}` }}
      under={cells}
      picture={{ head: <PostHead Icon={FEATURE_ICON.mushaf} title={shortNames[surah] ?? ''} sub={`${juzLabel([juz])}، ص ${num(page)}`} palette={palette} />,
        body: <View style={{ paddingHorizontal: PAGE_GUTTER, paddingVertical: 6 }}><PageTop page={page} palette={palette} whole /></View> }}>
      <View style={{ paddingHorizontal: PAGE_GUTTER, paddingVertical: 6 }}><PageTop page={page} palette={palette} opening={continueLines(height)} /></View>
    </Post>
  );
}

const FeedPairPost = memo(function FeedPairPost({ pair, palette: base }: { pair: PairCard; palette: Palette }) {
  const palette = usePictured(base, 'compare');
  return <PairPost pair={pair} tools={false} aside={<NotMineMenu />} palette={palette}
    head={<PostHead Icon={FEATURE_ICON.compare} art="compare" title="آيتان متشابهتان" open={opensNamed(() => openPair(pair), 'آيتان متشابهتان')} palette={palette} />} />;
});

type Recalled = { did: 'remembered' | 'forgot'; before?: AyahMarks; visit: number };
const recalled = new Map<string, Recalled>();
const recalledNow = (ayah: string, key = markAyah(ayah)) => { const entry = recalled.get(key); return entry?.visit === visitStart() ? entry : undefined; };
const MARK_AFTER = 700;

export function ForgottenPost({ ayah: asked, due: forgotten = false, title = 'هل تذكرها؟', Icon = LightbulbOff, art = 'mushaf', head: ownHead, sub, shows, onMark, quiz = false, underSurah = false, palette: base }: { ayah: string;
  due?: boolean; underSurah?: boolean; title?: string; Icon?: IconType; art?: PostArt; head?: { onPress: () => void; label: string } | null; sub?: string; shows?: number; onMark?: (did: Recalled['did'] | null) => void; quiz?: boolean; palette: Palette }) {
  const palette = usePictured(base, art);
  const ayah = markAyah(asked);
  const key = quiz ? `quiz:${ayah}` : ayah;
  const [keys, gaps] = useMemo(() => {
    if (!forgotten) return [[asked], markWord(asked) === undefined ? undefined : [markWord(asked)!]] as const;
    const due = readAyahMarks();
    const own = Object.keys(due).filter(key => markAyah(key) === ayah);
    return [own.length ? own : [asked], reviewPosition(asked, due).gaps] as const;
  }, [asked, ayah, forgotten]);
  const [done, setDone] = useState(() => recalledNow(ayah, key));
  const [graded, setGraded] = useState(() => !!done);
  const later = useLater();
  const mark = (did: Recalled['did']) => {
    later.cancel();
    setGraded(true);
    if (done?.before) restoreMarks(ayah, done.before);
    if (done?.did === did) { recalled.delete(key); setDone(undefined); onMark?.(null); return; }
    const now: Recalled = { did, before: did === 'forgot' || forgotten ? marksOfAyah(ayah) : undefined, visit: visitStart() };
    if (did === 'forgot') keys.forEach(key => markForgotten(key));
    else if (forgotten) keys.forEach(key => rememberAyah(key));
    recalled.set(key, now);
    setDone(now);
    onMark?.(did);
  };
  const grades = <CardStrip>
    <StripHalf Icon={Check} name="تذكّرتها" label="تذكّرتها" color={palette.green} on={done?.did === 'remembered'} onPress={() => mark('remembered')} />
    {!forgotten && <StripHalf Icon={LightbulbOff} name="نسيتها" label="نسيتها" color={palette.muted} on={done?.did === 'forgot'} onColor={palette.miss} onPress={() => mark('forgot')} />}
  </CardStrip>;
  const latestMark = useLatest(mark);
  const onRecited = (allRight: boolean) => { if (allRight) later.after(MARK_AFTER, () => latestMark.current('remembered')); };
  const open = <OpenButton label="افتح الآية في المصحف" onPress={() => openMushaf(ayah)} palette={palette} />;
  const head = ownHead !== undefined ? ownHead ?? undefined : (forgotten ? { onPress: () => goTo({ pathname: '/library', params: { tab: 'forgotten' } }), label: 'افتح ما نسيته' } : topic('/quizzes', 'افتح الاختبارات'));
  return <Recall key={ayah} ayah={ayah} gaps={gaps} shows={shows} title={title} Icon={Icon} art={art} head={head} sub={sub} open={open} grades={grades} onRecited={onRecited} revealed={graded} underSurah={underSurah} palette={palette} />;
}

function Recall({ ayah, gaps, shows = 0, title, Icon, art, head, sub, open, grades, onRecited, revealed, underSurah, palette }: { ayah: string; gaps?: readonly number[]; underSurah?: boolean; shows?: number; title: string; Icon: IconType; art: PostArt; head?: { onPress: () => void; label: string }; sub?: string; open: React.ReactNode; grades: React.ReactNode; onRecited: (allRight: boolean) => void;
  revealed?: boolean; palette: Palette }) {
  const model = useMemo(() => { const page = pageOfAyah(ayah); return page ? pageModel(pageData(page), surahBefore(page)) : null; }, [ayah]);
  const [position, setPosition] = useState<RecitePosition>({ start: ayah, ...(gaps?.length ? { gaps: [...gaps] } : {}), shown: null, words: shows });
  const recite = useRecite({ model, position, setPosition, writing: false, until: ayah, floor: shows });
  const shown = recite.done || !!revealed;
  const [surah, number] = ayah.split(':').map(Number);
  const only = useMemo(() => ({ key: ayah, before: number > 1 ? ayahMushafWords(`${surah}:${number - 1}`) : [] }), [ayah, surah, number]);
  const helped = useRef(false);
  const voice = useVoiceRecite({ model, position, setPosition, only, onPastEnd: allRight => onRecited(allRight && !helped.current) });
  const listening = voice.on || voice.starting;
  const box = useRef<ComponentRef<typeof View>>(null);
  useOutOfSight(box, listening, voice.stop);
  useOnChange([shown], () => { if (shown && listening) voice.stop(); });
  const aloud = () => {
    if (position.gaps) setPosition({ start: ayah, shown: null, words: 0 });
    voice.toggle();
  };
  const reveal = (show: () => void) => {
    helped.current = true;
    recallShown.set(true);
    show();
  };
  const showAyah = () => reveal(recite.showAll);
  const run = (action: GestureAction, key: string | null) => {
    if (action === 'next-ayah') showAyah();
    else if (action === 'next-word') reveal(recite.nextWord);
    else if (action === 'back') recite.back();
    else if (key !== ayah) return;
    else if (action === 'forgot') toggleForgotten(gaps?.length ? gaps.map(word => `${ayah}:${word}`) : ayah);
    else if (action === 'save') toggleAyahBookmark(ayah, pageWords(ayah).join(' '), ayahHref(ayah), savedMarks(readBookmarks()));
  };
  const touches = usePageTouch((gesture, key) => run(readGestures().recite[gesture], key), () => readGestures().recite.double !== 'none');
  return (
    <Post palette={palette} head={<PostHead Icon={Icon} art={art} title={title} sub={[sub, underSurah && `الآية ${num(number)}`].filter(Boolean).join('، ')} open={head} palette={palette} />} place={underSurah ? undefined : placesOf([ayah])} whole
      open={open}
      picture={{ head: <PostHead Icon={FEATURE_ICON.mushaf} title={shortNames[surah] ?? ''} sub={num(number)} palette={palette} />,
        body: <View style={{ padding: 12 }}><AyahLines ayah={ayah} menu={false} palette={palette} write={null} checked={null} shown whole /></View> }}>
      {!underSurah && <AyahPlace keys={[ayah]} read="none" palette={palette} />}
      <View ref={box} collapsable={false}>
        <View style={{ paddingVertical: 12, paddingHorizontal: PAGE_GUTTER }}>
          <AyahLines ayah={ayah} menu={false} gaps={position.gaps} palette={palette} shown={shown} words={position.words} checked={null} misread={voice.wrong} onTouch={touches.touch} write={null} />
        </View>
        {shown ? grades : <VoiceRecall voice={voice} onRecite={aloud} onShow={showAyah} palette={palette} />}
      </View>
    </Post>
  );
}

function openAnswer(question: SoloQuestion) {
  const person = (slug: string) => openPerson(slug);
  if (isTree(question)) return openTreesOf(questionAyat(question)[0]);
  if (isCompare(question)) {
    const [a, b] = [question.compare.shown.key, question.compare.asked.key];
    return openIntent({ tab: 'compare', lead: Number(a.split(':')[0]), other: Number(b.split(':')[0]), ayat: [a, b] });
  }
  if (question.map) return goTo({ pathname: '/atlas', params: { place: question.correctAnswer, ...askedNow() } });
  if (question.family === PROPHET_STORY && toldPage(question.correctAnswer)) return openProphetStory(question.correctAnswer);
  const look = question.look;
  switch (look?.view) {
    case 'person': return person(look.slug);
    case 'group': return openTitleHolders(look.title);
    case 'nasab': return goTo({ pathname: '/nasab', params: { slug: look.slugs.join(',') } });
    case 'terms': return goTo({ pathname: '/term', params: { name: look.mark ?? look.names[0] } });
    case 'hadith': return goTo(look.mark ? { pathname: '/hadith-forty', params: { n: String(look.mark) } } : { pathname: '/hadith-book', params: { book: 'forty' } });
    case 'sahih': return look.mark ? goTo({ pathname: '/hadith-kitab', params: { book: look.book, kitab: String(look.mark) } }) : goTo('/hadith');
    case 'story': return openStory(look.slug);
    case 'battle': return openBattle(look.slug);
    case 'tafsir': return readAyah(look.mark ?? look.keys[0]);
    case 'word': case 'balagha': case 'irab': case 'qiraat': return readAyah(look.key);
    case 'tuhfa': return goTo(look.mark ? { pathname: '/tuhfa', params: { verse: String(look.mark) } } : '/tuhfa');
    case 'bayquniyya': { const term = look.mark ? termsOfVerse(look.mark)[0] : undefined; return goTo(term ? { pathname: '/hadith-terms', params: { term: term.name } } : '/bayquniyya'); }
    case 'ayat': return readAyah(look.mark ?? look.keys[0]);
    case 'lexicon': return goTo({ pathname: '/lexicon-entry', params: { at: String(look.at) } });
  }
  const dhikr = askedDhikr(question.key);
  if (dhikr) return openDhikrCard(dhikr);
  if (question.ayahKey) return readAyah(question.ayahKey);
  if (question.family === TARAJIM_GROUP) return person(CALIPHS[0]);
  if (question.order?.length) return goTo({ pathname: '/order', params: { juz: String(orderJuz(question.order)) } });
  const aimed = question.family === 'SURAH_AIM' && orderSurahOf(question.correctAnswer);
  if (aimed) return openOrder(aimed);
  const slug = question.key.split(':')[1];
  if (question.family === PROPHET_NAMES) return person('prophet-muhammad');

  if (slug && findPerson(slug)) return person(slug);
}

const feedRuns = new Map<string, SoloRun | null>();
export function feedRun(kind: QuizTopic, seed: number, memorized: Memorized | null): SoloRun | null {
  const id = `${kind}|${seed}|${memorized ? JSON.stringify(memorized) : ''}`;
  if (feedRuns.has(id)) return feedRuns.get(id)!;
  const base = memorized ? { ...DEFAULT_LIST, filters: withMemorizedScope(DEFAULT_LIST.filters, memorized) } : DEFAULT_LIST;
  const list = kind === 'ORDER' ? { ...base, filters: { ...base.filters, run: '1' } } : base;
  const started = startSolo({ ...DEFAULT_SOLO, kinds: [kind], length: 1, list }, seededRandom(seed));
  if (feedRuns.size > 300) feedRuns.delete(feedRuns.keys().next().value!);
  feedRuns.set(id, started.questions.length ? started : null);
  return feedRuns.get(id)!;
}

const FeedMemorized = createContext<Memorized | null | undefined>(undefined);
function useFeedMemorized() {
  const fromFeed = useContext(FeedMemorized);
  const settled = useSettledMemorized();
  return fromFeed === undefined ? settled : fromFeed;
}

const QuizPost = memo(function QuizPost({ kind, seed, palette: base, sub, home = true, whole = false, given }: { kind: QuizTopic; seed: number; palette: Palette;
 sub?: string;
 home?: boolean;
 whole?: boolean;
 given?: SoloRun }) {
  const palette = usePictured(base, QUIZ_FEATURE[kind as FeedKind]);
  const cap = useCardCap();
  const [askedTall, setAskedTall] = useState(0);
  const [tall, setTall] = useState(0);
  const [resultTall, setResultTall] = useState(0);
  const memorized = useFeedMemorized();
  const questions = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const asked = given ?? feedRun(kind, seed, questionScope(memorized, questions, kind));
  const [run, setRun] = useState<SoloRun | null>(asked);
  const [runOf, setRunOf] = useState(asked);
  if (runOf !== asked) { setRunOf(asked); setRun(asked); }
  const reported = useRef<string | null>(null);
  const [filming, setFilming] = useState(false);
  useOnChange([run, kind, seed], () => {
    if (given || !run?.checked[0] || reported.current === `${kind}:${seed}`) return;
    reported.current = `${kind}:${seed}`;
    answeredQuestion(kind, seed, questionState(run, 0) === 'correct');
  });
  if (!run) return null;
  const question = run.questions[0];
  const checked = run.checked[0];
  const answered = isTree(question) || isCompare(question) ? !!checked : run.typed[0][0] !== undefined;
  if (kind === RECITE_SNIPPET && !isTree(question) && !isCompare(question) && question.ayahKey) {
    const ayah = question.ayahKey;
    return <ForgottenPost ayah={ayah} title={FEED_QUIZ_NAMES[kind]} Icon={QUIZ_ICON[kind as FeedKind]} art={QUIZ_FEATURE[kind as FeedKind]} sub={sub} quiz
      head={home ? topic('/quizzes', 'افتح الاختبارات') : null} shows={shownCut(ayah, pageWords(ayah), question.page?.shows)}
      onMark={did => { reported.current = null; setRun(asked && did ? pick(asked, did === 'forgot' ? FORGOT : RECITED) : asked); }} palette={palette} />;
  }
  const prompt = question.promptArabic && question.promptArabic !== FEED_QUIZ_NAMES[kind] ? <QuizPrompt question={question} palette={palette} calm={isTree(question)} /> : undefined;
  const film = !isTree(question) && !isCompare(question) && filmable(question) ? question : null;
  const typed = run.typed[0];
  const corrections = !checked ? null : isCompare(question) ? compareCorrections(question.compare, typed) : isTree(question) ? gradedTree(question, typed) : null;
  const result = corrections && <View style={{ paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderColor: palette.rule }}><QuizResult rows={corrections} hints={run.hints?.[0]} palette={palette} /></View>;
  const most = Math.max(askedTall, cap) - (result ? resultTall : 0);
  const cut = answered && !whole && tall > most + CARD_FADE;
  const onCheck = () => { const next = check(run); answerFeedback(questionState(next, 0) === 'correct'); setRun(next); };
  const onType = (blank: number, text: string) => setRun(now => now && typeAnswer(now, blank, text));
  const card = (
    <NoCopy>{isCompare(question)
      ? checked
        ? <CompareFeedback scroll={false} question={question} typed={typed} palette={palette} header={prompt} />
        : <CompareInputs scroll={false} onCheck={onCheck} question={question} typed={typed} onType={onType} palette={palette} header={prompt} />
      : isTree(question)
      ? checked
        ? <QuizFeedback scroll={false} question={question} typed={typed} palette={palette} names={shortNames} header={prompt} />
        : <QuizInputs scroll={false} onCheck={onCheck} question={question} typed={typed} onType={onType} palette={palette} header={prompt} />
      : <QuizChoice question={question} picked={typed[0]} shown={!!run.shown?.[0]} palette={palette} header={prompt} scroll={false} opens
          onReveal={() => setRun(reveal(run))}
          onPick={value => {
            if (recited(question) && value === FORGOT && question.ayahKey) markForgotten(question.ayahKey);
            setRun(pick(run, value));
          }} />}</NoCopy>
  );
  const head = <PostHead Icon={QUIZ_ICON[kind as FeedKind]} art={QUIZ_FEATURE[kind as FeedKind]} title={FEED_QUIZ_NAMES[kind]} sub={sub} open={home ? topic('/quizzes', 'افتح الاختبارات') : undefined} palette={palette} />;
  return (
    <>
    {film && filming && <QuizVideo question={film} open onClose={() => setFilming(false)} palette={palette} />}
    <Post palette={palette} head={head} whole picture={{ head, body: <>{card}{result}</> }}
      video={film ? () => setFilming(true) : undefined}
      open={cut ? <OpenButton what="الجواب" label="افتح الجواب كاملًا" onPress={() => openAnswerPage(kind, run)} />
        : answered ? <OpenButton label="افتح ما يشرح الجواب" onPress={() => openAnswer(question)} />
        : undefined}
      foot={result && <View onLayout={event => setResultTall(event.nativeEvent.layout.height)}>{result}</View>}>
      <CutWindow most={cut ? most : Infinity} fade={CARD_FADE} palette={palette} onTall={height => { if (!height) return; setTall(height); if (!answered) setAskedTall(height); }}>{card}</CutWindow>
    </Post>
    </>
  );
});

function OpeningPost({ seed, palette: base }: { seed: number; palette: Palette }) {
  const palette = usePictured(base, QUIZ_FEATURE[OPENINGS]);
  const memorized = useFeedMemorized();
  const questions = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const surah = useMemo(() => {
    const scope = questionScope(memorized, questions);
    return openingSurah(seed, scope && !('all' in scope) ? Array.from({ length: 114 }, (_, i) => i + 1).filter(n => isMemorized(`${n}:1`, scope)) : undefined);
  }, [seed, memorized, questions]);
  return surah ? <ForgottenPost ayah={`${surah}:1`} title={FEED_QUIZ_NAMES[OPENINGS]} Icon={QUIZ_ICON[OPENINGS]} art={QUIZ_FEATURE[OPENINGS]} palette={palette} /> : null;
}

function TarajimPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'people');
  const pick = virtueOf(id);
  if (!pick) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.person} art="people" title="من التراجم" open={topic('/tarajim', 'افتح التراجم')} palette={palette} />}
      opens={{ label: `افتح ترجمة ${ofName(pick.person)}`, way: personWay(pick.person.slug) }}
      source={sourcesOf([...factSources(briefFacts(pick.person), true), ...briefFacts(pick.person).flatMap(fact => sahihSources(fact).slice(0, fact.sahih?.length ?? 0))])}>
      {openIt => <PersonBrief person={pick.person} palette={palette} onOpen={openIt} />}
    </Post>
  );
}

function TiePost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'ties');
  const width = useDrawingWidth();
  const [shown, setShown] = useState<DrawingOrText>('drawing');
  const pair = useMemo(() => tiePair(id), [id]);
  if (!pair) return null;
  const nodes = [...new Set(pair.steps.flatMap(step => [step.from, step.to]))];
  const name = (slug: string) => personName(tiesGraph().nodes.get(slug)!);
  const open = () => goTo({ pathname: '/between', params: { slugs: `${pair.a},${pair.b}` } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.ties} art="ties" title="صلة" sub={`${name(pair.a)} و${name(pair.b)}`} open={opensNamed(open, 'صلة', `${name(pair.a)} و${name(pair.b)}`)} palette={palette} />}
      open={<OpenButton label={`ارسم الصلة بين ${name(pair.a)} و${name(pair.b)}`} onPress={open} palette={palette} />}
      press={shown === 'text' ? { onPress: open, hint: `يرسم الصلة بين ${name(pair.a)} و${name(pair.b)}` } : undefined}
      actions={<DrawingSwap value={shown} onChange={setShown} />}
      source={sourcesOf(pageSources(pair.steps.flatMap(step => step.link.refs)))} bleed={shown === 'drawing'}>
      <View style={{ paddingVertical: 14, paddingHorizontal: shown === 'drawing' ? PAGE_GUTTER : 14, gap: 6 }}>
        {shown === 'drawing'
          ? <TiesChain nodes={nodes} steps={pair.steps} first={pair.a} picked={[pair.a, pair.b]} width={width - 2 * PAGE_GUTTER} palette={palette} inCard />
          : <TieText lines={tieLines(tiesGraph(), pair.steps, sentenceName)} palette={palette} />}
      </View>
    </Post>
  );
}

const NAME_CARDS = {
  laqab: { title: 'لقب وصاحبه', group: 'ألقاب', of: laqabsOf },
  kunya: { title: 'كنية وصاحبها', group: 'كنى', of: kunyasOf },
} as const;

function NamePost({ kind, id, palette: base }: { kind: 'laqab' | 'kunya'; id: string; palette: Palette }) {
  const palette = usePictured(base, 'person');
  const pick = nameList(kind).find(each => nameId(each) === id);
  const [shown, setShown] = useState(id);
  if (!pick) return null;
  const { person } = pick;
  const card = NAME_CARDS[kind];
  const names = card.of(person);
  const { name, fact } = names.find(each => nameId(each) === shown) ?? pick;
  const who = sentenceName(person);
  const many = names.length > 1;
  const passages = namePassages(fact);
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.person} art="person" title={card.title} sub={name} open={opensNamed(() => openPerson(person.slug), card.title, name)} palette={palette} />}
      opens={{ label: `افتح ترجمة ${who}`, way: personWay(person.slug) }}
      source={sourcesOf([...pageSources(fact.refs, { text: fact.text, by: saidBy(fact) }), ...factSources(person.fullName && saidBy(person.fullName) ? [person.fullName] : [], true)])}>
      {openIt => <View style={{ padding: 16, gap: 12 }}>
        <OpenPart onPress={openIt} hint={`يفتح ترجمة ${who}`}><PersonNames person={person} palette={palette} others={false} line={!quotesFullName(person, fact)} /></OpenPart>
        {many ? (
          <View accessibilityRole="radiogroup" accessibilityLabel={`${card.group} ${who}`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {names.map(each => <Chip key={nameId(each)} label={each.name} on={nameId(each) === shown} role="radio" palette={palette} onPress={() => setShown(nameId(each))} />)}
          </View>
        ) : <OpenPart onPress={openIt} hint={`يفتح ترجمة ${who}`} style={{ flexDirection: 'row' }}><Chip label={name} on role="text" palette={palette} /></OpenPart>}
        {passages.length > 0 && (
          <OpenPart onPress={openIt} hint={`يفتح ترجمة ${who}`} style={{ borderTopWidth: 1, borderColor: `${palette.rule}55`, paddingTop: 12, gap: 10 }}>
            <CopyWords>{`${name}: ${who}`}</CopyWords>
            {passages.map((said, at) => (
              <Preserved key={at} passage={said} quran={palette.quote} selectable={false}
                style={{ color: palette.ink, fontSize: 19, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
            ))}
          </OpenPart>
        )}
      </View>}
    </Post>
  );
}

function LifePost({ slug, palette: base }: { slug: string; palette: Palette }) {
  const palette = usePictured(base, 'life');
  const person = findPerson(slug);
  if (!person) return null;
  const items = personLife(person);
  const she = person.sex === 'FEMALE';
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.life} art="life" title={she ? 'من حياتها' : 'من حياته'} sub={personName(person)} open={personTopic(slug)} palette={palette} />}
      opens={{ label: `افتح ترجمة ${ofName(person)}`, way: personWay(slug) }}
      source={sourcesOf(uniqueSources(items.flatMap(item => [...item.refs, ...item.yearRefs]).map(citeSource)))}>
      {openIt => <View style={{ paddingVertical: 14, paddingHorizontal: 10 }}>
        <LifeTimeline items={items} palette={palette} inCard compact linked={false} onOpen={openIt} hint={`يفتح ترجمة ${ofName(person)}`} />
      </View>}
    </Post>
  );
}

const herOrHis = (slug: string, his: string, hers: string) => (findPerson(slug)?.sex === 'FEMALE' ? hers : his);

function NasabPost({ slug, palette: base }: { slug: string; palette: Palette }) {
  const palette = usePictured(base, 'nasab');
  const person = findPerson(slug);
  if (!person) return null;
  const open = () => openNasab(nasabSlugs(person));
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.nasab} art="nasab" title={herOrHis(slug, 'نسبه', 'نسبها')} sub={personName(person)} open={opensNamed(open, herOrHis(slug, 'نسبه', 'نسبها'))} openSub={() => openPerson(slug)} palette={palette} />}
      open={<OpenButton label={`افتح نسب ${ofName(person)}`} onPress={open} palette={palette} />}
      source={withNote(sourcesOf(nasabSources(person, allPeople())), nasabNote(lineOf(person, allPeople())))} bleed>
      <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER, gap: 10 }}><NasabTree slugs={[slug]} palette={palette} meetings={false} text={false} inCard /></View>
    </Post>
  );
}

function TiesPost({ slug, palette: base }: { slug: string; palette: Palette }) {
  const palette = usePictured(base, 'ties');
  const width = useDrawingWidth();
  const [tie, setTie] = useState<Tie | undefined>();
  const person = findPerson(slug);
  if (!person) return null;
  const title = herOrHis(slug, 'صلاته', 'صلاتها');
  const open = () => goTo({ pathname: '/ties', params: { slug } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.ties} art="ties" title={title} sub={personName(person)} open={opensNamed(open, title)} openSub={() => openPerson(slug)} palette={palette} />}
      open={<OpenButton label={`افتح ${title}: ${sentenceName(person)}`} onPress={open} palette={palette} />}
      source={sourcesOf(tiesSources(tiesGraph(), slug))} bleed>
      <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER }}>
        <TiesRing slug={slug} width={width - 2 * PAGE_GUTTER} palette={palette} onPick={to => openPerson(to)} onShow={setTie} />
      </View>
      <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} />
    </Post>
  );
}

let groups: GroupSource[] | undefined;
const groupList = () => (groups ??= groupSources(allStories(), BATTLES));

function GroupPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'ties');
  const width = useDrawingWidth();
  const [shown, setShown] = useState<DrawingOrText>('drawing');
  const group = useMemo(() => groupOf(tiesGraph(), groupList(), id), [id]);
  if (!group) return null;
  const picked = group.id.startsWith('inlaws:') ? group.nodes : group.slugs.filter(slug => tiesGraph().nodes.has(slug));
  const inLaws = group.id.startsWith('inlaws:');
  const title = inLaws ? herOrHis(group.slugs[0], 'أصهاره', 'أصهارها') : 'صلة بينهم';
  const sub = inLaws ? personName(tiesGraph().nodes.get(group.slugs[0])!) : group.name;
  const open = () => goTo({ pathname: '/between', params: { slugs: picked.join(',') } });
  const [kind, about] = group.id.split(':');
  const openSub = () => (inLaws ? openPerson : kind === 'story' ? openStory : openBattle)(about);
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.ties} art="ties" title={title} sub={sub} open={opensNamed(open, title)} openSub={openSub} palette={palette} />}
      open={<OpenButton label="ارسم الصلة بينهم" onPress={open} palette={palette} />}
      press={shown === 'text' ? { onPress: open, hint: 'يرسم الصلة بينهم' } : undefined}
      actions={<DrawingSwap value={shown} onChange={setShown} />}
      source={sourcesOf(stepSources(group.steps))} bleed={shown === 'drawing'}>
      <View style={{ paddingVertical: 14, paddingHorizontal: shown === 'drawing' ? PAGE_GUTTER : 14, gap: 6 }}>
        {shown === 'drawing'
          ? <TiesChain nodes={group.nodes} steps={group.steps} first={group.nodes[0]} picked={group.id.startsWith('inlaws:') ? [group.nodes[0]] : picked} width={width - 2 * PAGE_GUTTER} palette={palette} inCard />
          : <TieText lines={tieLines(tiesGraph(), group.steps, sentenceName)} palette={palette} />}
      </View>
    </Post>
  );
}

function knownPair(slugs: string[]) {
  return slugs.length === 2 && slugs[0] !== slugs[1] && slugs.every(slug => findPerson(slug));
}

function LivesPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'life');
  const [shown, setShown] = useState<LifeItem | undefined>();
  const slugs = id.split(',');
  if (!knownPair(slugs)) return null;
  const names = slugs.map(slug => personName(findPerson(slug)!));
  const open = () => goTo({ pathname: '/life', params: { slugs: id } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.life} art="life" title="حياتهما" open={opensNamed(open, 'حياتهما', `${names[0]} و${names[1]}`)} palette={palette} />}
      open={<OpenButton label={`قارن حياة ${slugs.map(slug => ofName(findPerson(slug)!)).join(' و')}`} onPress={open} palette={palette} />}
      source={sourcesOf(lifeSources(slugs.flatMap(slug => personLife(findPerson(slug)!))))}>
      <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER }}>
        <LivesGlance slugs={slugs} palette={palette} show={setShown} />
      </View>
      <LifeSheet item={shown} onClose={() => setShown(undefined)} palette={palette} />
    </Post>
  );
}

const MEET_PAD = 14;
const MEET_GAP = 10;
function MeetPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'nasab');
  const cap = useCardCap();
  const [tieRow, setTieRow] = useState(0);
  const slugs = id.split(',');
  if (!slugs.every(slug => findPerson(slug))) return null;
  const caliphs = id === CALIPHS_MEET.join(',');
  const names = slugs.map(slug => personName(findPerson(slug)!));
  const open = () => goTo({ pathname: '/nasab', params: { slug: slugs.join(',') } });
  const ties = caliphs ? [] : meetTies(tiesGraph(), slugs[0], slugs[1]);
  const title = caliphs ? 'ملتقى نسبه ﷺ بأنساب الخلفاء الأربعة' : 'ملتقى نسبيهما';
  const sub = caliphs ? names.slice(1).join('، ') : `${names[0]} و${names[1]}`;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.nasab} art="nasab" title={title}
      sub={sub} open={opensNamed(open, title, sub)} palette={palette} />}
      open={<OpenButton label="افتح النسب" onPress={open} palette={palette} />}
      source={withNote(sourcesOf(uniqueSources([...stepSources(ties), ...meetSources(allPeople(), slugs)])), nasabNote(slugs.flatMap(slug => lineOf(findPerson(slug)!, allPeople()))))} bleed>
      <View style={{ paddingVertical: MEET_PAD, paddingHorizontal: PAGE_GUTTER, gap: MEET_GAP }}>
        {ties.length > 0 && <OpenPart onPress={open} hint="يفتح النسب"><TieLine ties={ties} palette={palette} onLayout={event => setTieRow(event.nativeEvent.layout.height)} /></OpenPart>}
        <NasabTree slugs={slugs} palette={palette} meetings={false} text={false} inCard
          tallest={cap - 2 * MEET_PAD - (ties.length > 0 ? tieRow + MEET_GAP : 0)} />
      </View>
    </Post>
  );
}

let rings: { width: number; list: Ring[] } | undefined;
const ringList_ = () => {
  const window = Dimensions.get('window');
  const width = drawingWidth(window.width, window.height, pageRoom(window.width, window.height)) - 2 * PAGE_GUTTER;
  if (rings?.width !== width) {
    rings = { width, list: ringList(tiesGraph(), allPeople(), slug => foldedKinds(tiesOf(slug), ringRoom(width)), slugs => roundLayout(slugs.map(slug => ringName(slug, undefined, slugs)), width) !== null) };
  }
  return rings.list;
};

function RingPost({ id, palette: base }: { id: string; palette: Palette }) {
  const width = useDrawingWidth();
  const [tie, setTie] = useState<Tie | undefined>();
  const [doubtedOpen, setDoubtedOpen] = useState(false);
  const ring = ringList_().find(each => each.id === id);
  const palette = usePictured(base, ring?.by === 'kin' ? 'ties' : 'person');
  if (!ring) return null;
  const go = (slug: string) => openPerson(slug);
  const drawW = width - 2 * PAGE_GUTTER;
  const kin = ring.by === 'kin' ? kinOf(tiesGraph(), ring.slug, ring.kind) : undefined;
  const doubted = ring.note ? [] : ring.doubted;
  const inRing = [...ring.people, ...doubted.map(each => each.to)];
  const nodes = ring.people.map(slug => {
    const own = kin?.sure.find(each => each.to === slug);
    return personNode(slug, ring.by === 'kin' ? kindColor(palette, ring.kind) : palette.rule, go, own ? () => setTie(own) : undefined, ring.by === 'kin' ? ring.slug : undefined, inRing);
  });
  const withDoubted = [...nodes, ...doubted.map(each => ({ ...personNode(each.to, ring.by === 'kin' ? kindColor(palette, ring.kind) : palette.rule, go, () => setTie(each), ring.by === 'kin' ? ring.slug : undefined, inRing), dashed: true }))];
  const drawn = doubted.length && roundLayout(withDoubted.map(node => node.label), drawW) ? withDoubted : nodes;
  const owner = ring.by === 'title' ? undefined : tiesGraph().nodes.get(ring.slug)!;
  const middle = ring.by === 'title' ? ring.name : personName(owner!);
  const title = ring.by === 'kin' ? groupWord(ring.kind, owner!.sex, ring.people.length, kin?.sure.map(each => each.kin)) : ring.name;
  const open = ring.by === 'kin' ? () => goTo({ pathname: '/ties', params: { slug: ring.slug } })
    : () => goTo({ pathname: '/people', params: { title: ring.title } });
  const head = ring.by === 'kin'
    ? <PostHead Icon={Users} art="ties" title={`${title} ${ring.slug === 'prophet-muhammad' ? 'ﷺ' : ''}`.trim()} sub={middle} open={opensNamed(open, title)} openSub={() => openPerson(ring.slug)} palette={palette} />
    : <PostHead Icon={Users} art="person" title={title} sub="كما جمعهم العلماء" open={opensNamed(open, title)} palette={palette} />;
  return (
    <Post palette={palette} head={head}
      open={<OpenButton label={ring.by === 'kin' ? `افتح صلات ${middle}` : `افتح «${ring.name}»`} onPress={open} palette={palette} />}
      actions={doubted.length > 0 && <Button pill label="على خلاف" Icon={Scale} onPress={() => setDoubtedOpen(true)} />}
      source={sourcesOf(ring.sources)} bleed>
      <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER, gap: 10 }}>
        <RoundRing middle={middle} nodes={drawn} width={drawW} palette={palette} />
      </View>
      <TieSheet tie={tie} onClose={() => setTie(undefined)} palette={palette} />
      <DoubtedSheet ties={doubted} open={doubtedOpen} onClose={() => setDoubtedOpen(false)} palette={palette} />
    </Post>
  );
}

function BattlePost({ slug, palette: base }: { slug: string; palette: Palette }) {
  const palette = usePictured(base, 'battles');
  const found = battleOf(slug);
  if (!found) return null;
  const battle = battleOnCard(found);
  return (
    <Post palette={palette} bleed head={<PostHead Icon={FEATURE_ICON.battles} art="battles" title={battle.name} sub={battleLine(battle)} open={opensNamed(() => openBattle(slug), battle.name)} palette={palette} />}
      opens={{ label: `افتح ${battle.name}`, way: battleWay(slug), hint: `يفتح ${battle.name}` }}
      source={sourcesOf(battleCardSources(battle))}>
      <BattleHero slug={slug} palette={palette} />
      {battle.place ? <>
        <BattleMap places={[battle.place]} palette={palette} />
      </> : null}
      <View style={{ paddingVertical: 14, paddingHorizontal: PAGE_GUTTER }}><Counts battle={battle} palette={palette} /></View>
    </Post>
  );
}

const yearFrame = (places: readonly MapPlace[], life: boolean) => {
  const lit = places.filter(place => place.look !== 'quiet');
  return [...(lit.length ? lit : places).map(place => place.at), ...(life ? [PLACES.madinah.at] : [])];
};

const BEFORE_MAP = 190;
function BattleYearPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'battles');
  const width = usePageWidth();
  const mapAspect = useMapAspect(FEED_MAP_ASPECT, BEFORE_MAP);
  const year = Number(id);
  const slice = battleYearSlice(BATTLES, year);
  if (!slice) return null;
  const layer = slice.battles[0] ? layerOf(slice.battles[0]) : 'life';
  const toYear = (at: number) => goTo({ pathname: '/battles', params: { year: String(at), ...askedNow() } });
  const toMap = () => goTo({ pathname: '/atlas', params: { year: String(year), ...askedNow() } });
  const places = layer === 'life' ? atlasPins(BATTLES, 'life', year)
    : [...new Map(slice.battles.flatMap(battle => (battle.place ? [[battle.place.name, battle.place] as const] : []))).values()];
  return (
    <Post palette={palette} bleed head={<PostHead Icon={FEATURE_ICON.battles} art="battles" title="من الغزوات والمعارك" sub={yearTitle(year)} open={topic('/battles', 'افتح الغزوات والمعارك')} palette={palette} />}
      open={<OpenButton label={`افتح ${yearTitle(year)} في الغزوات والمعارك`} onPress={() => toYear(year)} palette={palette} />}
      source={sourcesOf(uniqueSources([...battleYearSources(BATTLES, year), ...(layer === 'life' ? atlasSources(BATTLES, 'life', year) : [])]))}>
      <View style={{ paddingTop: 14, paddingHorizontal: PAGE_GUTTER }}>
        <BattleYears columns={slice.columns} lit={year} width={width - 2 * PAGE_GUTTER} palette={palette} onYear={toYear} />
      </View>
      {places.length ? <OpenPart onPress={toMap} hint={`يفتح ${yearTitle(year)} على الخريطة`}><BattleMap places={places} frame={yearFrame(places, layer === 'life')} aspect={mapAspect} palette={palette} /></OpenPart> : null}
      <View style={{ paddingBottom: 14, paddingHorizontal: PAGE_GUTTER, gap: 6 }}>
        {slice.battles.map(battle => (
          <TapRow key={battle.slug} role="link" label={`افتح ${battle.name}`} style={{ flexDirection: 'column', justifyContent: 'center' }}
            onPress={() => openBattle(battle.slug)}>
            <Text style={{ color: palette.ink, fontSize: 18, textAlign: 'right' }}>{battle.name}</Text>
            <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{battleLine(battle)}</Text>
            <NoCopy><Readings values={[battle.year]} palette={palette} /></NoCopy>
          </TapRow>
        ))}
      </View>
    </Post>
  );
}

const ARMIES_TITLES: Record<ArmiesTab, string> = { field: 'الجيشان في الغزوات', killed: 'القتلى في الغزوات' };

function ArmiesPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'battles');
  const tab: ArmiesTab = id === 'killed' ? 'killed' : 'field';
  const battles = armiesBattles(BATTLES, tab);
  if (battles.length < 2) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={ARMIES_ICONS[tab]} art="battles" title={ARMIES_TITLES[tab]} sub={battles.map(battle => battle.name.replace(/^غزوة /, '')).join('، ')} open={topic('/battles', 'افتح الغزوات والمعارك')} palette={palette} />}
      open={<OpenButton label="افتح الغزوات والمعارك" onPress={() => goTo('/battles')} palette={palette} />}
      source={sourcesOf(armiesSources(BATTLES, tab))}>
      <View style={{ padding: 14, gap: 10 }}>
        <SidesHead battle={battles[0]} palette={palette} />
        {battles.map(battle => {
          const [ours, theirs] = armiesSides(battle, tab);
          return (
            <TapRow key={battle.slug} role="link" label={`افتح ${battle.name}`} style={{ flexDirection: 'column', justifyContent: 'center' }}
              onPress={() => openBattle(battle.slug)}>
              <CountRow label={[battle.name, battle.year && yearTitle(battle.year.value)].filter(Boolean).join('، ')} ours={ours?.value} theirs={theirs?.value} palette={palette} />
              {ours?.others?.length || theirs?.others?.length ? <CopyWords>{`${battle.name}:`}</CopyWords> : null}
              <Readings values={[ours, theirs]} palette={palette} />
            </TapRow>
          );
        })}
      </View>
    </Post>
  );
}

const wholeReport = (item: string) => sceneItems(hadithUnits()).find(other => sceneOf(hadithUnits(), other)?.report === sceneOf(hadithUnits(), item)?.report) ?? item;
const savedItem = (kind: string, item: string) => (kind === 'hadith-scene' ? wholeReport(item) : item);

function HadithScenePost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'hadith');
  const { plays, way } = useHadithPlays();
  const found = useMemo(() => sceneOf(hadithUnits(), id), [id]);
  if (!found) return null;
  const { unit } = found;
  const open = () => goTo({ pathname: '/hadith-unit', params: { unit: unit.id } });
  const openSource = () => {
    const book = SAHIH_SLUGS.find(slug => sahihIndex(slug).title === unit.book);
    goTo(book ? { pathname: '/hadith-book', params: { book } } : '/hadith');
  };
  const drawing = <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}><DrawnReport report={found} palette={palette} selectable={false} /></View>;
  const head = <PostHead Icon={FEATURE_ICON.hadith} art="hadith" title={`من ${unit.book}`} sub={unit.kitab} open={{ onPress: openSource, label: `افتح ${unit.book}` }} palette={palette} />;
  return (
    <Post palette={palette} way={way} picture={{ head, body: drawing }} press={plays ? undefined : { onPress: open, hint: `يفتح الحديث في ${unit.book}` }} head={head}
      open={<OpenButton label={`افتح الحديث في ${unit.book}`} onPress={open} palette={palette} />}
      source={sourcesOf(sceneSources(unit))}>
      {plays ? <HadithPlays told={found} title={unit.bab || unit.book} source={unit.book} onWatch={() => watchUnit(unit.id, found.report.id)} palette={palette} /> : way ? <FilmPlace palette={palette}>{drawing}</FilmPlace> : drawing}
    </Post>
  );
}


const yearCell = (values: string[]): FactCell[] => (values.length ? [{ key: 'year', Icon: CalendarDays, label: 'السنة', readings: values.map(value => ({ value })) }] : []);
const placeCell = (value?: string): FactCell[] => (value ? [{ key: 'place', Icon: MapPin, label: 'المكان', readings: [{ value }] }] : []);
const storyYear = (page: StoryPage) => (page === 'before' ? 'قبل الهجرة' : `سنة ${num(page)} للهجرة`);
const storyYears = (story: AppStory) => (story.when?.pages ?? []).map(storyYear).join(' أو ') || undefined;

function OpeningCardPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'openings');
  const card = openingList().find(each => each.id === id);
  if (!card) return null;
  const open = () => goTo({ pathname: '/opening-kind', params: { at: id } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.openings} art="openings" title="من فواتح السور" sub={card.title} open={topic('/openings', 'افتح فواتح السور')} palette={palette} />}
      open={<OpenButton label={`افتح «${card.title}» في فواتح السور`} onPress={open} palette={palette} />}
      source={sourcesOf(openingSources(card))}
      foot={<View style={{ paddingHorizontal: 16 }}><MarkLegend kinds={likenessesIn(card.rows.flatMap(row => row.words.map(word => ('text' in word ? word.mark?.kind : undefined))))} palette={palette} /></View>}>
      <View style={{ paddingHorizontal: 16 }}>
        <OpeningRows card={card} palette={palette} />
      </View>
    </Post>
  );
}


function OathPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'oaths');
  const oath = oathList().find(each => each.id === id);
  if (!oath) return null;
  const place = oathPlace(oath, num);
  const open = () => goTo({ pathname: '/oath-part', params: { at: id } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.oaths} art="oaths" title="من الأقسام" sub={oath.who} open={topic('/oaths', 'افتح الأقسام')} palette={palette} />} place={place}
      open={<OpenButton label={`افتح ${place} في الأقسام`} onPress={open} palette={palette} />}
      source={sourcesOf(oathSources(id))}>
      <AyahPlace keys={oath.lines.map(line => `${oath.surah}:${line.ayah}`)} palette={palette} />
      <OpenPart onPress={open} hint={`يفتح ${place} في الأقسام`} style={{ paddingHorizontal: 14, paddingVertical: 6 }}><OathWords oath={oath} palette={palette} /></OpenPart>
    </Post>
  );
}

const orderSurahOf = (item: string) => orderSurahList().find(each => each.surah === Number(item));
const openOrder = (s: OrderSurah) => goTo({ pathname: '/order', params: { juz: String(s.juz[0]) } });

function SurahAimPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'order');
  const s = orderSurahOf(id);
  if (!s) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.order} art="order" title={`مقصود سورة ${s.name}`} open={opensNamed(() => openOrder(s), `مقصود سورة ${s.name}`)} palette={palette} />}
      open={<OpenButton label={`افتح سورة ${s.name} في ترتيب السور`} onPress={() => openOrder(s)} palette={palette} />}
      source={sourcesOf(aimSources(id))}>
      <OpenPart onPress={() => openOrder(s)} hint={`يفتح سورة ${s.name} في ترتيب السور`}><SurahCard surah={s.surah} joined={false} palette={palette} /></OpenPart>
      <View style={{ paddingHorizontal: 14, paddingBottom: 8 }}>
        <QuoteBar palette={palette} open={{ onPress: () => openOrder(s), hint: `يفتح سورة ${s.name} في ترتيب السور` }}><OrderWords runs={s.aim.runs} palette={palette} /></QuoteBar>
      </View>
    </Post>
  );
}

function SurahLinkPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'order');
  const s = orderSurahOf(id);
  const before = orderSurahOf(String(Number(id) - 1));
  if (!s?.link || !before) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.order} art="order" title="بين سورتين" open={opensNamed(() => openOrder(s), 'بين سورتين', `${before.name} و${s.name}`)} palette={palette} />}
      open={<OpenButton label={`افتح ${before.name} و${s.name} في ترتيب السور`} onPress={() => openOrder(s)} palette={palette} />}
      source={sourcesOf(linkSources(id))}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 8, gap: 6 }}>
        <OpenPart onPress={() => openOrder(s)} hint={`يفتح ${before.name} و${s.name} في ترتيب السور`}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 22, fontWeight: '700', textAlign: 'right' }}>{`${before.name} ← ${s.name}`}</Text>
        </OpenPart>
        <LinkWords link={s.link} palette={palette} barred onOpen={() => openOrder(s)} hint={`يفتح ${before.name} و${s.name} في ترتيب السور`} />
      </View>
    </Post>
  );
}

function SurahTopicsPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'order');
  const surah = Number(id);
  const topics = surahTopicsOf(surah);
  if (!topics) return null;
  const name = surahName(surah);
  return (
    <Post palette={palette} head={<PostHead Icon={TableOfContents} art="order" title="مسار السورة" sub={`${name}، ${sectionsWord(topics.sections.length)}`} open={opensNamed(() => readAyah(`${surah}:1`), 'مسار السورة', name)} palette={palette} />}
      open={<OpenButton label={`افتح سورة ${name} في المصحف`} onPress={() => readAyah(`${surah}:1`)} palette={palette} />}
      source={surahTopicsSource(topics)}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
        <SurahTopics surah={surah} section={-1} surface={palette.card} palette={palette} onJump={(from, to) => openMushaf(`${surah}:${from}`, undefined, `${surah}:${to}`)} />
      </View>
    </Post>
  );
}

const lifePeople = () => allPeople().filter(person => drawsLine(personLife(person))).map(person => person.slug);

const QUIZ_BOOKS: Partial<Record<FeedQuizKind, BookId>> = { TAFSIR: 'sadi', IRAB: 'irab-words' };

export function FeedQuiz({ kind, seed, palette, sub, home = true }: { kind: FeedQuizKind; seed: number; palette: Palette; sub?: string; home?: boolean }) {
  useBooks();
  if (!quizBookOn(kind)) return null;
  return kind === OPENINGS ? <OpeningPost seed={seed} palette={palette} /> : <QuizPost kind={kind} seed={seed} palette={palette} sub={sub} home={home} />;
}

export function FoundQuiz({ kind, question, palette }: { kind: QuizTopic; question: ChoiceQuestion; palette: Palette }) {
  const given = useMemo<SoloRun>(() => ({ settings: { ...DEFAULT_SOLO, kinds: [kind], length: 1 }, questions: [question], typed: [[]], checked: [false], current: 0, submitted: false }), [kind, question]);
  return <QuizPost kind={kind} seed={0} given={given} home={false} palette={palette} />;
}

export const AnsweredQuiz = ({ kind, run, palette }: { kind: QuizTopic; run: SoloRun; palette: Palette }) => <QuizPost kind={kind} seed={0} given={run} home={false} whole palette={palette} />;

export const quizBookOn = (kind: FeedQuizKind) => { const book = QUIZ_BOOKS[kind]; return nowQuiz(kind) && (!book || bookState(book) === 'on'); };

const TreeFeedPost = memo(function TreeFeedPost({ piece, palette: base }: { piece: BranchPiece; palette: Palette }) {
  const palette = usePictured(base, 'trees');
  const pieces = useMemo(() => [piece], [piece]);
  return <TreePost pieces={pieces} tools={false} aside={<NotMineMenu />} palette={palette}
    head={<PostHead Icon={FEATURE_ICON.trees} art="trees" title="من متشابهات القرآن" open={topic('/branches', 'افتح متشابهات القرآن')} palette={palette} />} />;
});

function SavedAyahPost({ ayah, palette: base }: { ayah: string; palette: Palette }) {
  const palette = usePictured(base, 'saved');
  const number = Number(ayah.split(':')[1]);
  return (
    <Post palette={palette} head={<PostHead Icon={Bookmark} art="saved" title="من المحفوظات" open={{ onPress: () => goTo('/library'), label: 'افتح المحفوظات' }} palette={palette} />} place={placesOf([ayah])}
      opens={{ label: 'افتح صفحة الآية', way: ayahWay(ayah) }} source={mushafOf(ayah)}>
      {open => <>
        <AyahPlace keys={[ayah]} palette={palette} />
        <OpenPart onPress={open} hint="يفتح صفحة الآية" style={{ paddingVertical: 12, paddingHorizontal: PAGE_GUTTER }}>
          <LitAyat ayat={[{ key: ayah, words: ayahMushafWords(ayah), lit: [], number }]} menu={ayah} palette={palette} />
        </OpenPart>
      </>}
    </Post>
  );
}

function SavedPost({ item, palette }: { item: SavedItem; palette: Palette }) {
  const found = useMemo(() => {
    const kind = bookmarkKind(item);
    if (kind === 'card') return { card: item.id };
    if (kind === 'ayah') return { ayah: ayahBookmarkOf(item.id)?.ayah };
    if (kind === 'tree') return { piece: treeList().find(piece => piece.id === item.id || aliasesOf(piece).includes(item.id)) };
    const surahs = [...new Set(compareBookmarkAyat(item).map(key => Number(key.split(':')[0])))].sort((a, b) => a - b);
    return { pair: surahs.length ? cardsFor(surahs[0], surahs[1] ?? surahs[0]).find(card => savedAs(card.id, [item]).length) : undefined };
  }, [item]);
  if ('card' in found) return found.card ? <SavedFeedCard id={found.card} palette={palette} /> : null;
  if ('ayah' in found) return found.ayah && /^\d+:\d+$/.test(found.ayah) && shortNames[Number(found.ayah.split(':')[0])] ? <SavedAyahPost ayah={found.ayah} palette={palette} /> : null;
  if ('piece' in found) return found.piece ? <TreeFeedPost piece={found.piece} palette={palette} /> : null;
  return found.pair ? <FeedPairPost pair={found.pair} palette={palette} /> : null;
}

const StoryPost = memo(function StoryPost({ slug, palette: base }: { slug: string; palette: Palette }) {
  const palette = usePictured(base, 'prophets');
  const width = usePageWidth();
  const told = toldPage(slug);
  if (!told) return null;
  const scene = coverScene(slug, told.story.scenes);
  const open = () => openProphetStory(slug);
  const name = storyName(told.prophet);
  return (
    <Post palette={palette} bleed name={name} picture={{ body: inner => <StoryCover slug={slug} width={inner} /> }}
      press={{ onPress: open, label: `افتح ${name}` }}
      source={mushafOf(`${scene.ayat[0]}:${scene.ayat[1]}`)}>
      <View style={{ paddingBottom: 12 }}><StoryCover slug={slug} width={width} /></View>
    </Post>
  );
});

function PrayerPost({ prayer, times, palette: base }: { prayer: Exclude<PrayerKey, 'sunrise'>; times: PrayerDay; palette: Palette }) {
  const palette = usePictured(base, 'prayer');
  const now = useMinute();
  const [place] = prayerPlace.use();
  const [settings] = prayerSettings.use();
  const method = METHODS.find(each => each.id === settings.method)?.label ?? '';
  const { date } = useToday();
  const left = Math.ceil((times[prayer].getTime() - now.getTime()) / 60_000);
  const title = left > 0 ? `${PRAYER_NAMES[prayer]} ${inMinutes(left)}` : `حان وقت ${PRAYER_NAMES[prayer]}`;
  return (
    <Post palette={palette} head={<PostHead Icon={Clock} art="prayer" title={title} sub={[date, place?.name].filter(Boolean).join('، ')} open={{ onPress: () => openUtility('tools'), label: 'افتح مواقيت الصلاة' }} palette={palette} />}
      share={false}
      actions={<>
        <Action Icon={Clock} name="المواقيت" label="مواقيت الصلاة" onPress={() => openUtility('tools')} palette={palette} />
        <Action Icon={Compass} name="القبلة" label="القبلة" onPress={() => openUtility('tools', 'qibla')} palette={palette} />
      </>}
      source={[{ line: `طريقة الحساب: ${method}`, quotes: [{ text: `حُسبت المواقيت بطريقة ${method}${settings.hanafi ? '، والعصر على مذهب الحنفية' : ''}، وتُغيَّر من مواقيت الصلاة.` }] }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 12 }}>
        {FIVE.map(key => {
          return (
            <View key={key} accessible accessibilityLabel={`${PRAYER_NAMES[key]} ${clock(times[key], true)}`} style={{ alignItems: 'center', gap: 2 }}>
              <Text style={{ color: key === prayer ? palette.ink : palette.muted, fontSize: 13 }}>{PRAYER_NAMES[key]}</Text>
              <Text style={{ color: palette.ink, fontWeight: key === prayer ? '700' : 'normal', fontSize: 16 }}>{clock(times[key])}</Text>
            </View>
          );
        })}
      </View>
    </Post>
  );
}

type Soon = { key: string; prayer: Exclude<PrayerKey, 'sunrise'>; times: PrayerDay };
type Late = { key: string; soon: Soon };

function soonNow(): Soon | null {
  const place = prayerPlace.get();
  if (!place) return null;
  const now = new Date();
  const times = timesFor(place, now, prayerSettings.get());
  const soon = prayerSoon(times, now);
  return soon ? { key: `${now.toDateString()}-${soon.key}`, prayer: soon.key, times } : null;
}

function usePrayerSoon(): Soon | null {
  const [soon, setSoon] = useState(soonNow);
  const check = () => setSoon(now => { const next = soonNow(); return next?.key === now?.key ? now : next; });
  const clock = useNow(30_000);
  useOnChange([clock], check);
  useWhileOpen(() => {
    const listener = AppState.addEventListener('change', state => { if (state === 'active') check(); });
    return () => listener.remove();
  });
  return soon;
}

function BooksPost({ day, palette: base }: { day: number; palette: Palette }) {
  const palette = usePictured(base, 'library');
  useBooks();
  const fasilas = useSyncExternalStore(subscribeFasilas, readFasilas, serverFasilas);
  const shelf = [...BOOKS.filter(book => isReaderBook(book.id) && bookState(book.id) === 'on'), TUHFA];
  const { across } = useShelfRow();
  const picks = feedBooks(shelf, id => id in fasilas, day, across);
  return (
    <PostGround gap={HEAD_GAP} palette={palette}>
      <PostHead Icon={LibraryBig} art="library" title="من المكتبة" palette={palette} open={{ onPress: () => goTo('/books'), label: 'افتح المكتبة' }} />
      <View style={{ flexDirection: 'row', gap: SHELF_GAP }}>
        {picks.map(book => {
          if (book.id === TUHFA.id) return <Shelf key={book.id} palette={palette} label={TUHFA.title} onPress={() => goTo('/tuhfa')} leather="tajwid" cover={BOOK_COVERS.tuhfa} by={TUHFA.by} />;
          const mark = 'kind' in book && isReaderBook(book.id) ? fasilas[book.id] : undefined;
          return 'builtIn' in book ? <BookCard key={book.id} book={book} palette={palette} editing={false}
            fasila={mark && isReaderBook(book.id) ? pageName(book.id, mark.part, mark.page) : null} /> : null;
        })}
      </View>
    </PostGround>
  );
}

const ScenePost = memo(function ScenePost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'scenes');
  const width = usePageWidth();
  if (!SCENES_NEWEST_FIRST.includes(id)) return null;
  const { title, sources, share } = listedScene(id);
  const show = () => openScene(id);
  return (
    <Post palette={palette} bleed name={title} share={share?.(palette) ?? false} source={sources}>
      <View style={{ paddingBottom: 12 }}><ScenePicture id={id} palette={palette} width={width} onPress={show} /></View>
    </Post>
  );
});

function SiraPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'stories');
  const { plays, way } = useHadithPlays();
  const story = allStories().find(each => each.slug === id);
  if (!story?.reports[0]) return null;
  const report = story.reports[0];
  const drawn = drawnReport(report);
  const first = () => continueAfter('sira', id);
  return (
    <Post palette={palette} way={drawn ? way : undefined} head={<PostHead Icon={FEATURE_ICON.stories} art="stories" picture={isPictured(story.chapter) ? <ChapterAvatar chapter={story.chapter} size={HEAD_CIRCLE} /> : undefined} title={story.name} sub={storyYears(story)} open={opensNamed(() => { first(); openStory(story.slug); }, story.name)} palette={palette} />}
      opens={{ label: `افتح ${story.name}`, way: storyWay(story.slug), first }}
      share={drawn ? <StoryShare story={story} report={report} palette={palette} /> : undefined}
      source={reportSource(report, drawn)}>
      {openIt => (plays && drawn
        ? <HadithPlays told={report} title={story.name} source={report.cite} onWatch={() => watchStory(story.slug)} palette={palette} />
        : way && drawn
          ? <FilmPlace palette={palette}><SiraBody story={story} palette={palette} hero={false} onOpen={openIt} /></FilmPlace>
          : <SiraBody story={story} palette={palette} onOpen={openIt} />)}
    </Post>
  );
}

function SiraBody({ story, ayat, palette, inset = 14, hero = true, onOpen }: { story: AppStory; ayat?: AppStoryAyat; palette: Palette; inset?: number; hero?: boolean; onOpen?: () => void }) {
  const { reports, ranges } = storyPassage(story, ayat);
  if (!reports.length) return null;
  return (
    <>
      {hero && <StoryHero slug={story.slug} palette={palette} />}
      <View style={{ paddingHorizontal: inset, paddingVertical: 12, gap: 12 }}>
        {reports.map((report, index) => {
          const key = `${report.url} ${index}`;
          const words = drawnReport(report) ? <ReportScene key={key} report={report} palette={palette} selectable={!onOpen} /> : <Report key={key} report={report} palette={palette} plain selectable={!onOpen} />;
          return onOpen ? <OpenPart key={key} onPress={onOpen} hint={`يفتح ${story.name}`}>{words}</OpenPart> : words;
        })}
        {ranges.map(range => <StoryAyat key={`${range.kind} ${range.from} ${range.to} ${range.label}`} ayat={range} palette={palette} folded />)}
      </View>
    </>
  );
}

const feedForty = once(() => fortyCollection().entries.filter(fromSahihayn));

function RajabPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'tafsir');
  const picked = useMemo(() => rajabFeed().passage(id), [id]);
  if (!picked) return null;
  const entry = fortyEntry(picked.n);
  if (!entry) return null;
  const open = () => goTo({ pathname: '/hadith-forty', params: { n: String(entry.n) } });
  return (
    <Post palette={palette} press={{ onPress: open, hint: `يفتح ${entry.heading}` }} head={<PostHead Icon={FEATURE_ICON.tafsir} art="tafsir" title="من شرح ابن رجب" sub={entry.heading} open={fortyTopic()} palette={palette} />}
      open={<OpenButton label={`افتح ${entry.heading}`} onPress={open} palette={palette} />}
      source={sourcesOf([{ book: fortyCollection().books.ibnrajab.title, author: 'ابن رجب' }])}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <IbnRajab chapter={picked} only={picked.paragraphs} palette={palette} />
      </View>
    </Post>
  );
}

function HadithPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'hadith');
  const entry = feedForty().find(each => String(each.n) === id);
  if (!entry) return null;
  const open = () => goTo({ pathname: '/hadith-forty', params: { n: String(entry.n) } });
  return (
    <Post palette={palette} press={{ onPress: open, hint: 'يفتح الحديث' }} head={<PostHead Icon={FEATURE_ICON.hadith} art="hadith" title={`من ${compilerOf(entry).title}`} sub={entry.heading} open={fortyTopic()} palette={palette} />}
      open={<OpenButton label={`افتح ${entry.heading}`} onPress={open} palette={palette} />}
      source={sourcesOf([compiledSource(entry)])}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <Text style={{ color: palette.ink, fontSize: 19, lineHeight: 36, textAlign: 'right' }}>{entry.text}</Text>
        <CopyWords>{entry.text}</CopyWords>
      </View>
    </Post>
  );
}

const sahihNumbers = (slug: SahihSlug) => sahihIndex(slug).kitabs.flatMap(kitab => (kitab.from ? Array.from({ length: kitab.to - kitab.from + 1 }, (_, i) => String(kitab.from + i)) : []));

type HadithId = { book: SahihSlug; n: number };
type HadithHead = { art: 'hadith' | 'kahf'; title: string; sub: string; opens: 'kitab' | 'hadith' };
const hadithId = ({ book, n }: HadithId) => `${book}:${n}`;
const numberGroups = (slug: SahihSlug, spans: readonly { from: number; to: number }[]) => {
  const numbers = bookDirectory().indexes[slug].numbers.map(([first]) => first);
  return spans.map(({ from, to }) => numbers.filter(n => from && n >= from && n <= to)).filter(part => part.length);
};
const inKitabs: Partial<Record<SahihSlug, number[][]>> = {};
const kitabNumbers = (slug: SahihSlug) => (inKitabs[slug] ??= numberGroups(slug, sahihIndex(slug).kitabs));

function sahihTurn(slug: SahihSlug, seen: Seen, day: number, visit: number, without?: number): string[] {
  const kitabs = kitabNumbers(slug).filter(([first]) => kitabOf(sahihIndex(slug), first)?.n !== without);
  return partsInTurn(kitabs, n => hadithId({ book: slug, n }), seen, { mix: day, since: visit }).map(String);
}

function virtueNow(seen: Seen, since: number): HadithId | undefined {
  const { book, kitab } = QURAN_VIRTUES;
  const babs = sahihIndex(book).kitabs.find(each => each.n === kitab)?.babs ?? [];
  const list = partsInTurn(numberGroups(book, babs).map(part => part.map(n => ({ book, n }))), hadithId, seen, { since });
  return freshPicks(at => list[at], hadithId, seen, 1, { tries: list.length, since })[0];
}

function virtueHead({ book, n }: HadithId, kahf: boolean): HadithHead {
  if (kahf) return { art: 'kahf', title: 'فضل سورة الكهف', sub: 'حديث يوم الجمعة', opens: 'hadith' };
  return { art: n === QURAN_VIRTUES.kahf ? 'kahf' : 'hadith', title: 'فضائل القرآن', sub: placeOf(sahihIndex(book), n)?.bab?.title.replace(/[،:]\s*$/, '') ?? '', opens: 'kitab' };
}

function SahihPost({ slug, id, head, palette: base }: { slug: SahihSlug; id: string; head?: HadithHead; palette: Palette }) {
  const palette = usePictured(base, head?.art ?? 'hadith');
  const book = sahihIndex(slug);
  const hadith = useLinkedHadith(slug, Number(id));
  const place = placeOf(book, Number(id));
  if (!hadith || !place) return null;
  const open = () => openSahih(slug, Number(id));
  const where = `${place.kitab.title}${place.bab?.title ? ` › ${place.bab.title}` : ''}${book.headingsBy === 'nawawi' && place.bab?.title ? ' (تبويب النووي)' : ''}`;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.hadith} art={head?.art ?? 'hadith'} title={head?.title ?? `من ${book.title}`} sub={head?.sub ?? where} open={head ? opensNamed(head.opens === 'kitab' ? () => openKitab(slug, place.kitab.n) : open, head.title, head.sub) : topic({ pathname: '/hadith-book', params: { book: slug } }, `افتح ${book.title}`)} palette={palette} />}
      open={<OpenButton label={`افتح ${book.title} ${num(Number(id))}`} onPress={open} palette={palette} />}
      actions={head?.art === 'kahf' && <Action Icon={FEATURE_ICON.mushaf} name="سورة الكهف" label="اقرأ سورة الكهف" onPress={() => openMushaf(KAHF_START)} palette={palette} />}
      source={sourcesOf([{ book: book.title, author: slug === 'bukhari' ? 'البخاري' : 'مسلم' }])}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
        <SahihHadithView book={book} hadith={hadith} palette={palette} onOpen={open} hint={`يفتح ${book.title} ${num(Number(id))}`} />
      </View>
    </Post>
  );
}

const CONTINUE_LINES = 3;

export function ContinueHadithPost({ slug, n, palette: base }: { slug: SahihSlug; n: number; palette: Palette }) {
  const palette = usePictured(base, 'hadith');
  const book = sahihIndex(slug);
  const hadith = useLinkedHadith(slug, n);
  const name = `${book.title} ${num(n)}`;
  const place = placeOf(book, n);
  const kitab = place?.kitab.title;
  const way = place?.bab ? babWay(slug, place.kitab.n, place.kitab.babs.indexOf(place.bab), n) : sahihWay(slug, n);
  const open = () => openWay(way);
  const head = <PostHead Icon={FEATURE_ICON.hadith} art="hadith" title="تابع من حيث وقفت" sub={kitab ? `${name}، ${kitab}` : name} open={{ onPress: open, label: `تابع من حيث وقفت، ${name}` }} palette={palette} />;
  const menu: CardMenu = { kind: slug, item: String(n), interest: interestOf(slug)?.id ?? '', savedOnly: true };
  return (
    <CardMenuContext.Provider value={menu}>
      <Post palette={palette} head={head} picture={hadith ? { head: <PostHead Icon={FEATURE_ICON.hadith} title={name} sub={kitab} palette={palette} />, body: <View style={{ padding: 16 }}><SahihHadithView book={book} hadith={hadith} palette={palette} /></View> } : undefined}
        opens={{ label: `افتح ${name}`, way, hint: `يفتح ${name}` }}
        source={sourcesOf([{ book: book.title, author: slug === 'bukhari' ? 'البخاري' : 'مسلم' }])}>
        <View style={{ paddingHorizontal: 16, paddingVertical: 12 }}>
          {hadith ? <Preserved passage={openingWords(slug, hadith)} quran={palette.quote} lines={CONTINUE_LINES} selectable={false} style={{ color: palette.ink, fontSize: 18, lineHeight: 18 * 1.7, textAlign: 'right' }} /> : null}
        </View>
      </Post>
    </CardMenuContext.Provider>
  );
}

const RECORDED_LINES = 7;
const RECORDED_LINE = 32;

function RecordedPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'chain');
  const entry = feedForty().find(each => String(each.n) === id);
  if (!entry) return null;
  const open = () => goTo({ pathname: '/hadith-forty', params: { n: String(entry.n) } });
  const size = { color: palette.ink, fontSize: 17, lineHeight: RECORDED_LINE, textAlign: 'right' as const };
  return (
    <Post palette={palette} press={{ onPress: open, hint: `يفتح ${entry.heading}` }} head={<PostHead Icon={FEATURE_ICON.chain} art="chain" title="تخريج الحديث" sub={`${entry.heading} من ${compilerOf(entry).title}`} open={opensNamed(open, 'تخريج الحديث', entry.heading)} palette={palette} />}
      open={<OpenButton label={`افتح ${entry.heading}`} onPress={open} palette={palette} />}
      source={sourcesOf(uniqueSources(entry.records.map(recordSource)))}>
      <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 14 }}>
        {bookRecords(entry).map(({ book, records: [first] }) => (
          <View key={book} style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 17, fontWeight: '700', textAlign: 'right' }}>{recordName({ book, number: first.number }, num)}</Text>
            <FadeCut lines={RECORDED_LINES} lineHeight={RECORDED_LINE} palette={palette}><RecordText record={first} palette={palette} size={size} /></FadeCut>
          </View>
        ))}
      </View>
    </Post>
  );
}

const TERM_LINES = 5;
const TERM_SIZE = 18;

function TermPost({ id, day, palette: base }: { id: string; day: number; palette: Palette }) {
  const palette = usePictured(base, 'balagha');
  const term = balaghaTerms().find(each => each.name === id);
  const examples = useMemo(() => (term ? balaghaExamples(term) : []), [term]);
  if (!term) return null;
  const name = plainName(term.name);
  const quote = term.quotes[0];
  const example = examples[day % Math.max(examples.length, 1)];
  const open = () => goTo({ pathname: '/term', params: { name: term.name } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.balagha} art="balagha" title="من مصطلحات البلاغة" sub={quote.book === 'itqan' ? 'الإتقان للسيوطي' : 'تلخيص المفتاح للقزويني'} open={topic('/terms', 'افتح مصطلحات البلاغة')} palette={palette} />}
      open={<OpenButton label={`${name}: تعريفه وأمثلته`} onPress={open} palette={palette} />}
      source={sourcesOf([termSource(quote)])}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 12, gap: 6 }}>
        <OpenPart onPress={open} hint={`${name}: تعريفه وأمثلته`} style={{ gap: 6 }}>
          <Text style={{ color: palette.ink, fontSize: 24, textAlign: 'right' }}>{name}</Text>
          <Said palette={palette}><FadeCut lines={TERM_LINES} lineHeight={bookLine(TERM_SIZE)} palette={palette}><BookWords passage={termPassage(quote)} palette={palette} size={TERM_SIZE} selectable={false} /></FadeCut></Said>
        </OpenPart>
        {example && <ExampleView example={example} size={TERM_SIZE} onOpen={{ onPress: open, hint: `${name}: تعريفه وأمثلته` }} palette={palette} />}
      </View>
    </Post>
  );
}

function GharibPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'words');
  const place = gharibPlace(Number(id));
  if (!place) return null;
  const { surah, page, id: shamelaId, ayah, from, to } = place;
  const key = `${surah}:${ayah}`;
  const words = ayahMushafWords(key);
  const lemmas = from === to ? lemmasAtMushafWord(wordCounts, key, from) : [];
  const open = () => (lemmas.length ? goTo({ pathname: '/word', params: { ids: lemmas.join(',') } }) : openAyahPage(key));
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.words} art="words" title="من غريب القرآن" open={topic('/words', 'افتح غريب القرآن')} palette={palette} />} place={placesOf([key])}
      open={<OpenButton label={lemmas.length ? 'افتح صفحة الكلمة' : 'افتح صفحة الآية'} onPress={open} palette={palette} />}
      source={gharibSource({ page, id: shamelaId })}>
      <AyahPlace keys={[key]} palette={palette} />
      <OpenPart onPress={open} hint={lemmas.length ? 'يفتح صفحة الكلمة' : 'يفتح صفحة الآية'} style={{ paddingHorizontal: 14, paddingVertical: 12, gap: 8 }}>
        <LitAyat ayat={[{ key, words, lit: place.lit(ayah), number: ayah }]} menu={key} palette={palette} />
        <View style={{ height: 1, backgroundColor: palette.rule, opacity: 0.6 }} />
        <View>
          <Preserved passage={gharibWordsAt(Number(id))} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
        </View>
      </OpenPart>
    </Post>
  );
}

const spanOf = (at: number[]): [number, number] => [Math.min(...at), Math.max(...at)];

function LexiconPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'lexicon');
  const [surah, ayah, word] = id.split(':').map(Number);
  const key = `${surah}:${ayah}`;
  const text = wordCounts.ayat[surah - 1]?.[ayah - 1]?.split(' ')[word];
  const found = text ? lexiconEntryOf(text) : null;
  if (!found) return null;
  const read = () => goTo({ pathname: '/lexicon-entry', params: { at: String(found.at) } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.lexicon} art="lexicon" title="من المعجم" open={topic('/lexicon', 'افتح المعجم')} palette={palette} />} place={placesOf([key])}
      open={<OpenButton label="افتح المادة" onPress={read} palette={palette} />} source={mukhtarSource(found)}>
      <AyahPlace keys={[key]} palette={palette} />
      <OpenPart onPress={read} hint="يفتح المادة" style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
        <LitAyat ayat={[{ key, words: ayahMushafWords(key), lit: [spanOf(mushafWords(key, word))], number: ayah }]} menu={key} palette={palette} />
      </OpenPart>
      <View style={{ height: 1, marginHorizontal: 14, backgroundColor: palette.rule, opacity: 0.6 }} />
      <OpenPart onPress={read} hint="يفتح المادة" style={{ paddingHorizontal: 14, paddingVertical: 12 }}>
        <RootLetters heading={mukhtarHeading(found.at)} palette={palette} />
        <QuoteBar palette={palette}>
          <Preserved passage={found.passage} quran={palette.quote} selectable={false} style={{ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right', writingDirection: 'rtl' }} />
        </QuoteBar>
      </OpenPart>
    </Post>
  );
}

function TuhfaPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'tuhfa');
  const passage = tuhfaPassage(id);
  if (!passage) return null;
  const first = passage.verses[0].number;
  const read = () => goTo({ pathname: '/tuhfa', params: { verse: String(first) } });
  return (
    <Post palette={palette} press={{ onPress: read, hint: 'يفتح المنظومة' }} head={<PostHead Icon={FEATURE_ICON.tuhfa} art="tuhfa" title="من تحفة الأطفال" sub={passage.chapter} open={topic('/tuhfa', 'افتح تحفة الأطفال')} palette={palette} />}
      open={<OpenButton label="افتح المنظومة" onPress={read} palette={palette} />}
      source={sourcesOf([{ book: TUHFA.title, author: TUHFA.by, at: passage.verses.length > 1 ? `الأبيات ${num(first)}–${num(passage.verses.at(-1)!.number)}` : `البيت ${num(first)}` }])}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 8 }}>
        <TuhfaVerses verses={passage.verses} palette={palette} />
        {passage.letters && <>
          <View style={{ height: 1, backgroundColor: palette.rule, opacity: 0.6, marginVertical: 10 }} />
          <Text accessibilityLabel={`حروف الحكم: ${[...passage.letters].join('، ')}`} style={{ color: palette.ink, fontSize: 20, letterSpacing: 6, textAlign: 'right' }}>{[...passage.letters].join(' ')}</Text>
        </>}
      </View>
    </Post>
  );
}

const moments = () => BATTLES.flatMap(battle => battle.moments.map((moment, i) => ({ battle, moment, n: i + 1 })));
const momentId = (item: ReturnType<typeof moments>[number]) => momentItem(item.battle.slug, item.n);

function MomentPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'battles');
  const item = moments().find(each => momentId(each) === id);
  if (!item) return null;
  const { battle, moment, n } = item;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.battles} art="battles" title={`من ${battle.name}`} open={{ onPress: () => openBattle(battle.slug), label: `افتح ${battle.name}` }} palette={palette} />}
      opens={{ label: 'افتح الرواية', way: battleReportWay(battle.slug, n), first: () => continueAfter('moment', id) }}
      source={sourcesOf([citeSource({ text: '', cite: moment.cite, url: moment.url })])}>
      {openIt => <>
        <OpenPart onPress={openIt} hint="يفتح الرواية">
          <FactCells palette={palette} top={false}
            cells={[...yearCell(battle.year ? [`${num(battle.year.value)} للهجرة`] : []), ...placeCell(battleOf(battle.slug)?.place?.name)]} />
        </OpenPart>
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, gap: 12 }}>
          <OpenPart onPress={openIt} hint="يفتح الرواية" style={{ gap: 12 }}><MomentWords moment={moment} palette={palette} people={false} selectable={false} /></OpenPart>
          {moment.people.length ? <People people={moment.people} palette={palette} /> : null}
        </View>
      </>}
    </Post>
  );
}

function MomentWords({ moment, palette, people = true, selectable = true }: { moment: AppMomentBattle['moments'][number]; palette: Palette; people?: boolean; selectable?: boolean }) {
  const told = momentWords(moment);
  const body = { color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const };
  return <>
    {told.isnad ? <IsnadText isnad={told.isnad} palette={palette} selectable={selectable} /> : null}
    {'whole' in told ? <Preserved inline passage={told.whole} quran={palette.quote} selectable={selectable} style={body} /> : <>
      <Preserved inline passage={told.lead} quran={palette.quote} selectable={selectable} style={body} />
      <QuoteBar tone={palette.amber} palette={palette}>
        <Text style={{ color: palette.ink, fontSize: 18, lineHeight: 18 * 1.7, textAlign: 'right' }}>«<Preserved inline passage={told.saying} quran={palette.quote} selectable={false} />»{told.mark ? <Preserved inline passage={told.mark} quran={palette.quote} selectable={false} /> : null}</Text>
      </QuoteBar>
      {told.rest ? <Preserved inline passage={told.rest} quran={palette.quote} selectable={selectable} style={body} /> : null}
    </>}
    <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{moment.grading}</Text>
    {people && moment.people.length ? <People people={moment.people} palette={palette} /> : null}
  </>;
}

const noteLists: Partial<Record<AyahNote, string[]>> = {};
const noteList = (kind: AyahNote) => (noteLists[kind] ??= kind === 'tafsir' ? singleAyahPassages() : kind === 'balagha' ? itqanAyat()
  : kind === 'qiraat' ? qiraatAyat() : allAyat(surahCounts.map(surah => surah.numberOfAyat)));
const NOTE_HEADS: Record<AyahNote, { Icon: IconType; title: string; open: string }> = {
  tafsir: { Icon: FEATURE_ICON.tafsir, title: 'من تفسير السعدي', open: 'التفسير كاملًا' },
  balagha: { Icon: FEATURE_ICON.balagha, title: 'من البلاغة', open: 'البلاغة كاملة' },
  irab: { Icon: FEATURE_ICON.irab, title: 'من الإعراب', open: 'إعراب الآية' },
  qiraat: { Icon: FEATURE_ICON.qiraat, title: 'من القراءات', open: 'القراءات كاملة' },
};
const NOTE_TOPICS: Record<AyahNote, { onPress: () => void; label: string }> = {
  tafsir: topic({ pathname: '/book', params: { id: 'sadi' } }, 'افتح تفسير السعدي'),
  balagha: topic('/terms', 'افتح مصطلحات البلاغة'),
  irab: topic('/books', 'افتح المكتبة'),
  qiraat: topic('/qiraat', 'افتح القراءات'),
};

const openNote: Record<AyahNote, (key: string, word?: number) => void> = {
  tafsir: key => openBookAt('sadi', key),
  balagha: key => openAyahPart(key, 'balagha'),
  irab: (key, word) => openAyahPart(key, 'irab', { word }),
  qiraat: key => goTo({ pathname: '/qiraat', params: { ayah: key } }),
};

const noteBookOn = (kind: AyahNote) => (kind === 'tafsir' ? bookState('sadi') === 'on' : kind === 'irab' ? bookState('irab-words') === 'on' : true);

const AyahNotePost = memo(function AyahNotePost({ kind, id, day, word: kept, palette: base }: { kind: AyahNote; id: string; day: number; word?: number; palette: Palette }) {
  const palette = usePictured(base, kind);
  useBooks();
  const on = noteBookOn(kind);
  const note = useMemo(() => noteBody(kind, id, day, kind === 'irab' ? ayahMushafWords(id) : []), [kind, id, day]);
  if (!note || !on) return null;
  const number = Number(note.key.split(':')[1]);
  const head = NOTE_HEADS[kind];
  const word = 'word' in note ? (kept ?? note.word) : undefined;
  const show = () => openNote[kind](note.key, word);
  const tafsir = kind === 'tafsir' ? tafsirSadiOf(note.key) : null;
  return (
    <Post palette={palette} head={<PostHead Icon={head.Icon} art={kind} title={head.title} open={NOTE_TOPICS[kind]} palette={palette} />} place={placesOf([note.key])}
        open={<OpenButton label={`افتح ${head.open}`} onPress={show} palette={palette} />}
        source={tafsir ? tafsirSources(tafsir) : kind === 'balagha' ? undefined : sourcesOf(note.sources)}
        saves={word === undefined ? undefined : { kind: 'irab-word', item: `${note.key}:${word}` }}>
        <AyahPlace keys={[note.key]} palette={palette} />
        {'readings' in note ? <View style={{ paddingVertical: 10 }}><QiraatPlace ayah={note.key} named={false} bare palette={palette} onOpen={show} hint={`يفتح ${head.open}`} /></View>
          : kind === 'balagha' ? <View style={{ paddingHorizontal: 14 }}><BalaghaBody inline both={false} ayah={note.key} palette={palette} /></View>
          : <View style={{ paddingVertical: 10, paddingHorizontal: 14, gap: 10 }}>
          {word !== undefined ? <IrabBody inline target={{ key: note.key, word }} palette={palette} />
            : tafsir ? <>
              {!sadiQuotesWhole(note.key, ayahMushafWords(note.key)) && (
                <OpenPart onPress={show} hint={`يفتح ${head.open}`} style={{ borderBottomWidth: 1, borderBottomColor: palette.rule, paddingBottom: 10 }}>
                  <LitAyat ayat={[{ key: note.key, words: ayahMushafWords(note.key), lit: [], number }]} menu={note.key} palette={palette} />
                </OpenPart>
              )}
              <OpenPart onPress={show} hint={`يفتح ${head.open}`}><TafsirPassage inline ayah={note.key} palette={palette} selectable={false} /></OpenPart>
            </> : null}
        </View>}
    </Post>
  );
});

let virtues: { person: ReturnType<typeof allPeople>[number]; index: number }[] | undefined;
const virtueList = () => (virtues ??= allVirtues(allPeople()));
const virtueOf = (id: string) => virtueList().find(each => virtueItem(each.person.slug, each.index) === id);
const nameLists: Partial<Record<'laqab' | 'kunya', NameFact[]>> = {};
const nameList = (kind: 'laqab' | 'kunya') => (nameLists[kind] ??= kind === 'laqab' ? laqabFacts(allPeople()) : kunyaFacts(allPeople()));
const nameId = (each: NameFact) => nameItem(each.person.slug, each.name);

function HadithTermPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'mustalah');
  const term = termNamed(id);
  if (!term) return null;
  const names = termsSharingVerses(term).map(each => each.name).join(' و');
  return (
    <Post palette={palette} press={{ onPress: () => goTo({ pathname: '/hadith-terms', params: { term: term.name } }), hint: `يفتح ${term.name}` }} head={<PostHead Icon={FEATURE_ICON.mustalah} art="mustalah" title="من مصطلح الحديث" sub={names} open={topic('/hadith-terms', 'افتح مصطلحات الحديث')} palette={palette} />}
      open={<OpenButton label={`افتح ${term.name}`} onPress={() => goTo({ pathname: '/hadith-terms', params: { term: term.name } })} palette={palette} />}
      source={bayquniyyaSource(term.verses)}>
      <TermVerses term={term} palette={palette} selectable={false} />
    </Post>
  );
}

const openDhikrCard = (item: Dhikr) => openDhikr(occasionToSay(item.occasions, adhkarNow()), item.id);

const DHIKR_PAD = { paddingHorizontal: 18, paddingVertical: 14, gap: 14 };

function DhikrPost({ id, palette: base }: { id: string; palette: Palette }) {
  const palette = usePictured(base, 'adhkar');
  const now = useMinute();
  const { counts, tap, reset } = useDhikrCounter();
  const item = ADHKAR.find(each => each.id === id);
  if (!item) return null;
  const occasion = occasionToSay(item.occasions, adhkarNow(now));
  const key = saidKey(occasion, item.id);
  const count = saidCount(counts, key);
  const lit = !count || saidDone(counts, key) ? undefined : stepAt(item, count)?.step.quote;
  const often = item.repeat ? `، ${counted(item.repeat.count, ['مرة', 'مرتين', 'مرات'])}` : '';
  const open = () => openDhikr(occasion, item.id);
  const head = <PostHead Icon={FEATURE_ICON.adhkar} art="adhkar" title="من الأذكار" sub={`${adhkarTimes(item)}${often}`} open={{ onPress: () => openUtility('adhkar'), label: 'افتح الأذكار' }} palette={palette} />;
  return (
    <Post palette={palette} head={head} picture={{ head, body: <View style={DHIKR_PAD}><DhikrBody item={item} palette={palette} /></View> }}
      foot={isCounted(occasion) && <DhikrCounterRow item={item} occasion={occasion} count={count} onTap={() => tap(occasion, item)} palette={palette} />}
      last={count > 0 && <Action Icon={RotateCcw} name="من جديد" label="من جديد" onPress={() => reset(occasion, item)} palette={palette} />}
      open={<OpenButton label="افتح الذكر في الأذكار" onPress={open} palette={palette} />}
      source={[adhkarSource(item)]}>
      <OpenPart onPress={open} hint="يفتح الذكر في الأذكار" style={DHIKR_PAD}><DhikrBody item={item} lit={lit} onTap={open} palette={palette} /></OpenPart>
    </Post>
  );
}

const NOTE_OF: Record<string, AyahNote> = { 'note-tafsir': 'tafsir', 'note-qiraat': 'qiraat', 'note-irab': 'irab', 'note-balagha': 'balagha' };
const itemLists: Partial<Record<ListKind, readonly string[]>> = {};
const LIST_OF: Record<ListKind, () => readonly string[]> = {
  'note-tafsir': () => noteList('tafsir'), 'note-qiraat': () => noteList('qiraat'), 'note-irab': () => noteList('irab'), 'note-balagha': () => noteList('balagha'),
  term: () => balaghaTerms().map(term => term.name),
  scene: () => [],
  mashahid: () => allScenes().map(scene => scene.id),
  hadith: () => feedForty().map(entry => String(entry.n)),
  bukhari: () => sahihNumbers('bukhari'),
  muslim: () => sahihNumbers('muslim'),
  rajab: () => rajabFeed().ids(),
  recorded: () => feedForty().map(entry => String(entry.n)),
  isnad: () => [],
  prophets: () => toldSlugs().map(slug => storyItem(slug, 0)),
  sira: () => allStories().filter(story => story.reports[0]).map(story => story.slug),
  moment: () => moments().map(momentId),
  tarajim: () => virtueList().filter(each => each.index === 0).map(each => virtueItem(each.person.slug, each.index)),
  tie: tiePairs,
  laqab: () => nameList('laqab').map(nameId),
  kunya: () => nameList('kunya').map(nameId),
  life: lifePeople,
  nasab: () => [],
  ties: () => tiesPeople(allPeople(), tiesGraph()),
  battle: () => battleItems(BATTLES),
  'battle-year': () => battleYearItems(BATTLES),
  'battle-armies': () => armiesItems(BATTLES),
  'hadith-scene': () => [...new Set(sceneItems(hadithUnits()).map(wholeReport))],
  opening: () => openingItems(openingList()),
  oath: () => oathItems(oathList()),
  event: () => [],
  'surah-aim': aimItems,
  'surah-link': linkItems,
  'surah-topics': () => topicSurahs().filter(surah => (surahTopicsOf(Number(surah))?.sections.length ?? 0) > 1),
  group: () => groupItems(tiesGraph(), groupList(), allPeople()),
  lives: () => quizPool('pairs').lives,
  meet: () => quizPool('pairs').meet,
  ring: () => ringList_().map(ring => ring.id),
  gharib: () => quizPool('feed').gharib,
  lexicon: () => quizPool('feed').lexicon,
  tuhfa: () => TUHFA_PASSAGES.map(passage => passage.id),
  adhkar: () => ADHKAR.map(item => item.id),
  'hadith-term': () => FEED_TERMS.map(term => term.name),
};
const itemsOf = (kind: ListKind) => (itemLists[kind] ??= LIST_OF[kind]());

const DRAWS_ANY: Partial<Record<ListKind, (item: string) => boolean>> = {
  lives: item => knownPair(item.split(',')),
  gharib: item => !!gharibPlace(Number(item)),
};

export const savable = (kind: SaveKind, item: string) =>
  isPageKind(kind) || (DRAWS_ANY[kind]?.(item) ?? itemsOf(kind).includes(savedItem(kind, item)));

export const homeGate = gate();

const drawable = (interest: Interest): Interest => {
  const { cards, quizzes, ...rest } = forPhone(interest);
  return { ...rest, cards: cards.filter(kind => { const note = NOTE_OF[kind]; return !note || noteBookOn(note); }), quizzes: quizzes.filter(quizBookOn) };
};

let warmed = false;
function warmFeed(day: number, scopeOf: (kind: QuizTopic) => Memorized | null) {
  if (warmed) return;
  warmed = true;
  const steps: (() => unknown)[] = [
    ...LIST_KINDS.map(kind => () => itemsOf(kind)),
    ...FEED_QUIZ_KINDS.filter(kind => kind !== OPENINGS && nowQuiz(kind)).map(kind => () => {
      const book = QUIZ_BOOKS[kind];
      if (!book || bookState(book) === 'on') feedRun(kind, feedQuizSeed(day, 0), scopeOf(kind));
    }),
    () => orderSurahList(),
    ...narrowedInterests(pickedItems.read()).map(drawable).flatMap(interest => Array.from({ length: FIRST_CARDS }, (_, round) => () => {
      for (const slot of feedRounds([interest], FIRST_CARDS, { day, shown: readShown() })[round]) {
        if (slot.quiz && slot.kind !== OPENINGS) feedRun(slot.kind as QuizTopic, feedQuizSeed(day, round), scopeOf(slot.kind as QuizTopic));
      }
    })),
  ];
  runWhenIdle(steps, WARM_AFTER, 'home: warm a card kind', homeGate, WARM_AFTER);
}
const WARM_AFTER = 1500;

function ContentPost({ kind, item, day, palette }: { kind: ListKind; item: string; day: number; palette: Palette }) {
  if (kind in NOTE_OF) return <AyahNotePost kind={NOTE_OF[kind]} id={item} day={day} palette={palette} />;
  switch (kind) {
    case 'term': return <TermPost id={item} day={day} palette={palette} />;
    case 'mashahid': return <ScenePost id={item} palette={palette} />;
    case 'hadith': return <HadithPost id={item} palette={palette} />;
    case 'rajab': return <RajabPost id={item} palette={palette} />;
    case 'bukhari': case 'muslim': return <SahihPost slug={kind} id={item} palette={palette} />;
    case 'recorded': return <RecordedPost id={item} palette={palette} />;
    case 'prophets': { const at = item.lastIndexOf('-'); return <StoryPost slug={item.slice(0, at)} palette={palette} />; }
    case 'sira': return <SiraPost id={item} palette={palette} />;
    case 'moment': return <MomentPost id={item} palette={palette} />;
    case 'tarajim': return <TarajimPost id={item} palette={palette} />;
    case 'tie': return <TiePost id={item} palette={palette} />;
    case 'laqab': return <NamePost kind="laqab" id={item} palette={palette} />;
    case 'kunya': return <NamePost kind="kunya" id={item} palette={palette} />;
    case 'life': return <LifePost slug={item} palette={palette} />;
    case 'nasab': return <NasabPost slug={item} palette={palette} />;
    case 'ties': return <TiesPost slug={item} palette={palette} />;
    case 'battle': return <BattlePost slug={item} palette={palette} />;
    case 'battle-year': return <BattleYearPost id={item} palette={palette} />;
    case 'battle-armies': return <ArmiesPost id={item} palette={palette} />;
    case 'hadith-scene': return <HadithScenePost id={item} palette={palette} />;
    case 'opening': return <OpeningCardPost id={item} palette={palette} />;
    case 'oath': return <OathPost id={item} palette={palette} />;
    case 'surah-aim': return <SurahAimPost id={item} palette={palette} />;
    case 'surah-link': return <SurahLinkPost id={item} palette={palette} />;
    case 'group': return <GroupPost id={item} palette={palette} />;
    case 'lives': return <LivesPost id={item} palette={palette} />;
    case 'meet': return <MeetPost id={item} palette={palette} />;
    case 'ring': return <RingPost id={item} palette={palette} />;
    case 'gharib': return <GharibPost id={item} palette={palette} />;
    case 'lexicon': return <LexiconPost id={item} palette={palette} />;
    case 'tuhfa': return <TuhfaPost id={item} palette={palette} />;
    case 'hadith-term': return <HadithTermPost id={item} palette={palette} />;
    case 'adhkar': return <DhikrPost id={item} palette={palette} />;
    case 'surah-topics': return <SurahTopicsPost id={item} palette={palette} />;
    default: return null;
  }
}

function SavedPersonPost({ slug, save, palette: base }: { slug: string; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'people');
  const person = findPerson(slug);
  if (!person) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.person} art="people" title="من التراجم" sub={sentenceName(person)} open={topic('/tarajim', 'افتح التراجم')} palette={palette} />}
      opens={{ label: `افتح ترجمة ${ofName(person)}`, way: personWay(slug) }} actions={save}>
      {openIt => <PersonHero person={person} palette={palette} onOpen={openIt} headed />}
    </Post>
  );
}

function SavedMukhtarPost({ at, save, palette: base }: { at: number; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'lexicon');
  if (at >= mukhtarSize()) return null;
  return (
    <Post palette={palette} press={{ onPress: () => goTo({ pathname: '/lexicon-entry', params: { at: String(at) } }), hint: 'يفتح المادة' }} head={<PostHead Icon={FEATURE_ICON.lexicon} art="lexicon" title="من المعجم" sub={MUKHTAR_BOOK} open={topic('/lexicon', 'افتح المعجم')} palette={palette} />}
      open={<OpenButton label="افتح المادة" onPress={() => goTo({ pathname: '/lexicon-entry', params: { at: String(at) } })} palette={palette} />} actions={save} share={false}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}><MukhtarCard found={mukhtarEntry(at)} palette={palette} selectable={false} /></View>
    </Post>
  );
}

function SavedMaqayisPost({ at, save, palette: base }: { at: number; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'lexicon');
  const maqayis = useMaqayisEntry(at);
  if (!maqayis) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.lexicon} art="lexicon" title="من المعجم" sub={MAQAYIS_BOOK} open={topic('/lexicon', 'افتح المعجم')} palette={palette} />} actions={save} share={false}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}><MaqayisCard found={maqayis} palette={palette} /></View>
    </Post>
  );
}

function SavedReportPost({ item, save, palette: base }: { item: string; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'stories');
  const found = storyReportAt(allStories(), item);
  if (!found) return null;
  const { story, report } = found;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.stories} art="stories" title={story.name} sub={storyYears(story)} open={opensNamed(() => openStory(story.slug), story.name)} palette={palette} />}
      opens={{ label: `افتح ${story.name}`, way: storyWay(story.slug), hint: `يفتح ${story.name}` }} actions={save} source={reportSource(report)}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}><Report report={report} palette={palette} plain selectable={false} /></View>
    </Post>
  );
}

function SavedIrabPost({ item, palette }: { item: string; palette: Palette }) {
  const at = item.lastIndexOf(':');
  return <AyahNotePost kind="irab" id={item.slice(0, at)} day={0} word={Number(item.slice(at + 1))} palette={palette} />;
}

function SavedMufradatPost({ at, save, palette: base }: { at: number; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'words');
  const article = mufradatArticle(at);
  if (!article) return null;
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.words} art="words" title="من غريب القرآن" sub={MUFRADAT_BOOK} open={topic('/words', 'افتح غريب القرآن')} palette={palette} />} actions={save} share={false}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 12 }}><Mufradat article={article} palette={palette} /></View>
    </Post>
  );
}

function SavedExamplePost({ entry, save, palette: base }: { entry: number; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'balagha');
  const example = balaghaExampleAt(entry);
  if (!example) return null;
  const name = plainName(example.term);
  const open = () => goTo({ pathname: '/term', params: { name: example.term } });
  return (
    <Post palette={palette} head={<PostHead Icon={FEATURE_ICON.balagha} art="balagha" title="من أمثلة البلاغة" sub={name} open={topic('/terms', 'افتح مصطلحات البلاغة')} palette={palette} />} place={ayatName(example.ayat)}
      open={<OpenButton label={`${name}: تعريفه وأمثلته`} onPress={open} palette={palette} />}
      actions={save} share={false} source={sourcesOf([exampleSource(example)])}>
      <View style={{ paddingHorizontal: 14, paddingTop: exampleLead(example) ? 12 : 0, paddingBottom: 12 }}>
        <ExampleView example={example} onOpen={{ onPress: open, hint: `${name}: تعريفه وأمثلته` }} palette={palette} />
      </View>
    </Post>
  );
}

function SavedTuhfaPartPost({ item, save, palette: base }: { item: string; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'tuhfa');
  const part = tuhfaPart(item);
  if (!part) return null;
  const first = part.verses[0].number;
  const last = part.verses[part.verses.length - 1].number;
  const read = () => goTo({ pathname: '/tuhfa', params: { verse: String(first) } });
  return (
    <Post palette={palette} press={{ onPress: read, hint: 'يفتح المنظومة' }} head={<PostHead Icon={FEATURE_ICON.tuhfa} art="tuhfa" title="من تحفة الأطفال" sub={part.title} open={topic('/tuhfa', 'افتح تحفة الأطفال')} palette={palette} />}
      open={<OpenButton label="افتح المنظومة" onPress={read} palette={palette} />} actions={save} share={false}
      source={sourcesOf([{ book: TUHFA.title, author: TUHFA.by, at: first === last ? `البيت ${num(first)}` : `الأبيات ${num(first)}–${num(last)}` }])}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 8 }}><TuhfaVerses verses={part.verses} palette={palette} /></View>
    </Post>
  );
}

function SavedParagraphPost({ id, save, palette: base }: { id: string; save: React.ReactNode; palette: Palette }) {
  const palette = usePictured(base, 'library');
  const place = useSyncExternalStore(subscribeBookmarks, readBookmarks).find(item => item.id === id)?.paragraph;
  if (!place || !isReaderBook(place.book)) return null;
  const { book } = place;
  const title = bookOf(book).title;
  const where = pageName(book, place.part, place.page);
  return (
    <Post palette={palette} press={{ onPress: () => goTo({ pathname: '/book', params: { id: book, entry: String(place.entry), at: String(place.at) } }), hint: `يفتح الفقرة في ${title}` }} head={<PostHead Icon={LibraryBig} art="library" title="من المكتبة" sub={`${title}، ${where}`} open={topic('/books', 'افتح المكتبة')} palette={palette} />} actions={save} share={false}
      open={<OpenButton label={`افتح الفقرة في ${title}`} onPress={() => goTo({ pathname: '/book', params: { id: book, entry: String(place.entry), at: String(place.at) } })} palette={palette} />}>
      <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right', padding: 14 }}>{`فقرة حفظتها في ${title}، ${where}`}</Text>
    </Post>
  );
}

function SavedPagePost({ kind, item, id, palette }: { kind: PageKind; item: string; id: string; palette: Palette }) {
  const text = useSyncExternalStore(subscribeBookmarks, readBookmarks).find(saved => saved.id === id)?.text ?? '';
  const save = <SaveButton saves={{ kind, item, text }} />;
  switch (kind) {
    case 'person': return <SavedPersonPost slug={item} save={save} palette={palette} />;
    case 'mukhtar': return <SavedMukhtarPost at={Number(item)} save={save} palette={palette} />;
    case 'maqayis': return <SavedMaqayisPost at={Number(item)} save={save} palette={palette} />;
    case 'paragraph': return <SavedParagraphPost id={id} save={save} palette={palette} />;
    case 'mufradat': return <SavedMufradatPost at={Number(item)} save={save} palette={palette} />;
    case 'itqan': return <SavedExamplePost entry={Number(item)} save={save} palette={palette} />;
    case 'tuhfa-part': return <SavedTuhfaPartPost item={item} save={save} palette={palette} />;
    case 'story-report': return <SavedReportPost item={item} save={save} palette={palette} />;
    case 'irab-word': return <SavedIrabPost item={item} palette={palette} />;
  }
}

export function SavedFeedCard({ id, palette }: { id: string; palette: Palette }) {
  const card = cardOfBookmark(id);
  const { day } = useToday();
  if (card && isPageKind(card.kind)) return <SavedPagePost kind={card.kind} item={card.item} id={id} palette={palette} />;
  if (!card || !savable(card.kind, card.item)) return null;
  const kind = card.kind as ListKind;
  const menu: CardMenu = { kind, item: card.item, interest: interestOf(kind)?.id ?? '', savedOnly: true };
  return <CardMenuContext.Provider value={menu}><ContentPost kind={kind} item={savedItem(kind, card.item)} day={day} palette={palette} /></CardMenuContext.Provider>;
}

function SurpriseLine({ interest, added, palette }: { interest: string; added: boolean; palette: Palette }) {
  const name = interestById(interest)?.name ?? '';
  const kinds = itemsOfInterest(interestById(interest)!);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 }}>
      <Text style={{ flex: 1, color: palette.muted, fontSize: 13, textAlign: 'right' }}>{added ? `أُضيف «${name}» إلى اهتماماتك` : `من غير اهتماماتك: ${name}`}</Text>
      <Button Icon={added ? Check : Plus} variant="plain" label={added ? 'تراجع' : 'أضفه'} accessibilityLabel={added ? `أزل «${name}» من اهتماماتي` : `أضف «${name}» إلى اهتماماتي`}
        onPress={() => pickedItems.write((added ? withoutItems : withItems)(pickedItems.read(), kinds))} />
    </View>
  );
}

function RemovedLine({ interest, kinds, onUndo, palette }: { interest: string; kinds: readonly ItemKind[]; onUndo: () => void; palette: Palette }) {
  const name = interestById(interest)?.name ?? '';
  return (
    <Card palette={palette} dashed pad={[8, 12]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ flex: 1, color: palette.ink, fontSize: 15, textAlign: 'right' }}>{`أُزيل «${name}» من اهتماماتك`}</Text>
        <Button label="تراجع" variant="plain" onPress={() => { pickedItems.write(withItems(pickedItems.read(), kinds)); onUndo(); }} />
      </View>
    </Card>
  );
}

const STEP_CARDS = INTERESTS.length;
const LINE_ROOM = 14;
const FIRST_CARDS = 3;
const EMPTY = 'empty|';

export const Feed = memo(function Feed({ palette, nearEnd, screenBottom, moved, topSpace, bottomSpace, only = null, shown = true, refresh = 0 }: { palette: Palette; nearEnd: number;
  screenBottom: () => number;
  moved: Signal;
  topSpace: number;
  bottomSpace: number;
  only?: string | null;
  shown?: boolean;
  refresh?: number }) {
  const { day } = useToday();
  const seedDay = day + refresh;
  const now = useMinute();
  const visit = useSyncExternalStore(subscribeVisit, visitStart, serverVisit);
  const view = `${visit}|${only ?? ''}`;
  const [whole, setWhole] = useState<string | null>(() => (only ? null : view));
  const drawn = whole === view;
  const [begun, setBegun] = useState(!!only);
  const wholeLater = useLater();
  useOnChange([drawn, view], () => {
    wholeLater.cancel();
    if (drawn) return;
    wholeLater.afterPaint(() => setWhole(view));
  });
  const [more, setMore] = useState({ view, batches: 0 });
  const [turns] = useState(() => turnGroup(homeGate));
  const { seen, lastShown, due: dueNow, occasions } = useMemo(() => ({
    seen: readFeedSeen(), lastShown: readShown(), occasions: adhkarNow(),
    due: dueQuestions(readMissed(), visit).filter(question => quizBookOn(question.kind as FeedQuizKind)),
  }), [visit, refresh]); // eslint-disable-line react-hooks/exhaustive-deps -- read once a visit or refresh
  const bookmarks = readBookmarks();
  const saved = useMemo(() => shownBookmarks(bookmarks).filter(item => !isCardBookmark(item.id)), [visit, refresh]); // eslint-disable-line react-hooks/exhaustive-deps -- read once a visit or refresh
  const savedCards = useMemo(() => shownBookmarks(bookmarks).filter(item => isCardBookmark(item.id)), [visit, refresh]); // eslint-disable-line react-hooks/exhaustive-deps -- read once a visit or refresh
  const due = useSyncExternalStore(subscribeAyahMarks, readAyahMarks);
  const forgotten = mostForgotten(due)[0];
  const settledMemorized = useSettledMemorized();
  const [heldMemorized, setHeldMemorized] = useState(settledMemorized);
  if (shown && heldMemorized !== settledMemorized) setHeldMemorized(settledMemorized);
  const memorized = shown ? settledMemorized : heldMemorized;
  const questions = useSyncExternalStore(memorizedQuestions.subscribe, memorizedQuestions.read);
  const prefer = useSyncExternalStore(memorizedPrefer.subscribe, memorizedPrefer.read);
  const recall = useMemo(() => (memorized ? recallOfDay(questions ? memorized : { all: true }, day) : undefined), [memorized, questions, day]);
  const fresh = forgotten ? { ayah: forgotten, review: true } : recall && recalled.get(markAyah(recall))?.did !== 'remembered' ? { ayah: recall, review: false } : undefined;
  const [held, setHeld] = useState({ visit, asked: fresh });
  const keep = held.visit === visit && held.asked && !!recalledNow(held.asked.ayah);
  const asked = keep ? held.asked : fresh;
  if (!keep && (held.visit !== visit || held.asked?.ayah !== fresh?.ayah || held.asked?.review !== fresh?.review)) setHeld({ visit, asked: fresh });
  const picked = useSettledPicked();
  const surprise = useSyncExternalStore(surpriseMe.subscribe, surpriseMe.read, surpriseMe.server);
  const books = useBooks();
  useOnChange([], () => warmFeed(day, kind => questionScope(memorized, questions, kind)));
  const frozen = useMemo(() => ({ picked: pickedItems.read(), surprise }), [visit]); // eslint-disable-line react-hooks/exhaustive-deps -- read once a visit
  const { active, others } = useMemo(() => {
    const chosen = narrowedInterests(frozen.picked);
    if (only) return { active: (chosen.some(interest => interest.id === only) ? chosen : INTERESTS).filter(interest => interest.id === only).map(drawable), others: [] };
    const chosenIds = new Set(chosen.map(interest => interest.id));
    return { active: chosen.map(drawable), others: frozen.surprise && frozen.picked.length ? INTERESTS.filter(interest => !chosenIds.has(interest.id)).map(drawable) : [] };
  }, [frozen, only, books]); // eslint-disable-line react-hooks/exhaustive-deps -- a hidden book draws none of its kinds
  const step = Math.max(1, Math.ceil(STEP_CARDS / Math.max(1, active.length + (others.length ? 1 : 0))));
  useOnChange([nearEnd], () => {
    if (nearEnd && drawn && begun) whenAllCome(turns, () => setMore(now => ({ view, batches: (now.view === view && now.batches ? now.batches : step) + step })));
  });
  const batches = more.view === view && more.batches ? more.batches : step;
  const [removed, setRemoved] = useState<{ visit: number; keys: ReadonlyMap<string, readonly ItemKind[]> }>({ visit, keys: new Map() });
  const removedKeys = removed.visit === visit ? removed.keys : new Map<string, readonly ItemKind[]>();
  const showing = new Set(narrowedInterests(picked).map(interest => interest.id));
  const daily = (kind: DailyKind) => dailyOn(picked, kind);
  const asks = useMemo(() => !!asked, [visit, memorized]); // eslint-disable-line react-hooks/exhaustive-deps -- a mark made while reading moves no card
  const recallOn = !only && asks && daily('recall');
  const kahf = isKahfDay(now) && daily('kahf');
  const virtue = useMemo(() => (!only && (kahf || daily('juz')) ? (kahf ? KAHF_HADITH : virtueNow(seen, new Date().setHours(0, 0, 0, 0))) : undefined), [only, kahf, picked, seen, day]); // eslint-disable-line react-hooks/exhaustive-deps -- a day's hadith
  const allRounds = useMemo(() => feedRounds(active, batches, { day: seedDay, shown: lastShown, due: dueNow, others, recall: recallOn }), [active, others, batches, seedDay, lastShown, dueNow, recallOn]);
  const rounds = useMemo(() => (begun ? allRounds : [allRounds[0].slice(0, FIRST_CARDS)]), [begun, allRounds]);
  useOnChange([], () => {
    if (begun) return;
    const kinds = new Set(allRounds.flat().filter(slot => !slot.quiz).map(slot => slot.kind));
    runWhenIdle([
      ...LIST_KINDS.filter(kind => kinds.has(kind)).map(kind => () => itemsOf(kind)),
      ...(kinds.has('tree') ? [() => treeOfDay(seedDay)] : []),
      () => setBegun(true),
    ], 0, 'home: the cards after the first', homeGate);
  });
  useWhileOpen(() => {
    const listener = AppState.addEventListener('change', state => (state === 'active' ? backToVisit() : leftVisit()));
    return () => listener.remove();
  });
  const counts = useMemo(() => {
    const count: Record<string, number> = {};
    for (const slot of rounds.flat()) count[slot.kind] = (count[slot.kind] ?? 0) + 1;
    return count;
  }, [rounds]);
  const pairs = useCarried([seedDay, counts.pair, seen, prefer, memorized, visit, view], (previous?: Picks<NonNullable<ReturnType<typeof pairOfDayNumber>>>) =>
    growPicks(previous, [view, seedDay, prefer, memorized], offset => pairOfDayNumber(seedDay + offset), pair => pair.id, seen, counts.pair ?? 0,
      { since: visit, prefer: prefer ? pair => touchesMemorized(pair.sides.flatMap(sideKeys), memorized) : undefined })).list;
  const trees = useCarried([seedDay, counts.tree, seen, prefer, memorized, visit, view], (previous?: Picks<NonNullable<ReturnType<typeof treeOfDay>>>) =>
    growPicks(previous, [view, seedDay, prefer, memorized], offset => treeOfDay(seedDay, offset), piece => piece.id, seen, counts.tree ?? 0,
      { since: visit, prefer: prefer ? piece => touchesMemorized(piece.keys, memorized) : undefined })).list;
  const opened = useSyncExternalStore(subscribeOpened, readOpened);
  const items = useCarried([counts, seedDay, seen, view, visit, opened, occasions, virtue], (previous?: Partial<Record<ListKind, Picks<string>>>) => {
    const out: Partial<Record<ListKind, Picks<string>>> = { ...previous };
    LIST_KINDS.forEach(kind => {
      const need = counts[kind] ?? 0;
      if (!need) return;
      const list = kind === 'bukhari' || kind === 'muslim' ? sahihTurn(kind, seen, seedDay, visit, virtue?.book === kind ? kitabOf(sahihIndex(kind), virtue.n)?.n : undefined) : itemsOf(kind);
      const start = kind === 'bukhari' || kind === 'muslim' ? 0 : listStart(list, kind, seedDay, opened[kind]);
      const fits = (item: string) => kind !== 'adhkar' || dhikrFits(ADHKAR.find(each => each.id === item)!, occasions);
      out[kind] = growPicks(previous?.[kind], [view, seedDay], offset => [list[(start + offset) % list.length]].find(fits), item => `${kind}:${item}`, seen, need,
        { since: visit, tries: list.length });
    });
    return out;
  });
  const posts: React.ReactNode[] = [];
  const shownCards = new Map<string, { kind: string; id?: string }>();
  const used: Record<string, number> = {};
  const next = (kind: string) => { const at = used[kind] ?? 0; used[kind] = at + 1; return at; };
  const askPost = recallOn && asked ? <ForgottenPost key={`ask${asked.ayah}`} ayah={asked.ayah} due={asked.review} palette={palette} /> : null;
  if (askPost && !allRounds.some(round => round.some(slot => slot.kind === RECALL))) posts.push(askPost);
  const virtueAt = virtuePlace(allRounds[0]);
  const pushVirtue = () => {
    if (!virtue) return;
    const key = `virtue-${hadithId(virtue)}`;
    shownCards.set(key, { kind: 'virtue', id: kahf ? undefined : hadithId(virtue) });
    posts.push(
      <CardMenuContext.Provider key={key} value={{ kind: virtue.book, item: String(virtue.n), interest: 'hadith', savedOnly: true }}>
        <SahihPost slug={virtue.book} id={String(virtue.n)} head={virtueHead(virtue, kahf)} palette={palette} />
      </CardMenuContext.Provider>,
    );
  };
  for (let round = 0; round < rounds.length; round++) {
    rounds[round].forEach((slot: FeedSlot, i) => {
      if (round === 0 && i === virtueAt) pushVirtue();
      if (slot.kind === RECALL) {
        if (askPost) posts.push(askPost);
        return;
      }
      const at = next(slot.kind);
      let key: string;
      let post: React.ReactNode = null;
      let item: string | undefined;
      if (slot.quiz) {
        const kind = slot.kind as FeedQuizKind;
        const seed = slot.seed ?? feedQuizSeed(seedDay, round);
        key = `q${kind}-${seed}-${round}`;
        post = <FeedQuiz kind={kind} seed={seed} palette={palette} />;
      } else if (slot.kind === 'pair') {
        const pair = pairs[at];
        key = `p${pair?.id ?? at}`;
        item = pair?.id;
        post = pair ? <FeedPairPost pair={pair} palette={palette} /> : null;
      } else if (slot.kind === 'tree') {
        const piece = trees[at];
        key = `t${piece?.id ?? at}`;
        item = piece?.id;
        post = piece ? <TreeFeedPost piece={piece} palette={palette} /> : null;
      } else {
        item = items[slot.kind as ListKind]?.list[at];
        key = `${slot.kind}:${item ?? at}`;
        const note = NOTE_OF[slot.kind];
        post = item !== undefined && (!note || noteBookOn(note)) ? <ContentPost kind={slot.kind as ListKind} item={item} day={seedDay} palette={palette} /> : null;
      }
      if (!post) return;
      if (removedKeys.has(key)) {
        posts.push(<View key={key} style={{ paddingVertical: LINE_ROOM }}><RemovedLine interest={slot.interest} kinds={removedKeys.get(key) ?? []} palette={palette}
          onUndo={() => setRemoved({ visit, keys: new Map([...removedKeys].filter(([each]) => each !== key)) })} /></View>);
        return;
      }
      shownCards.set(key, { kind: slot.kind, id: item === undefined || slot.kind === 'pair' || slot.kind === 'tree' ? item : `${slot.kind}:${item}` });
      const menu: CardMenu = {
        kind: slot.kind, item, interest: slot.interest, surprise: slot.surprise,
        notMine: only || !showing.has(slot.interest) || showing.size === 1 ? undefined : () => {
          const now = pickedItems.read();
          const gone = itemsOfInterest(interestById(slot.interest)!).filter(kind => !now.length || now.includes(kind));
          setRemoved({ visit, keys: new Map([...removedKeys, [key, gone]]) });
          pickedItems.write(withoutItems(now, gone));
        },
      };
      posts.push(
        <CardMenuContext.Provider key={key} value={menu}>
          {slot.surprise ? <View style={{ paddingTop: LINE_ROOM }}><SurpriseLine interest={slot.interest} added={showing.has(slot.interest)} palette={palette} />{post}</View> : post}
        </CardMenuContext.Provider>,
      );
    });
    if (round === 0 && begun && virtueAt >= rounds[0].length) pushVirtue();
    if (!only && begun && round % step === step - 1) {
      const at = (round + 1) / step - 1;
      const savedItem = savedOfSlot([...saved, ...savedCards], seedDay, at);
      if (savedItem && daily('saved')) posts.push(<SavedPost key={`b${savedItem.id}-${at}`} item={savedItem} palette={palette} />);
      if (hasBooksCard(at) && daily('library')) posts.push(<BooksPost key={`k${seedDay}-${at}`} day={seedDay} palette={palette} />);
    }
  }
  const prayerSoon = usePrayerSoon();
  const soon = daily('prayer') ? prayerSoon : undefined;
  const wanted: Late[] = soon ? [{ key: `pr${soon.key}`, soon }] : [];
  const wantedKey = wanted.map(card => card.key).join('\n');
  const [late, setLate] = useState<{ visit: number; cards: Placed<Late>[] }>(() => ({ visit, cards: soon ? [{ key: `pr${soon.key}`, soon, after: null }] : [] }));
  if (late.visit !== visit) setLate({ visit, cards: soon ? [{ key: `pr${soon.key}`, soon, after: null }] : [] });
  const feedWindow = useMemo(() => ({ moved, top: topSpace, bottom: bottomSpace, shown }), [moved, topSpace, bottomSpace, shown]);
  const top = useRef(0);
  const marked = useRef(new Set<string>());
  const tops = useRef(new Map<string, number>());
  const heights = useRef(new Map<string, number>());
  const { list: cardList, onMove } = useSeenOnScreen({
    on: shown, moved, top: topSpace, bottom: bottomSpace,
    boxes: () => [...shownCards.keys()].flatMap(key => {
      const at = tops.current.get(key);
      const height = heights.current.get(key) ?? 0;
      return at === undefined ? [] : [{ key: height ? key : EMPTY + key, top: at, height }];
    }),
    onSeen: seenKeys => {
      const cards = seenKeys.filter(key => !marked.current.has(`${visit}|${key}`));
      if (!cards.length) return;
      cards.forEach(key => marked.current.add(`${visit}|${key}`));
      markFeedSeen(cards.flatMap(key => shownCards.get(key)?.id ?? []));
      markShown(cards.flatMap(key => shownCards.get(key.replace(EMPTY, ''))?.kind ?? []));
    },
  });
  const keys = posts.map(post => String((post as React.ReactElement).key));
  useOnChange([wantedKey, shown], () => {
    if (!shown) return;
    const bottom = screenBottom();
    const below = (key: string) => (tops.current.get(key) ?? Infinity) + top.current >= bottom;
    const at = insertAt(keys.map(key => (tops.current.get(key) ?? Infinity) + top.current), bottom);
    setLate(now => ({ visit: now.visit, cards: placeLate(now.cards, wanted, below, at ? keys[at - 1] : null) }));
  });
  for (const card of only || late.visit !== visit ? [] : late.cards) {
    const anchor = card.after === null ? 0 : keys.indexOf(card.after) + 1;
    const at = anchor === 0 && card.after !== null ? keys.length : anchor;
    posts.splice(at, 0, <PrayerPost key={card.key} prayer={card.soon.prayer} times={card.soon.times} palette={palette} />);
    keys.splice(at, 0, card.key);
  }
  const placed = (i: number) => {
    const post = <View key={keys[i]} onLayout={event => { tops.current.set(keys[i], event.nativeEvent.layout.y); heights.current.set(keys[i], event.nativeEvent.layout.height); onMove(); }}>{posts[i]}</View>;
    return <InTurn key={keys[i]} now={i < FIRST_CARDS} group={turns}>{post}</InTurn>;
  };
  return (
    <FeedMemorized.Provider value={memorized}><FeedWindowContext.Provider value={feedWindow}>
      <View ref={cardList} collapsable={false} onLayout={event => { top.current = event.nativeEvent.layout.y; markOnce('home feed laid out'); }}>
        {posts.map((_post, i) => placed(i))}
      </View>
    </FeedWindowContext.Provider></FeedMemorized.Provider>
  );
});

export function SavedTreePost({ id, head, fallback, palette }: { id: string; head: React.ReactNode; fallback: React.ReactNode; palette: Palette }) {
  const pieces = useMemo(() => treeList().filter(piece => piece.id === id || aliasesOf(piece).includes(id)).slice(0, 1), [id]);
  return pieces.length ? <TreePost pieces={pieces} palette={palette} head={head} /> : fallback;
}

export function SavedPairPost({ id, lead, other, head, fallback, palette }: { id: string; lead: number; other: number; head: React.ReactNode; fallback: React.ReactNode; palette: Palette }) {
  const pair = useMemo(() => cardsFor(lead, other).find(card => savedAs(card.id, [{ id }]).length > 0), [id, lead, other]);
  return pair ? <PairPost pair={pair} palette={palette} head={head} /> : fallback;
}
