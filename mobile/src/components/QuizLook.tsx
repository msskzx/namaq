import { NoShare } from '@/ui/CardShare';
import { BAYQUNIYYA, termsOfVerse } from '@shared/hadith/bayquniyya';
import { BayquniyyaLine, TermCard, TermName } from './Bayquniyya';
import { Fragment, useState } from 'react';
import { SahihLook } from '@/components/Sahih';
import { sahihIndex } from '@/lib/sahih';
import Card, { UnderCard, useCardRow } from '@/ui/Card';
import { ScrollView, View } from 'react-native';
import { BookOpenCheck, BookSearch, Check } from 'lucide-react-native';
import type { QuizLook } from '@shared/quiz/choiceKinds';
import type { PersonMark } from '@/components/PersonView';
import { LOOKED_POINTS, POINTS } from '@shared/quiz/score';
import { num } from '@shared/quran/arabicNumber';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import IconButton from '@/ui/IconButton';
import { StripHalf } from '@/ui/CardStrip';
import Chip from '@/ui/Chip';
import Empty from '@/ui/Empty';
import Sheet from '@/ui/Sheet';
import { SearchField } from '@/ui/Field';
import type { Palette } from '@/lib/theme';
import { findPerson, searchPeople } from '@/lib/tarajim';
import PersonCards from '@/components/tarajim/PersonCards';
import { plainName } from '@shared/quran/balaghaTerms';
import { fortyFound } from '@/lib/hadithSearch';
import { useTextSearch } from '@/lib/hooks/useSearch';
import { fortyCollection, fortyEntry } from '@/lib/hadith';
import { FortyHadith } from '@/components/FortyHadith';
import { NasabTree } from '@/components/NasabTree';
import { PersonHero, PersonPage, Virtues } from '@/components/PersonView';
import LifeTimeline from '@/components/LifeTimeline';
import { personLife } from '@/lib/life';
import { tiesOf } from '@/components/TiesRing';
import { TieSaying } from '@/components/TieSheet';
import { openPerson } from '@/lib/ways';
import { StoryView } from '@/components/StoryView';
import { BattleView } from '@/components/BattleView';
import { storyOf } from '@/lib/stories';
import { battleOf } from '@/lib/battles';
import { GharibBody } from './GharibSheet';
import { BalaghaBody } from './BalaghaSheet';
import { IrabBody } from './IrabSheet';
import { TafsirPassage } from './AyahPreviewSheet';
import QiraatPlace from './QiraatPlace';
import { BookList } from './Books';
import ExternalLink from '@/ui/ExternalLink';
import { bookState, useBooks } from '@/lib/books';
import { surahNames } from '@/lib/branches';
import { QIRAAT_SOURCE } from '@shared/quran/qiraat';
import { tafsirSadiOf } from '@shared/quran/tafsirSadiData';
import { TUHFA_CHAPTERS as TUHFA } from '@shared/tajwid/tuhfaText';
import { TuhfaVerses } from '@/components/TuhfaVerse';
import { TermQuotes } from './BalaghaTerm';
import LitAyat from './quran/text/LitAyat';
import { ayahMushafWords, pageOfAyah } from '@/lib/mushaf';
import { FortyList } from '@/components/FortyCard';
import { OrderList, orderSurahList } from './OrderSurah';
import { orderInJuz } from '@shared/quran/surahOrder';
import { DhikrCard } from './Adhkar';
import { ADHKAR_TABS } from '@shared/adhkarCite';
import { ADHKAR } from '@shared/adhkar';
import { PageTop } from './AyahLines';
import MukhtarCard from './MukhtarCard';
import { mukhtarEntry } from '@shared/lexicon/mukhtar';
import { AyahMenuContext } from '@/ui/ayahMenuContext';
import { LinksOff } from '@/lib/linksOff';
import { balaghaTermNamed } from '@shared/quran/balaghaBooks';


