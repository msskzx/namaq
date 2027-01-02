import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { num } from '@shared/quran/arabicNumber';
import { plainName } from '@shared/quran/balaghaTerms';
import { isOathScholar, type OathScholar } from '@shared/quran/oathReadings';
import { noteBody } from '@shared/quran/ayahNoteBody';
import { sectionsWord, surahTopicsOf, surahTopicsSource } from '@shared/quran/surahTopics';
import { surahName } from '@shared/quran/surahNames';
import { lemmasAtMushafWord, mushafWords } from '@shared/quran/words';
import { oathSources, quoteSources } from '@shared/drawingCards';
import { placeOf } from '@shared/history';
import { contested, uniqueCitations } from '@shared/placeTies';
import { citeSource } from '@shared/quiz/sources';
import { revealedIn } from '@shared/stories/story';
import { ayahAccounts, factSources } from '@shared/tarajim';
import { CompareBody } from '@/components/AyahPreviewSheet';
import { BalaghaBody, type BalaghaBook } from '@/components/BalaghaSheet';
import { PlaceQuotes } from '@/components/battles/BattleParts';
import { FEATURE_ICON } from '@/components/featureIcons';
import { WordMeanings, useWordMeanings } from '@/components/GharibSheet';
import { savable } from '@/components/HomeFeed';
import { IrabBody } from '@/components/IrabSheet';
import { OathScholarWords, readingOf } from '@/components/OathScholars';
import OathWords from '@/components/OathWords';
import SceneCard from '@/components/scenes/SceneCard';
import SurahTopics from '@/components/SurahTopics';
import { ayahPartHead, ayahPartOf, peopleOfAyah, scenesDrawnOf, sectionsOf, storiesToldOf, type AyahPart } from '@/lib/ayahDoors';
import { useAyahSections } from '@/lib/ayahFeatures';
import type { AyahSection } from '@/lib/ayahPage';
import { PREVIEW_MAX } from '@/lib/ayahPreview';
import { bookState } from '@/lib/books';
import { ayahMushafWords } from '@/lib/mushaf';
import { oathList } from '@/lib/quranViews';
import { findPerson, personName, sentenceName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';
import { back, goTo, openBattle, openBookAt, openIntent, openMushaf, openPerson, openPlace, openStory } from '@/lib/ways';
import { words } from '@/lib/words';
import Button from '@/ui/Button';
import { CardWithRow } from '@/ui/Card';
import { usePageWidth } from '@/ui/column';
import OpenButton from '@/ui/OpenButton';
import OpenPart from '@/ui/OpenPart';
import PageHead from '@/ui/PageHead';
import PicturePage, { usePicturePage } from '@/ui/PicturePage';
import PostHead from '@/ui/PostHead';
import QuoteBar from '@/ui/QuoteBar';
import SaveButton, { type Saves } from '@/ui/SaveButton';
import SectionDoors from '@/ui/SectionDoors';
import { sourcesOf } from '@/ui/SourceLine';
import type { Source } from '@/ui/sourceSlot';
import { useTabBarSpace } from '@/ui/tabBarSpace';
import { Text } from '@/ui/Text';
import TopBar from '@/ui/TopBar';

export default function AyahPartScreen() {
  const params = useLocalSearchParams<{ key?: string; part?: string; word?: string; scholar?: string }>();
  const key = params.key ?? '1:1';
  const part = ayahPartOf(params.part);
  const head = part ? ayahPartHead(key, part) : undefined;
  const bottom = useTabBarSpace();
  const { palette, onScroll, atHead } = usePicturePage(head?.art ?? 'mushaf');
  return (
    <PicturePage palette={palette} atHead={atHead}>
      <TopBar back={back} />
      <ScrollView onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: bottom, gap: 18 }}>
        {head ? <PageHead art={head.art} title={head.title} line={head.line} palette={palette} /> : null}
        {part ? <PartView ayah={key} part={part} word={params.word === undefined ? undefined : Number(params.word)} scholar={isOathScholar(params.scholar) ? params.scholar : undefined} palette={palette} /> : null}
      </ScrollView>
    </PicturePage>
  );
}

