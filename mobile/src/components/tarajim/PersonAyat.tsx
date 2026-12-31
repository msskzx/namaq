import { useRef } from 'react';
import { View } from 'react-native';
import { namePieces, type AppPerson } from '@shared/tarajim';
import { Text } from '@/ui/Text';
import SwipeCards from '@/ui/SwipeCards';
import { CARD_PAD } from '@/ui/Card';
import OpenButton from '@/ui/OpenButton';
import OpenPart from '@/ui/OpenPart';
import { sourcesOf } from '@/ui/SourceLine';
import QuoteBar from '@/ui/QuoteBar';
import { SharedCard } from '@/ui/CardShare';
import SahihSaying, { Route } from '@/components/SahihSaying';
import { PlaceName } from '@/components/quran/text/AyahPlace';
import LitAyat from '@/components/quran/text/LitAyat';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import { caliphReading } from '@shared/hadith/sceneReadings';
import { ayahMushafWords } from '@/lib/mushaf';
import { openAyahPage, openSahih } from '@/lib/ways';
import { ayatName, cardKey, cardLead, itemLine, itemSources, runsOf, type PersonAyahItem } from '@/lib/personAyat';
import type { ReferredAyah } from '@/lib/referredAyat';
import { personName } from '@/lib/tarajim';
import { HoldPagerWhileTouched } from '@/ui/Pager';
import { PAGE_GUTTER, washOf, type Palette } from '@/lib/theme';

export function AyatCards({ items, palette, revealedMark, onIndex, onOpen }: { items: PersonAyahItem[]; palette: Palette;
  revealedMark: (item: PersonAyahItem) => string | undefined; onIndex: (index: number) => void; onOpen?: (key: string) => void }) {
  return (
    <HoldPagerWhileTouched on={items.length > 1}><SwipeCards data={items} keyOf={cardKey} palette={palette} onIndex={onIndex} onPress={onOpen && (item => onOpen(item.keys[0]))}
      label={item => itemLine(item, cardLead(item, revealedMark(item)))}
      head={item => {
        const runs = runsOf(item.keys);
        return (
          <View style={{ backgroundColor: washOf(palette, 'cardHead'), flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: CARD_PAD, paddingVertical: 10 }}>
            <View style={{ gap: 4 }}>
              {runs.map(run => <PlaceName key={run[0]} keys={run} palette={palette} />)}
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
      )} /></HoldPagerWhileTouched>
  );
}

function Referred({ hadith, names, palette, linked }: { hadith: ReferredAyah['hadith']; names: string[]; palette: Palette; linked: boolean }) {
  const { book, n, isnad = '', text } = caliphReading(hadith.key);
  if (book !== 'bukhari' && book !== 'muslim') return null;
  const open = () => openSahih(book, n);
  const words = <Route quote={{ book, n, isnad, words: text }} names={names} palette={palette} size={18} selectable={!linked} />;
  return (
    <View style={{ gap: 4 }}>
      {linked ? <OpenPart onPress={open} hint={`يفتح ${hadith.cite}`}>{words}</OpenPart> : words}
      <View style={{ flexDirection: 'row' }}><OpenButton what="الحديث" label={`افتح ${hadith.cite}`} onPress={open} /></View>
    </View>
  );
}

export function AyahCard({ item, names, palette, linked, mark }: { item: PersonAyahItem; names: string[]; palette: Palette; linked: boolean; mark?: string }) {
  const place = [ayatName(item.keys), mark].filter(Boolean).join('، ');
  return (
    <SharedCard uncapped="home" palette={palette} pad={[0, PAGE_GUTTER]} clip bleed source={sourcesOf(itemSources(item))} shareLabel={`شارك ${place}`}>
      <View style={{ gap: 12, paddingBottom: CARD_PAD }}>
      <LitAyat named read={linked ? 'tap' : 'none'} note={mark} edge={PAGE_GUTTER} onOpen={linked ? { onPress: () => openAyahPage(item.keys[0]), hint: 'يفتح صفحة الآية' } : undefined}
        ayat={item.keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={item.keys} palette={palette} />
      <View accessibilityElementsHidden importantForAccessibility="no" style={{ height: 1, backgroundColor: palette.rule, marginVertical: 2 }} />
      {item.told && <StoryLinkRow story={item.told.story} palette={palette} first />}
      {item.referred && <Referred hadith={item.referred.hadith} names={names} palette={palette} linked={linked} />}
      {item.quotes.flatMap(quote => quote.facts).map(fact => (fact.sahih
        ? <SahihSaying key={fact.text} fact={fact} names={names} palette={palette} />
        : <QuoteBar key={fact.text} pieces={namePieces(fact.text, names)} palette={palette} size={17} />))}
      </View>
    </SharedCard>
  );
}

export function useJumpTo(at: string | undefined, scrollTo: (y: number) => void) {
  const left = useRef(false);
  const placed = (key: string) => (y: number) => { if (!left.current && key === at) scrollTo(y); };
  return { placed, leave: () => { left.current = true; } };
}

export const personNames = (person: AppPerson) => [personName(person), ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)];