function TermsLook({ names, mark, palette }: { names: string[]; mark?: string; palette: Palette }) {
  const offered = names.filter(name => balaghaTermNamed(name));
  const [at, setAt] = useState(mark ?? offered[0]);
  const term = balaghaTermNamed(at ?? '');
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {offered.map(name => <Chip key={name} label={plainName(name)} on={name === at} palette={palette} onPress={() => setAt(name)}
          Icon={name === mark ? Check : undefined} accessibilityLabel={name === mark ? `${plainName(name)}، الجواب` : undefined} />)}
      </View>
      {term && <TermQuotes term={term} palette={palette} />}
    </View>
  );
}

function HadithLook({ mark, palette }: { mark?: number; palette: Palette }) {
  const [query, setQuery] = useState('');
  const found = useTextSearch(query, fortyFound).found ?? fortyCollection().entries;
  const [open, setOpen] = useState(mark);
  const entry = open !== undefined ? fortyEntry(open) : undefined;
  if (entry) return (
    <View style={{ gap: 14 }}>
      <View style={{ alignItems: 'flex-start' }}><Button label="رجوع إلى الأحاديث" onPress={() => setOpen(undefined)} /></View>
      <FortyHadith entry={entry} palette={palette} />
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <SearchField palette={palette} label="ابحث في الأربعين" placeholder="ابحث بكلمات من الحديث" value={query} onChangeText={setQuery} />
      {found.length
        ? <FortyList entries={found} palette={palette} onOpen={setOpen} />
        : <Empty text="لا حديث فيه هذه الكلمات." palette={palette} />}
    </View>
  );
}

function TafsirLook({ keys, mark, palette }: { keys: string[]; mark?: string; palette: Palette }) {
  useBooks();
  const [at, setAt] = useState(mark ?? keys[0]);
  if (bookState('sadi') !== 'on') return <BookList kind="tafsir" palette={palette} />;
  const passage = tafsirSadiOf(at ?? '');
  const name = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return `${surahNames[surah] ?? num(surah)} ${num(ayah)}`; };
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {keys.map(key => <Chip key={key} label={name(key)} on={key === at} palette={palette} onPress={() => setAt(key)}
          Icon={key === mark ? Check : undefined} accessibilityLabel={key === mark ? `${name(key)}، الجواب` : undefined} />)}
      </View>
      {passage && <TafsirPassage key={at} ayah={at} palette={palette} />}
    </View>
  );
}

function AyatLook({ keys, mark, palette }: { keys: string[]; mark?: string; palette: Palette }) {
  return (
    <Card palette={palette} pad={[0, 14]} clip style={{ paddingBottom: 10 }}>
      <LitAyat named read="tap" edge={14} ayat={keys.map(key => {
        const words = ayahMushafWords(key);
        return { key, words, lit: key === mark ? [[0, words.length - 1] as [number, number]] : [], number: Number(key.split(':')[1]) };
      })} menu={keys} palette={palette} />
    </Card>
  );
}


function TuhfaLook({ mark, palette }: { mark?: number; palette: Palette }) {
  const chapters = mark === undefined ? TUHFA : TUHFA.filter(chapter => chapter.verses.some(verse => verse.number === mark));
  return (
    <View style={{ gap: 14 }}>
      {chapters.map(chapter => (
        <View key={chapter.title}>
          <Text accessibilityRole="header" style={{ color: palette.ink, fontSize: 18, fontWeight: '700', textAlign: 'center', marginBottom: 6 }}>{chapter.title}</Text>
          <TuhfaVerses verses={chapter.verses} marked={mark} palette={palette} />
        </View>
      ))}
    </View>
  );
}

function BayquniyyaLook({ mark, palette }: { mark?: number; palette: Palette }) {
  const term = mark === undefined ? undefined : termsOfVerse(mark)[0];
  if (term) return <View style={{ gap: 6 }}><TermName term={term} palette={palette} /><TermCard term={term} palette={palette} /></View>;
  return <View>{BAYQUNIYYA.verses.filter(verse => mark === undefined || verse.n === mark).map(verse => <BayquniyyaLine key={verse.n} verse={verse} palette={palette} />)}</View>;
}