function PartView({ ayah, part, word, scholar, palette }: { ayah: string; part: AyahPart; word?: number; scholar?: OathScholar; palette: Palette }) {
  const sections = useAyahSections(ayah);
  const [surah, number] = ayah.split(':').map(Number);
  switch (part) {
    case 'words':
      return sectionsOf(sections, 'gharib').length ? <WordsPart ayah={ayah} tapped={word} palette={palette} /> : null;
    case 'irab':
      return sectionsOf(sections, 'irab').map(section => <IrabPart key={ayah} section={section} ayah={ayah} word={word ?? 0} palette={palette} />);
    case 'balagha':
      return sectionsOf(sections, 'balagha').map(section => <BalaghaPart key={ayah} section={section} ayah={ayah} palette={palette} />);
    case 'compare':
      return sectionsOf(sections, 'compare').map(({ count }) => (
        <View key={ayah} style={{ gap: 10 }}>
          <CompareBody ayah={ayah} palette={palette} />
          {count > PREVIEW_MAX && <View style={{ alignItems: 'flex-start' }}>
            <OpenButton label={`كل مقارنات ${surahName(surah)}، ${num(count)}`} onPress={() => openIntent({ tab: 'compare', lead: surah })} />
          </View>}
        </View>
      ));
    case 'oath':
      return sectionsOf(sections, 'oath').map(section => <OathPart key={section.oath} section={section} surah={surah} scholar={scholar} palette={palette} />);
    case 'people':
      return <PeoplePart ayah={ayah} sections={sections} palette={palette} />;
    case 'stories':
      return <SectionDoors links={storiesToldOf(ayah, sections).map(({ name, art, open }) => ({ label: name, art, open }))} palette={palette} />;
    case 'scenes':
      return <ScenesPart scenes={scenesDrawnOf(sections)} palette={palette} />;
    case 'place':
      return sectionsOf(sections, 'place').map(section => <PlacePart key={ayah} section={section} palette={palette} />);
    case 'topic': {
      const topics = surahTopicsOf(surah);
      return sectionsOf(sections, 'topic').map(({ section }) => (
        <Part key={ayah} sub={sectionsWord(topics?.sections.length ?? 0)} label="" saves={{ kind: 'surah-topics', item: String(surah), text: `مسار السورة: ${surahName(surah)}` }} source={topics ? surahTopicsSource(topics) : undefined} palette={palette}>
          <SurahTopics surah={surah} section={section} ayah={number} surface={palette.card} palette={palette} onJump={(from, to) => openMushaf(`${surah}:${from}`, undefined, `${surah}:${to}`)} />
        </Part>
      ));
    }
  }
}

function ScenesPart({ scenes, palette }: { scenes: string[]; palette: Palette }) {
  const width = usePageWidth();
  return <View style={{ gap: 24 }}>{scenes.map(id => <SceneCard key={id} id={id} palette={palette} width={width} />)}</View>;
}

function PeoplePart({ ayah, sections, palette }: { ayah: string; sections: AyahSection[]; palette: Palette }) {
  const told = new Map(sectionsOf(sections, 'sira').flatMap(({ story, ayat }) => (revealedIn(ayat) && ayat.about ? [[ayat.about.slug, { story, ayat }] as const] : [])));
  return <View style={{ gap: 18 }}>{peopleOfAyah(ayah, sections).map(({ slug, why }) => {
    const person = findPerson(slug)!;
    const facts = ayahAccounts(person.ayat.filter(fact => fact.value === ayah));
    const report = told.get(slug);
    const refs = report?.ayat.refs.slice(0, 1) ?? [];
    return (
      <Part key={slug} head={{ Icon: FEATURE_ICON.person, title: personName(person) }} sub={why} press label={`افتح ${sentenceName(person)}`} open={() => openPerson(slug)}
        source={sourcesOf([...refs.map(citeSource), ...factSources(facts, true)])} saves={{ kind: 'person', item: slug, text: sentenceName(person) }} palette={palette}>
        {(facts.length ? facts : refs).map(({ text }) => <QuoteBar key={text} pieces={[{ text }]} size={17} palette={palette} />)}
      </Part>
    );
  })}</View>;
}

