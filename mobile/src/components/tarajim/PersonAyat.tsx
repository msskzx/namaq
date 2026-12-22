import { useRef } from 'react';
import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { ayahGroups, factSources, namePieces, type AppPerson, type AyahGroup } from '@shared/tarajim';
import { surahName } from '@shared/quran/surahNames';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, type QuizSource } from '@shared/quiz/sources';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import SwipeCards from '@/ui/SwipeCards';
import { CARD_PAD } from '@/ui/Card';
import QuoteBar from '@/ui/QuoteBar';
import OpenPart from '@/ui/OpenPart';
import { SharedCard } from '@/ui/CardShare';
import { sourcesOf } from '@/ui/SourceLine';
import SahihSaying from '@/components/SahihSaying';
import LitAyat from '@/components/quran/text/LitAyat';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import { ayahMushafWords } from '@/lib/mushaf';
import { ayahRuns } from '@shared/quran/ayahRuns';
import { storyAyatOf } from '@/lib/links';
import { openAyahPage } from '@/lib/ways';
import { personName } from '@/lib/tarajim';
import { washOf, type Palette } from '@/lib/theme';

type Told = ReturnType<typeof storyAyatOf>[number];
export type PersonAyahItem = AyahGroup & { told?: Told };

const ayahOrder = (key: string) => { const [surah, ayah] = key.split(':').map(Number); return surah * 1000 + ayah; };

export function personAyat(person: AppPerson) {
  const ayat = person.ayat.filter(fact => typeof fact.value === 'string');
  const told = storyAyatOf(person.slug, ayat.map(fact => fact.value as string));
  const items: PersonAyahItem[] = [...ayahGroups(ayat), ...told.map(each => ({ keys: each.keys, quotes: [], told: each }))]
    .sort((a, b) => ayahOrder(a.keys[0]) - ayahOrder(b.keys[0]));
  const allRevealed = ayat.every(fact => fact.kind === 'REVEALED_ABOUT');
  const f = person.sex === 'FEMALE';
  const title = allRevealed ? (f ? 'آيات نزلت فيها' : 'آيات نزلت فيه') : (f ? 'آيات فيها' : 'آيات فيه');
  const revealedMark = (item: PersonAyahItem) => (!allRevealed && item.quotes.some(quote => quote.facts.some(fact => fact.kind === 'REVEALED_ABOUT')) ? (f ? 'نزلت فيها' : 'نزلت فيه') : undefined);
  return { ayat, items, title, revealedMark };
}

export const itemSources = (item: PersonAyahItem): QuizSource[] =>
  [...item.quotes.flatMap(quote => factSources(quote.facts, true)), ...(item.told?.ayat.refs.map(citeSource) ?? [])];

const surahOf = (key: string) => Number(key.split(':')[0]);

const span = (run: string[]) => {
  const [first, last] = [run[0], run[run.length - 1]].map(key => Number(key.split(':')[1]));
  return `${num(first)}${last > first ? `–${num(last)}` : ''}`;
};

const runsOf = (keys: string[]) => ayahRuns(keys, key => key);

const runName = (run: string[], before?: string[]) => `${before && surahOf(before[0]) === surahOf(run[0]) ? '' : `${surahName(surahOf(run[0]))} `}${span(run)}`;

export const ayatName = (keys: string[]) => runsOf(keys).map((run, i, runs) => runName(run, runs[i - 1])).join('، ');

const ayahWord = (count: number) => (count === 1 ? 'الآية' : count === 2 ? 'الآيتان' : 'الآيات');

const itemLine = (item: PersonAyahItem, lead: string) => [ayatName(item.keys), lead].join(' · ');

export const cardLead = (item: PersonAyahItem, mark?: string) =>
  [item.told?.story.name ?? sourcesOf(itemSources(item))[0]?.line, mark].filter(Boolean).join(' · ');

const cardKey = (item: PersonAyahItem) => [item.told?.story.slug, ...item.keys].join(' ');

export function AyatCards({ items, palette, revealedMark, onIndex, onOpen }: { items: PersonAyahItem[]; palette: Palette;
  revealedMark: (item: PersonAyahItem) => string | undefined; onIndex: (index: number) => void; onOpen?: (key: string) => void }) {
  return (
    <SwipeCards data={items} keyOf={cardKey} palette={palette} onIndex={onIndex} onPress={onOpen && (item => onOpen(item.keys[0]))}
      label={item => itemLine(item, cardLead(item, revealedMark(item)))}
      head={item => {
        const runs = runsOf(item.keys);
        return (
          <View style={{ backgroundColor: washOf(palette, 'cardHead'), borderBottomWidth: 1, borderColor: washOf(palette, 'rule'), flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: CARD_PAD, paddingVertical: 10 }}>
            <View style={{ gap: 4 }}>
              {runs.map(run => (
                <View key={run[0]}>
                  <Text style={{ color: palette.ink, fontSize: 16, fontWeight: '700', textAlign: 'right' }}>{surahName(surahOf(run[0]))}</Text>
                  <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'right' }}>{ayahWord(run.length)} {span(run)}</Text>
                </View>
              ))}
            </View>
            <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: palette.rule }} />
            <Text style={{ flex: 1, color: palette.ink, fontSize: 14, textAlign: 'right' }}>{cardLead(item, revealedMark(item))}</Text>
          </View>
        );
      }}
      body={item => (
        <View style={{ gap: 10 }}>
          {runsOf(item.keys).map(run => <LitAyat key={run[0]} ayat={run.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={run} palette={palette} />)}
        </View>
      )} />
  );
}

export function AyahCard({ item, names, palette, linked, mark }: { item: PersonAyahItem; names: string[]; palette: Palette; linked: boolean; mark?: string }) {
  const place = [ayatName(item.keys), mark].filter(Boolean).join(' · ');
  const openAyah = () => openAyahPage(item.keys[0]);
  const ayat = <LitAyat ayat={item.keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={item.keys} palette={palette} />;
  return (
    <SharedCard uncapped="home" palette={palette} gap={12} source={sourcesOf(itemSources(item))} shareLabel={`شارك ${place}`}>
      {linked ? <OpenPart onPress={openAyah} hint="يفتح صفحة الآية">{ayat}</OpenPart> : ayat}
      {linked
        ? <Button variant="plain" label={place} Icon={ChevronLeft} onPress={openAyah} />
        : <Text style={{ color: palette.muted, fontSize: 15, textAlign: 'right' }}>{place}</Text>}
      <View accessibilityElementsHidden importantForAccessibility="no" style={{ height: 1, backgroundColor: palette.rule, marginVertical: 2 }} />
      {item.told && <StoryLinkRow story={item.told.story} palette={palette} first />}
      {item.quotes.flatMap(quote => quote.facts).map(fact => (fact.sahih
        ? <SahihSaying key={fact.text} fact={fact} names={names} palette={palette} />
        : <QuoteBar key={fact.text} pieces={namePieces(fact.text, names)} palette={palette} size={17} />))}
    </SharedCard>
  );
}

export function useJumpTo(at: string | undefined, scrollTo: (y: number) => void) {
  const left = useRef(false);
  const placed = (key: string) => (y: number) => { if (!left.current && key === at) scrollTo(y); };
  return { placed, leave: () => { left.current = true; } };
}

export const personNames = (person: AppPerson) => [personName(person), ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)];