const DRAWN: Record<Exclude<QuizLook['view'], 'own'>, true> = {
  nasab: true, terms: true, hadith: true, sahih: true, story: true, battle: true, word: true,
  tafsir: true, balagha: true, irab: true, qiraat: true, tuhfa: true, bayquniyya: true, ayat: true, page: true, order: true, person: true, group: true, dhikr: true, lexicon: true,
};

export const lookable = (look: QuizLook | undefined): look is QuizLook => !!look && Object.hasOwn(DRAWN, look.view);
export const inMushaf = (look: QuizLook) => look.view === 'page' || look.view === 'ayat';

const bleed = { marginHorizontal: -16 } as const;

export function LookView(props: { look: QuizLook; shown: boolean; palette: Palette }) {
  return <NoShare.Provider value><AyahMenuContext.Provider value={null}><LookViewOf {...props} /></AyahMenuContext.Provider></NoShare.Provider>;
}

function LookViewOf({ look, shown, palette }: { look: QuizLook; shown: boolean; palette: Palette }): React.ReactNode {
  switch (look.view) {
    case 'nasab': return <View style={{ gap: 16 }}><NasabTree slugs={look.slugs} palette={palette} meetings={shown && !!look.mark} start={look.text ? 'text' : 'drawing'} /></View>;
    case 'terms': return <TermsLook names={look.names} mark={shown ? look.mark : undefined} palette={palette} />;
    case 'hadith': return <HadithLook mark={shown ? look.mark : undefined} palette={palette} />;
    case 'sahih': return <SahihLook book={sahihIndex(look.book)} mark={shown ? look.mark : undefined} palette={palette} />;
    case 'story': { const story = storyOf(look.slug); return story ? <View style={{ gap: 14 }}><StoryView story={story} palette={palette} textOnly /></View> : null; }
    case 'battle': { const battle = battleOf(look.slug); return battle ? <View style={{ gap: 14 }}><BattleView battle={battle} palette={palette} /></View> : null; }
    case 'word': return <View style={bleed}><GharibBody key={`${look.key}/${look.word}`} target={{ key: look.key, word: look.word }} palette={palette} /></View>;
    case 'balagha': return <View style={bleed}><BalaghaBody key={look.key} ayah={look.key} palette={palette} /></View>;
    case 'irab': return <View style={bleed}><IrabBody key={`${look.key}/${look.word}`} target={{ key: look.key, word: look.word }} palette={palette} /></View>;
    case 'qiraat': return (
      <View style={{ gap: 10 }}>
        <QiraatPlace ayah={look.key} palette={palette} />
        <ExternalLink url={QIRAAT_SOURCE.url} color={palette.muted} size={14} style={{ textAlign: 'right' }}>{`المصدر: ${QIRAAT_SOURCE.name}`}</ExternalLink>
      </View>
    );
    case 'tafsir': return <TafsirLook key={`${look.keys.join()}/${look.mark ?? ''}`} keys={look.keys} mark={shown ? look.mark : undefined} palette={palette} />;
    case 'tuhfa': return <TuhfaLook mark={shown ? look.mark : undefined} palette={palette} />;
    case 'bayquniyya': return <BayquniyyaLook mark={shown ? look.mark : undefined} palette={palette} />;
    case 'lexicon': return <MukhtarCard found={mukhtarEntry(look.at)} palette={palette} />;
    case 'ayat': return <AyatLook keys={look.keys} mark={shown ? look.mark : undefined} palette={palette} />;
    case 'page': return <PageTop page={look.page} whole mark={shown ? look.mark : undefined} palette={palette} />;
    case 'order': return <View style={{ gap: 10 }}><OrderList shown={orderInJuz(orderSurahList(), look.juz)} palette={palette} /></View>;
    case 'person': { const person = findPerson(look.slug); return person ? <View style={{ gap: 18 }}><PersonPage person={person} palette={palette} marked={shown ? look.mark : undefined} onPerson={slug => openPerson(slug)} /></View> : null; }
    case 'group': return <PersonCards people={searchPeople('', look.title)} group={look.title} palette={palette} />;
    case 'dhikr': { const item = ADHKAR.find(each => each.id === look.id); return item ? <DhikrCard item={item} occasion={ADHKAR_TABS.find(tab => item.occasions.includes(tab))!} palette={palette} /> : null; }
    case 'own': return null;
  }
  look satisfies never;
  return null;
}