const EVENT_PAGE = { battle: openBattle, story: openStory, event: undefined };

function PlacePart({ section: { ties }, palette }: { section: Extract<AyahSection, { id: 'place' }>; palette: Palette }) {
  const places = [...new Set(ties.flatMap(tie => tie.place ?? []))].flatMap(slug => placeOf(slug) ?? []);
  const events = [...new Map(ties.flatMap(tie => (tie.event ? [[tie.event.slug, tie.event] as const] : []))).values()];
  const refs = uniqueCitations(ties.flatMap(tie => tie.refs));
  const ways = [
    ...places.map(({ name }) => ({ name, Icon: FEATURE_ICON.place, open: () => openPlace(name) })),
    ...events.flatMap(({ slug, name, kind }) => { const open = EVENT_PAGE[kind]; return open ? [{ name, Icon: FEATURE_ICON[kind === 'battle' ? 'battles' : 'stories'], open: () => open(slug) }] : []; }),
  ];
  return (
    <View style={{ gap: 14 }}>
      <Part sub={[...[...places, ...events].map(each => each.name), ...(contested(ties) ? ['على خلاف'] : [])].join('، ')} label="" source={sourcesOf(refs.map(citeSource))} palette={palette}>
        <PlaceQuotes refs={refs} palette={palette} />
      </Part>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {ways.map(({ name, Icon, open }) => <Button key={name} Icon={Icon} label={name} onPress={open} />)}
      </View>
    </View>
  );
}

type Icon = React.ComponentProps<typeof PostHead>['Icon'];

function Part({ head, sub, open, label, press = false, source, saves, palette, children }: { head?: { Icon: Icon; title: string }; sub?: string; open?: () => void; label: string;
  press?: boolean; source?: Source[]; saves?: Saves; palette: Palette; children: React.ReactNode }) {
  const button = open && <OpenButton label={label} onPress={open} />;
  const saved = saves && savable(saves.kind, saves.item);
  return (
    <View style={{ gap: 4 }}>
      {head ? <PostHead {...head} sub={sub} palette={palette} /> : sub ? <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{sub}</Text> : null}
      <CardWithRow palette={palette} pad={[10, 14]} gap={6} uncapped={open ? undefined : 'later'} onPress={press ? open : undefined} accessibilityHint={press ? label : undefined} lead={button} row={saved ? <SaveButton saves={saves} /> : undefined} whole={button} source={source}>{children}</CardWithRow>
    </View>
  );
}

