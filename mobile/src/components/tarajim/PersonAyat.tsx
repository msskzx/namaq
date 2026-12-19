import { useRef } from 'react';
import { View } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';
import { ayahGroups, factSources, namePieces, type AppPerson, type AyahGroup } from '@shared/tarajim';
import { surahName } from '@shared/quran/surahNames';
import { num } from '@shared/quran/arabicNumber';
import { citeSource, type QuizSource } from '@shared/quiz/sources';
import { Text } from '@/ui/Text';
import Button from '@/ui/Button';
import TapRow from '@/ui/TapRow';
import QuoteBar from '@/ui/QuoteBar';
import { SharedCard } from '@/ui/CardShare';
import { sourcesOf } from '@/ui/SourceLine';
import SahihSaying from '@/components/SahihSaying';
import LitAyat from '@/components/quran/text/LitAyat';
import { StoryLinkRow } from '@/components/stories/StoryParts';
import { ayahMushafWords } from '@/lib/mushaf';
import { storyAyatOf } from '@/lib/links';
import { openAyahPage } from '@/lib/ways';
import { personName } from '@/lib/tarajim';
import type { Palette } from '@/lib/theme';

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

type Run = [number, number, number];

function runsOf(keys: string[]): Run[] {
  const runs: Run[] = [];
  for (const [surah, ayah] of keys.map(key => key.split(':').map(Number))) {
    const last = runs[runs.length - 1];
    if (last && last[0] === surah && last[2] === ayah - 1) last[2] = ayah;
    else runs.push([surah, ayah, ayah]);
  }
  return runs;
}

const span = ([, first, last]: Run) => `${num(first)}${last > first ? `–${num(last)}` : ''}`;

export const ayatName = (keys: string[]) => runsOf(keys).map((run, i, runs) => `${i && runs[i - 1][0] === run[0] ? '' : `${surahName(run[0])} `}${span(run)}`).join('، ');

const itemLine = (item: PersonAyahItem, mark?: string) => [ayatName(item.keys), item.told?.story.name, mark].filter(Boolean).join(' · ');

export function AyatIndex({ items, palette, revealedMark, onOpen }: { items: PersonAyahItem[]; palette: Palette;
  revealedMark: (item: PersonAyahItem) => string | undefined; onOpen?: (key: string) => void }) {
  return <>{items.map((item, i) => {
    const key = item.keys[0];
    const id = [item.told?.story.slug, ...item.keys].join(' ');
    const tag = [item.told?.story.name, revealedMark(item)].filter(Boolean).join(' · ');
    const cells = runsOf(item.keys).map((run, r) => {
      const keys = Array.from({ length: run[2] - run[1] + 1 }, (_, n) => `${run[0]}:${run[1] + n}`);
      return (
        <View key={keys[0]} style={{ gap: 2, paddingTop: r ? 10 : 0 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: palette.ink, fontSize: 15, textAlign: 'right' }}>{ayatName(keys)}</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: palette.rule }} />
            {tag && !r ? <Text style={{ color: palette.muted, fontSize: 13, textAlign: 'left' }}>{tag}</Text> : null}
          </View>
          <LitAyat ayat={keys.map(each => ({ key: each, words: ayahMushafWords(each), lit: [], number: Number(each.split(':')[1]) }))} menu={keys} palette={palette} />
        </View>
      );
    });
    const style = { flexDirection: 'column' as const, alignItems: 'stretch' as const, gap: 2, paddingTop: i ? 14 : 6, paddingBottom: 6 };
    const label = itemLine(item, revealedMark(item));
    return onOpen
      ? <TapRow key={id} role="link" label={label} onPress={() => onOpen(key)} style={style}>{cells}</TapRow>
      : <View key={id} style={style}>{cells}</View>;
  })}</>;
}

export function AyahCard({ item, names, palette, linked, mark }: { item: PersonAyahItem; names: string[]; palette: Palette; linked: boolean; mark?: string }) {
  const place = [ayatName(item.keys), mark].filter(Boolean).join(' · ');
  return (
    <SharedCard palette={palette} gap={12} source={sourcesOf(itemSources(item))} shareLabel={`شارك ${place}`}>
      <LitAyat ayat={item.keys.map(key => ({ key, words: ayahMushafWords(key), lit: [], number: Number(key.split(':')[1]) }))} menu={item.keys} palette={palette} />
      {linked
        ? <Button variant="plain" label={place} Icon={ChevronLeft} onPress={() => openAyahPage(item.keys[0])} />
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