function PersonSpot({ slug, mark, palette }: { slug: string; mark?: PersonMark; palette: Palette }) {
  const person = findPerson(slug);
  if (!person) return null;
  if (mark?.virtue !== undefined) return <Card palette={palette} pad={0} gap={0}><Virtues person={person} palette={palette} marked={mark.virtue} only /></Card>;
  if (mark?.life !== undefined) return <Card palette={palette}><LifeTimeline items={personLife(person)} palette={palette} inCard marked={mark.life} /></Card>;
  const tie = mark?.tie === undefined ? undefined : tiesOf(slug).flatMap(group => group.ties).find(each => each.to === mark.tie);
  if (tie) return <Card palette={palette}><TieSaying tie={tie} palette={palette} /></Card>;
  return <PersonHero person={person} palette={palette} linked={false} />;
}

function SpotOf({ look, palette }: { look: QuizLook; palette: Palette }): React.ReactNode {
  switch (look.view) {
    case 'person': return <PersonSpot slug={look.slug} mark={look.mark} palette={palette} />;
    case 'page': return look.mark ? <AyatLook keys={[look.mark]} mark={look.mark} palette={palette} /> : null;
    case 'order': return look.mark ? <OrderList shown={orderInJuz(orderSurahList(), look.juz).filter(each => each.surah === look.mark)} palette={palette} /> : null;
    case 'hadith': { const entry = look.mark === undefined ? undefined : fortyEntry(look.mark); return entry ? <FortyHadith entry={entry} palette={palette} /> : null; }
    case 'sahih': {
      const kitab = sahihIndex(look.book).kitabs.find(each => each.n === look.mark);
      return kitab ? <Card palette={palette} pad={[10, 14]}><Text style={{ color: palette.ink, fontSize: 17, textAlign: 'right' }}>{kitab.title}</Text></Card> : null;
    }
    case 'tuhfa': {
      const chapter = TUHFA.find(each => each.verses.some(verse => verse.number === look.mark));
      return chapter ? <TuhfaVerses verses={chapter.verses.filter(verse => verse.number === look.mark)} marked={look.mark} palette={palette} /> : null;
    }
    case 'battle': { const battle = battleOf(look.slug); return battle ? <View style={{ gap: 14 }}><BattleView battle={battle} palette={palette} brief /></View> : null; }
    case 'story': return null;
    default: return <LookViewOf look={look} shown palette={palette} />;
  }
}

export function LookSpot({ look, palette }: { look: QuizLook; palette: Palette }) {
  return <NoShare.Provider value><AyahMenuContext.Provider value={null}><SpotOf look={look} palette={palette} /></AyahMenuContext.Provider></NoShare.Provider>;
}

export function PersonSheet({ slug, onClose, top, palette }: { slug: string | undefined; onClose: () => void; top?: React.ReactNode; palette: Palette }) {
  return (
    <Sheet open={!!slug} onClose={onClose} palette={palette} tall title="الترجمة">
      {top && <View style={{ paddingTop: 8 }}>{top}</View>}
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }}>
        {slug && <LinksOff.Provider value><LookView look={{ view: 'person', slug }} shown={false} palette={palette} /></LinksOff.Provider>}
        <View style={{ alignItems: 'flex-start' }}><Button label="رجوع" onPress={onClose} /></View>
      </ScrollView>
    </Sheet>
  );
}

const PlaceStack = ({ children }: { children: React.ReactNode }) => <View style={{ alignItems: 'flex-start' }}>{children}</View>;
export const LookCost = ({ palette }: { palette: Palette }) => (
  <Text style={{ color: palette.muted, fontSize: 14, textAlign: 'right', alignSelf: 'stretch' }}>
    {`بعد البحث للإجابة الصحيحة ${num(LOOKED_POINTS)} نقاط بدل ${num(POINTS)}.`}
  </Text>
);