function OathPart({ section, surah, scholar, palette }: { section: Extract<AyahSection, { id: 'oath' }>; surah: number; scholar?: OathScholar; palette: Palette }) {
  const [picked, setPicked] = useState<OathScholar>(scholar ?? 'suyuti');
  const place = `${surahName(surah)} ${num(section.range[0])}${section.range[1] > section.range[0] ? `–${num(section.range[1])}` : ''}`;
  const oath = oathList().find(each => each.id === section.oath);
  const reading = section.oath === `${surah}:1` ? readingOf(surah, picked) : undefined;
  const open = () => goTo({ pathname: '/oath-part', params: { at: section.oath } });
  return (
    <Part palette={palette} sub={[place, oath?.who].filter(Boolean).join('، ')} label={`افتح ${place} في صفحة القَسَم`}
      open={open} source={sourcesOf(reading ? quoteSources(reading.quotes) : oathSources(section.oath))}
      saves={{ kind: 'oath', item: section.oath, text: `القسم: ${place}` }}>
      <OpenPart onPress={open} hint={`يفتح ${place} في صفحة القَسَم`}>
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


function BalaghaPart({ section, ayah, palette }: { section: Extract<AyahSection, { id: 'balagha' }>; ayah: string; palette: Palette }) {
  const itqanOn = section.itqan.length > 0;
  const kashshafOn = !!section.kashshaf && bookState('kashshaf') === 'on';
  const [shown, setShown] = useState<BalaghaBook>(itqanOn ? 'itqan' : 'kashshaf');
  const [term, setTerm] = useState<string | null>(null);
  const books = [itqanOn && 'الإتقان للسيوطي', kashshafOn && 'الكشاف للزمخشري'];
  const inItqan = itqanOn && shown === 'itqan';
  return (
    <Part palette={palette} sub={books.filter(Boolean).join('، ')}
      label={inItqan && term ? `${plainName(term)}: تعريفه وأمثلته` : 'الكشاف في الكتاب'}
      open={inItqan ? (term ? () => goTo({ pathname: '/term', params: { name: term } }) : undefined) : kashshafOn ? () => openBookAt('kashshaf', ayah) : undefined}
      saves={itqanOn ? { kind: 'note-balagha', item: ayah, text: `البلاغة: ${ayahName(ayah)}` } : undefined}>
      <BalaghaBody inline both={itqanOn && kashshafOn} ayah={ayah} palette={palette} onClose={stay} onShown={setShown} onTerm={setTerm} />
    </Part>
  );
}

function IrabPart({ section, ayah, word, palette }: { section: Extract<AyahSection, { id: 'irab' }>; ayah: string; word: number; palette: Palette }) {
  const short = section.short && bookState('irab-words') === 'on';
  const body = short ? noteBody('irab', ayah, word, ayahMushafWords(ayah)) : null;
  const said = bookState('ukbari') === 'on' ? section.ukbari.find(each => each.from >= 0) : undefined;
  const start = body && 'word' in body ? body.word : said ? mushafWords(ayah, said.from)[0] : 0;
  const [picked, setPicked] = useState(start);
  const books = [short && 'إعراب الكلمات', section.ukbari.length > 0 && bookState('ukbari') === 'on' && 'التبيان للعكبري'];
  return (
    <Part palette={palette} sub={books.filter(Boolean).join('، ')} label="العكبري في الكتاب"
      open={books[1] ? () => openBookAt('ukbari', ayah) : undefined} saves={short ? { kind: 'irab-word', item: `${ayah}:${picked}`, text: `الإعراب: ${ayahName(ayah)}` } : undefined} source={body ? sourcesOf(body.sources) : undefined}>
      <IrabBody inline target={{ key: ayah, word: picked }} onPick={setPicked} palette={palette} />
    </Part>
  );
}

function WordsPart({ ayah, tapped, palette }: { ayah: string; tapped?: number; palette: Palette }) {
  const meanings = useWordMeanings(ayah, tapped);
  if (!meanings.any) return null;
  const lemmas = meanings.word === undefined ? [] : lemmasAtMushafWord(words, ayah, meanings.word);
  const said = meanings.meaning.gharib[0] ?? meanings.whole[0];
  const article = meanings.meaning.mufradat;
  const saves: Saves | undefined = said ? { kind: 'gharib', item: String(said.at), text: `ابن قتيبة في ${ayahName(ayah)}` }
    : article ? { kind: 'mufradat', item: String(article.at), text: `الراغب: ${article[0]}` } : undefined;
  const open = lemmas.length ? () => goTo({ pathname: '/word', params: { ids: lemmas.join(',') } }) : undefined;
  return (
    <Part palette={palette} sub={meanings.books} label="الكلمة في القرآن"
      open={open} saves={saves} source={meanings.source.length ? meanings.source : undefined}>
      <WordMeanings meanings={meanings} palette={palette} onOpen={open} />
    </Part>
  );
}