const LookStack = ({ children }: { children: React.ReactNode }) => <View style={{ gap: 4, alignItems: 'flex-start' }}>{children}</View>;

export function LookButton({ look, onLook, costs = false, palette, top, half = false }: { look: QuizLook; onLook?: () => void; costs?: boolean; palette: Palette; top?: React.ReactNode;
  half?: boolean }) {
  const [open, setOpen] = useState(false);
  const inRow = useCardRow();
  const press = () => { setOpen(true); onLook?.(); };
  if (!lookable(look)) return null;
  const Wrap = inRow || half ? Fragment : LookStack;
  return (
    <Wrap>
      {half ? <StripHalf Icon={BookSearch} name="تلميح" label="تلميح: ابحث عن الجواب" color={palette.ink} on={false} onPress={press} />
        : inRow ? <UnderCard><IconButton Icon={BookSearch} name="تلميح" label="تلميح: ابحث عن الجواب" onPress={press} /></UnderCard> : <Button Icon={BookSearch} label="تلميح" accessibilityLabel="تلميح: ابحث عن الجواب" onPress={press} />}
      {costs && <LookCost palette={palette} />}
      <Sheet open={open} onClose={() => setOpen(false)} palette={palette} tall title="تلميح">
        {top && <View style={{ paddingTop: 8 }}>{top}</View>}
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
          <LinksOff.Provider value><LookView look={look} shown={false} palette={palette} /></LinksOff.Provider>
          <View style={{ alignItems: 'flex-start' }}><Button label="رجوع إلى السؤال" onPress={() => setOpen(false)} /></View>
        </ScrollView>
      </Sheet>
    </Wrap>
  );
}

export function PlaceButton({ look, palette }: { look: QuizLook; palette: Palette }) {
  const [open, setOpen] = useState(false);
  const inRow = useCardRow();
  if (!lookable(look)) return null;
  const button = inRow
    ? <IconButton Icon={BookOpenCheck} name="افتح" label="افتح مصدر الجواب" onPress={() => setOpen(true)} />
    : <Button Icon={BookOpenCheck} label="افتح" accessibilityLabel="افتح مصدر الجواب" onPress={() => setOpen(true)} />;
  const Wrap = inRow ? Fragment : PlaceStack;
  return (
    <Wrap>
      {inRow ? <UnderCard>{button}</UnderCard> : button}
      <Sheet open={open} onClose={() => setOpen(false)} palette={palette} tall title="مصدر الجواب">
        <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
          <LookView look={look} shown palette={palette} />
          <View style={{ alignItems: 'flex-start' }}><Button label="رجوع إلى السؤال" onPress={() => setOpen(false)} /></View>
        </ScrollView>
      </Sheet>
    </Wrap>
  );
}

export function LookedNote({ palette }: { palette: Palette }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
      <BookSearch size={15} color={palette.amber} />
      <Text style={{ color: palette.amber, fontSize: 15 }}>{`بحثتَ عنه · للإجابة الصحيحة ${num(LOOKED_POINTS)} نقاط`}</Text>
    </View>
  );
}

export function usePageSheet() {
  const [state, setState] = useState<{ at: string | null; open: boolean }>({ at: null, open: false });
  return { ...state, show: (at: string) => setState({ at, open: true }), close: () => setState(now => ({ ...now, open: false })) };
}

export function PageSheet({ sheet, palette }: { sheet: ReturnType<typeof usePageSheet>; palette: Palette }) {
  const page = sheet.at ? pageOfAyah(sheet.at) : undefined;
  return (
    <Sheet open={sheet.open} onClose={sheet.close} palette={palette} tall title="الموضع في المصحف">
      <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16, gap: 12 }}>
        {page && sheet.at && <LookView look={{ view: 'page', page, mark: sheet.at }} shown palette={palette} />}
        <View style={{ alignItems: 'flex-start' }}><Button label="رجوع إلى السؤال" onPress={sheet.close} /></View>
      </ScrollView>
    </Sheet>
  );
}
